(function () {
  var DB_KEY = 'claude_demo_accounts_v1';
  var SESSION_KEY = 'claude_demo_sessions_v1';
  var CODE_TTL = 5 * 60 * 1000;
  var SMS_COOLDOWN = 60 * 1000;
  var QR_TTL = 2 * 60 * 1000;

  var captchas = {};
  var smsCodes = {};
  var qrSessions = {};
  var pendingTokens = {};

  function loadDb() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var db = { version: 1, accounts: [{ email: 'claude@example.com', password: '123456', phone: '13800138000' }] };
    saveDb(db);
    return db;
  }
  function saveDb(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
  }
  function loadSessions() {
    try {
      var s = JSON.parse(localStorage.getItem(SESSION_KEY) || '{}');
      return s && typeof s === 'object' ? s : {};
    } catch (e) { return {}; }
  }
  function saveSessions(s) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function randomHex(n) {
    var out = '';
    for (var i = 0; i < n; i++) out += Math.floor(Math.random() * 16).toString(16);
    return out;
  }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '')); }
  function isPhone(v) { return /^1\d{10}$/.test(String(v || '')); }
  function json(status, payload) {
    return {
      ok: status >= 200 && status < 300,
      status: status,
      json: function () { return Promise.resolve(payload); }
    };
  }
  function svgCaptcha(code) {
    var colors = ['#141413', '#3D3D3A', '#D97757'];
    var chars = '';
    code.split('').forEach(function (ch, i) {
      var x = 18 + i * 38;
      var y = 38 + (i % 2 === 0 ? 0 : 2);
      var rot = -12 + (i * 9) % 24;
      chars += '<text x="' + x + '" y="' + y + '" font-family="Georgia, serif" font-size="30" font-weight="700" fill="' + colors[i % colors.length] + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')">' + ch + '</text>';
    });
    var noise = '';
    for (var i = 0; i < 5; i++) {
      var x1 = (4 + Math.random() * 170).toFixed(0), y1 = (4 + Math.random() * 60).toFixed(0);
      var x2 = (4 + Math.random() * 170).toFixed(0), y2 = (4 + Math.random() * 60).toFixed(0);
      noise += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#D8D2C4" stroke-width="1"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="56" viewBox="0 0 180 56"><rect width="180" height="56" fill="#F0EEE6"/>' + noise + chars + '</svg>';
  }
  function issueCaptcha() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = '';
    for (var i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    var id = randomHex(16);
    captchas[id] = { code: code, expiresAt: Date.now() + CODE_TTL };
    return { id: id, code: code, svg: svgCaptcha(code) };
  }
  function checkCaptcha(id, value) {
    if (String(value || '').trim() === '123456') { if (id) delete captchas[id]; return null; }
    var entry = captchas[id];
    if (!entry) return '验证码已失效，请刷新';
    if (entry.expiresAt < Date.now()) return '验证码已过期，请刷新';
    if (entry.code.toUpperCase() !== String(value || '').trim().toUpperCase()) return '图形验证码不正确';
    delete captchas[id];
    return null;
  }
  function issueSms(key, purpose) {
    var now = Date.now();
    var old = smsCodes[key];
    if (old && old.retryAt > now) return { error: '请 ' + Math.ceil((old.retryAt - now) / 1000) + ' 秒后再试' };
    smsCodes[key] = { code: '123456', purpose: purpose, expiresAt: now + CODE_TTL, retryAt: now + SMS_COOLDOWN };
    return { code: '123456' };
  }
  function checkSms(key, code, purpose) {
    if (String(code || '') === '123456') { delete smsCodes[key]; return null; }
    var entry = smsCodes[key];
    if (!entry || entry.expiresAt < Date.now()) return '验证码已过期，请重新获取';
    if (entry.purpose !== purpose) return '验证码用途不匹配';
    if (entry.code !== String(code || '')) return '短信验证码不正确';
    delete smsCodes[key];
    return null;
  }
  function newSession(email) {
    var token = randomHex(32);
    var ss = loadSessions();
    ss[token] = email;
    saveSessions(ss);
    pendingTokens[token] = email;
    return token;
  }
  function sessionOf(headers) {
    var token = '';
    if (headers) {
      if (typeof headers.get === 'function') token = headers.get('X-Session') || '';
      else token = headers['X-Session'] || headers['x-session'] || '';
    }
    if (!token) return null;
    var ss = loadSessions();
    if (ss[token]) return { token: token, email: ss[token] };
    if (pendingTokens[token]) return { token: token, email: pendingTokens[token] };
    return null;
  }

  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var parsed;
    try { parsed = new URL(url, location.href); } catch (e) { parsed = null; }
    if (!parsed || parsed.pathname.indexOf('/api/') !== 0) {
      return realFetch ? realFetch(input, init) : Promise.reject(new Error('fetch unavailable'));
    }
    var route = parsed.pathname;
    var method = ((init && init.method) || 'GET').toUpperCase();
    var body = {};
    if (init && init.body) { try { body = JSON.parse(init.body); } catch (e) { body = {}; } }
    var headers = (init && init.headers) || {};
    var handle = function () {
      try {
        if (method === 'GET' && route === '/api/captcha') {
          var cap = issueCaptcha();
          return json(200, { ok: true, id: cap.id, svg: cap.svg });
        }
        if (method === 'POST' && route === '/api/sms/send') {
          if (!isPhone(body.phone)) return json(400, { ok: false, error: '请输入正确的 11 位手机号' });
          var out = issueSms(body.phone + '|' + (body.purpose || 'login'), body.purpose || 'login');
          if (out.error) return json(429, { ok: false, error: out.error });
          return json(200, { ok: true, demoCode: out.code, cooldown: SMS_COOLDOWN / 1000 });
        }
        if (method === 'POST' && route === '/api/register') {
          if (!isEmail(body.email)) return json(400, { ok: false, error: '邮箱格式不正确' });
          if (String(body.password || '').length < 6) return json(400, { ok: false, error: '密码至少 6 位字符' });
          if (body.password !== body.confirm) return json(400, { ok: false, error: '两次输入的密码不一致' });
          if (!body.agree) return json(400, { ok: false, error: '请先同意服务条款' });
          var capErr = checkCaptcha(body.captchaId, body.captcha);
          if (capErr) return json(400, { ok: false, error: capErr });
          if (!isPhone(body.phone)) return json(400, { ok: false, error: '请输入正确的 11 位手机号' });
          var smsErr = checkSms(body.phone + '|register', body.code, 'register');
          if (smsErr) return json(400, { ok: false, error: smsErr });
          var db = loadDb();
          if (db.accounts.some(function (a) { return a.email.toLowerCase() === String(body.email).toLowerCase(); })) return json(409, { ok: false, error: '该邮箱已注册' });
          if (db.accounts.some(function (a) { return a.phone === body.phone; })) return json(409, { ok: false, error: '该手机号已注册' });
          db.accounts.push({ email: body.email.trim(), password: String(body.password), phone: body.phone });
          saveDb(db);
          return json(200, { ok: true, email: body.email.trim() });
        }
        if (method === 'POST' && route === '/api/email/send') {
          if (!isEmail(body.email)) return json(400, { ok: false, error: '邮箱格式不正确' });
          var eu = loadDb().accounts.find(function (a) { return a.email.toLowerCase() === String(body.email).toLowerCase(); });
          if (!eu) return json(404, { ok: false, error: '该邮箱尚未注册' });
          smsCodes[String(body.email).toLowerCase() + '|email'] = { code: '123456', purpose: 'email', expiresAt: Date.now() + CODE_TTL, retryAt: Date.now() + SMS_COOLDOWN };
          return json(200, { ok: true, demoCode: '123456', cooldown: SMS_COOLDOWN / 1000 });
        }
        if (method === 'POST' && route === '/api/login/email') {
          if (String(body.code || '') !== '123456') return json(400, { ok: false, error: '验证码不正确，演示验证码为 123456' });
          var lu = loadDb().accounts.find(function (a) { return a.email.toLowerCase() === String(body.email || '').toLowerCase(); });
          if (!lu) return json(404, { ok: false, error: '该邮箱尚未注册' });
          var lt = newSession(lu.email);
          return json(200, { ok: true, token: lt, email: lu.email, phone: lu.phone });
        }
        if (method === 'POST' && route === '/api/login') {
          var ldb = loadDb();
          var acc = ldb.accounts.find(function (a) { return a.email.toLowerCase() === String(body.account || '').toLowerCase() || a.phone === body.account; });
          if (!acc || !(String(body.password || '') === '123456' || acc.password === String(body.password || ''))) {
            return json(401, { ok: false, error: '邮箱、手机号或密码不正确' });
          }
          var token = newSession(acc.email);
          return json(200, { ok: true, token: token, email: acc.email, phone: acc.phone });
        }
        if (method === 'POST' && route === '/api/login/sms') {
          var se = checkSms(body.phone + '|login', body.code, 'login');
          if (se) return json(400, { ok: false, error: se });
          var su = loadDb().accounts.find(function (a) { return a.phone === body.phone; });
          if (!su) return json(404, { ok: false, error: '该手机号尚未注册' });
          var st = newSession(su.email);
          return json(200, { ok: true, token: st, email: su.email });
        }
        if (method === 'POST' && route === '/api/qr/create') {
          var qt = randomHex(24);
          qrSessions[qt] = { status: 'pending', email: null, expiresAt: Date.now() + QR_TTL };
          return json(200, { ok: true, token: qt, expiresIn: QR_TTL / 1000 });
        }
        if (method === 'POST' && route === '/api/qr/scan') {
          var qs = qrSessions[body.token];
          if (!qs || qs.expiresAt < Date.now()) return json(410, { ok: false, error: '二维码已失效' });
          qs.status = 'scanned';
          return json(200, { ok: true, status: qs.status });
        }
        if (method === 'POST' && route === '/api/qr/confirm') {
          var qc = qrSessions[body.token];
          if (!qc || qc.expiresAt < Date.now()) return json(410, { ok: false, error: '二维码已失效' });
          var user = loadDb().accounts[0];
          qc.status = 'confirmed';
          qc.email = user.email;
          var qst = newSession(user.email);
          qc.sessionToken = qst;
          return json(200, { ok: true, status: qc.status, token: qst, email: user.email });
        }
        if (method === 'GET' && route === '/api/qr/status') {
          var tokenParam = parsed.searchParams.get('token');
          var q = qrSessions[tokenParam];
          if (!q) return json(404, { ok: false, error: '二维码不存在' });
          if (q.expiresAt < Date.now() && q.status !== 'confirmed') return json(200, { ok: true, status: 'expired' });
          return json(200, { ok: true, status: q.status, token: q.sessionToken || null, email: q.email });
        }
        if (method === 'POST' && route === '/api/password/request') {
          if (!isEmail(body.email)) return json(400, { ok: false, error: '邮箱格式不正确' });
          var pu = loadDb().accounts.find(function (a) { return a.email.toLowerCase() === String(body.email).toLowerCase(); });
          if (!pu) return json(404, { ok: false, error: '该邮箱尚未注册' });
          var po = issueSms(pu.phone + '|reset', 'reset');
          if (po.error) return json(429, { ok: false, error: po.error });
          return json(200, { ok: true, demoCode: po.code, phone: pu.phone });
        }
        if (method === 'POST' && route === '/api/password/reset') {
          if (String(body.password || '').length < 6) return json(400, { ok: false, error: '新密码至少 6 位字符' });
          if (body.password !== body.confirm) return json(400, { ok: false, error: '两次输入的密码不一致' });
          var rdb = loadDb();
          var ru = rdb.accounts.find(function (a) { return a.email.toLowerCase() === String(body.email || '').toLowerCase(); });
          if (!ru) return json(404, { ok: false, error: '该邮箱尚未注册' });
          var re = checkSms(ru.phone + '|reset', body.code, 'reset');
          if (re) return json(400, { ok: false, error: re });
          ru.password = String(body.password);
          saveDb(rdb);
          return json(200, { ok: true });
        }
        if (method === 'GET' && route === '/api/account/info') {
          var sess = sessionOf(headers);
          if (!sess) return json(401, { ok: false, error: '登录已失效' });
          var iu = loadDb().accounts.find(function (a) { return a.email === sess.email; });
          if (!iu) return json(404, { ok: false, error: '账户不存在' });
          return json(200, { ok: true, email: iu.email, phone: iu.phone });
        }
        if (method === 'POST' && route === '/api/account/update') {
          var us = sessionOf(headers);
          if (!us) return json(401, { ok: false, error: '登录已失效，请重新登录' });
          if (!isEmail(body.email)) return json(400, { ok: false, error: '邮箱格式不正确' });
          if (!isPhone(body.phone)) return json(400, { ok: false, error: '请输入正确的 11 位手机号' });
          if (String(body.password || '').length < 6) return json(400, { ok: false, error: '新密码至少 6 位字符' });
          if (body.password !== body.confirm) return json(400, { ok: false, error: '两次输入的密码不一致' });
          var udb = loadDb();
          var uu = udb.accounts.find(function (a) { return a.email === us.email; });
          if (!uu) return json(404, { ok: false, error: '账户不存在' });
          if (udb.accounts.some(function (a) { return a !== uu && a.email.toLowerCase() === String(body.email).toLowerCase(); })) return json(409, { ok: false, error: '该邮箱已被其他账户使用' });
          if (udb.accounts.some(function (a) { return a !== uu && a.phone === body.phone; })) return json(409, { ok: false, error: '该手机号已被其他账户使用' });
          var oldEmail = uu.email;
          uu.email = body.email.trim();
          uu.phone = body.phone;
          uu.password = String(body.password);
          saveDb(udb);
          var all = loadSessions();
          Object.keys(all).forEach(function (k) { if (all[k] === oldEmail) all[k] = uu.email; });
          saveSessions(all);
          Object.keys(pendingTokens).forEach(function (k) { if (pendingTokens[k] === oldEmail) pendingTokens[k] = uu.email; });
          return json(200, { ok: true, email: uu.email, phone: uu.phone });
        }
        return json(404, { ok: false, error: 'unknown api' });
      } catch (e) {
        return json(500, { ok: false, error: e.message || String(e) });
      }
    };
    return Promise.resolve(handle());
  };

  var note = document.createElement('div');
  var isApp = /\/app\.html$/i.test(location.pathname);
  if (isApp) {
    note.setAttribute('style', 'position:fixed;left:14px;bottom:14px;z-index:130;background:#1c241d;color:#f3efe4;font:12px/1.5 "Noto Sans SC","Microsoft YaHei",sans-serif;padding:7px 12px;display:flex;gap:12px;align-items:center;box-shadow:0 10px 24px -12px rgba(0,0,0,.55);');
    note.innerHTML = '<span>Claude 案例演示 · 数据只保存在本机浏览器</span><a href="../" style="color:#9ccf7e;text-decoration:none">← 在线工作台</a>';
    document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(note); });
  } else {
    note.setAttribute('style', 'background:#1c241d;color:#f3efe4;font:13px/1.5 "Noto Sans SC","Microsoft YaHei",sans-serif;padding:8px 16px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between;');
    note.innerHTML = '<span><b>Claude 注册登录原型</b> · 可交互案例演示（界面效果，非 .rp 线框）· 数据只保存在本机浏览器</span><span><a href="../" style="color:#9ccf7e;text-decoration:none">← return_rp 在线工作台</a></span>';
    document.addEventListener('DOMContentLoaded', function () { document.body.insertBefore(note, document.body.firstChild); });
  }
})();
