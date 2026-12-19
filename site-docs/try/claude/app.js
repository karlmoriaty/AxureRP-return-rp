const $ = id => document.getElementById(id);
const state = { tab: 'login', mode: 'pwd', captchaId: null, qrToken: null, qrTimer: null, qrStatus: 'idle', session: null, smsTimer: null };

async function api(path, body, extraHeaders = {}) {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...extraHeaders },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch { data = { ok: false, error: '服务无响应' }; }
  if (!res.ok && !data.error) data.error = `请求失败（${res.status}）`;
  return data;
}

function msg(el, text, ok = false) { el.textContent = text || ''; el.classList.toggle('ok', Boolean(ok) && Boolean(text)); }

function setTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $('paneLogin').classList.toggle('hidden', tab !== 'login');
  $('paneRegister').classList.toggle('hidden', tab !== 'register');
  $('paneForgot').classList.add('hidden');
  $('cardTitle').textContent = tab === 'login' ? '登录 Claude' : '创建 Claude 账户';
  $('cardSub').textContent = tab === 'login' ? '使用邮箱或手机号继续' : '只需一个邮箱即可开始';
  if (tab === 'register') refreshCaptcha();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  $('modePwd').classList.toggle('hidden', mode !== 'pwd');
  $('modeEmail').classList.toggle('hidden', mode !== 'email');
  $('modeSms').classList.toggle('hidden', mode !== 'sms');
  $('modeQr').classList.toggle('hidden', mode !== 'qr');
  if (mode === 'qr') startQr(); else stopQr();
}

function showAuth() {
  $('authCard').classList.remove('hidden');
  $('memberView').classList.add('hidden');
  document.querySelector('.hero-copy').classList.remove('hidden');
  document.querySelector('.features').classList.remove('hidden');
  setTab('login');
  setMode('pwd');
}

function showMember(email, phone, source) {
  state.session = { email, phone, token: state.session?.token || null, source };
  $('authCard').classList.add('hidden');
  document.querySelector('.hero-copy').classList.add('hidden');
  document.querySelector('.features').classList.add('hidden');
  $('memberView').classList.remove('hidden');
  $('memberTitle').textContent = `欢迎回来，${email}`;
  $('memberLead').textContent = source ? `${source} · 登录状态已保存` : '你的账户信息已安全保存。';
  $('memberEmail').textContent = email;
  $('memberPhone').textContent = phone || '—';
  $('accEmail').value = email;
  $('accPhone').value = phone || '';
  $('accPassword').value = '';
  $('accPassword2').value = '';
  msg($('accMsg'), '');
}

function saveSession(token, email, phone, source) {
  const s = { token, email, phone, source, at: Date.now() };
  state.session = s;
  localStorage.setItem('claude_session', JSON.stringify(s));
}

function loadSession() {
  try {
    const raw = localStorage.getItem('claude_session');
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.email ? s : null;
  } catch { return null; }
}

/* ---------- 验证码与按钮状态 ---------- */
async function refreshCaptcha() {
  const r = await api('/api/captcha');
  if (!r.ok) return;
  state.captchaId = r.id;
  $('captchaBox').innerHTML = r.svg;
}

function regValid() {
  const email = $('regEmail').value.trim();
  const p1 = $('regPassword').value;
  const p2 = $('regPassword2').value;
  const cap = $('regCaptcha').value.trim();
  const phone = $('regPhone').value.trim();
  const code = $('regCode').value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    && p1.length >= 6 && p1 === p2
    && cap.length >= 4
    && /^1\d{10}$/.test(phone)
    && code.length === 6
    && $('regAgree').checked;
}

function syncRegButton() {
  const ok = regValid();
  const btn = $('doRegister');
  btn.disabled = !ok;
  btn.textContent = ok ? '创建账户' : '请完善上方信息';
}

function updateStrength() {
  const value = $('regPassword').value;
  const level = value.length >= 12 ? 3 : value.length >= 8 ? 2 : value.length > 0 ? 1 : 0;
  document.querySelectorAll('.strength i').forEach((bar, index) => {
    bar.className = index < level ? 'on' + level : '';
  });
  $('strengthText').textContent = level === 0 ? '' : level === 1 ? '弱' : level === 2 ? '中' : '强';
}

$('regPassword').addEventListener('input', updateStrength);

/* ---------- 登录 ---------- */
$('doLogin').addEventListener('click', async () => {
  const account = $('loginAccount').value.trim();
  const password = $('loginPassword').value;
  const box = $('loginMsg');
  if (!account) return msg(box, '请输入邮箱或手机号');
  if (!password) return msg(box, '请输入密码');
  msg(box, '正在登录…', true);
  const r = await api('/api/login', { account, password });
  if (!r.ok) return msg(box, r.error || '登录失败');
  saveSession(r.token, r.email, r.phone, '邮箱密码登录');
  location.href = 'app.html';
});

/* ---------- 短信 ---------- */
function startCountdown(button, seconds) {
  let left = seconds;
  button.disabled = true;
  button.textContent = `${left}s 后重试`;
  clearInterval(state.smsTimer);
  state.smsTimer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(state.smsTimer);
      button.disabled = false;
      button.textContent = button.dataset.label || '获取验证码';
      return;
    }
    button.textContent = `${left}s 后重试`;
  }, 1000);
}

async function sendSms(phone, purpose, button, box) {
  if (!/^1\d{10}$/.test(phone)) return msg(box, '请输入正确的 11 位手机号');
  const r = await api('/api/sms/send', { phone, purpose });
  if (!r.ok) return msg(box, r.error || '发送失败');
  msg(box, `验证码已发送（演示环境返回 ${r.demoCode}）`, true);
  startCountdown(button, r.cooldown || 60);
}

$('smsSend').addEventListener('click', () => sendSms($('smsPhone').value.trim(), 'login', $('smsSend'), $('smsMsg')));

$('doSmsLogin').addEventListener('click', async () => {
  const phone = $('smsPhone').value.trim();
  const code = $('smsCode').value.trim();
  const box = $('smsMsg');
  if (!/^1\d{10}$/.test(phone)) return msg(box, '请输入正确的 11 位手机号');
  if (!code) return msg(box, '请输入短信验证码');
  const r = await api('/api/login/sms', { phone, code });
  if (!r.ok) return msg(box, r.error || '登录失败');
  const me = await api('/api/account/info', undefined, { 'X-Session': r.token });
  saveSession(r.token, r.email, me.ok ? me.phone : '', '手机验证码登录');
  location.href = 'app.html';
});

/* ---------- 扫码 ---------- */
function drawQr(token) {
  const canvas = $('qrCanvas');
  const ctx = canvas.getContext('2d');
  const cells = 25;
  const size = canvas.width / cells;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 0;
  for (const ch of token) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  ctx.fillStyle = '#141413';
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      if ((x < 8 && y < 8) || (x > cells - 9 && y < 8) || (x < 8 && y > cells - 9)) continue;
      if (rand() > 0.52) ctx.fillRect(x * size, y * size, size, size);
    }
  }
  const finder = (ox, oy) => {
    ctx.fillStyle = '#141413';
    ctx.fillRect(ox * size, oy * size, 7 * size, 7 * size);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect((ox + 1) * size, (oy + 1) * size, 5 * size, 5 * size);
    ctx.fillStyle = '#141413';
    ctx.fillRect((ox + 2) * size, (oy + 2) * size, 3 * size, 3 * size);
  };
  finder(0, 0); finder(cells - 7, 0); finder(0, cells - 7);
}

async function startQr() {
  stopQr();
  state.qrStatus = 'pending';
  $('qrConfirm').disabled = true;
  const r = await api('/api/qr/create', {});
  if (!r.ok) { $('qrTip').textContent = r.error || '二维码生成失败'; return; }
  state.qrToken = r.token;
  drawQr(r.token);
  $('qrTip').textContent = '使用 Claude App 扫描二维码';
  $('qrSub').textContent = `二维码 ${r.expiresIn} 秒内有效`;
  state.qrTimer = setInterval(async () => {
    if (!state.qrToken) return;
    const s = await api(`/api/qr/status?token=${encodeURIComponent(state.qrToken)}`);
    if (!s.ok) return;
    if (s.status === 'scanned' && state.qrStatus === 'pending') {
      state.qrStatus = 'scanned';
      $('qrTip').textContent = '已扫码，请在手机上确认登录';
      $('qrConfirm').disabled = false;
    }
    if (s.status === 'confirmed') {
      stopQr();
      saveSession(s.token, s.email, '', '扫码登录');
      location.href = 'app.html';
    }
    if (s.status === 'expired') {
      stopQr();
      $('qrTip').textContent = '二维码已失效';
    }
  }, 2000);
}

function stopQr() { if (state.qrTimer) clearInterval(state.qrTimer); state.qrTimer = null; }

$('qrScan').addEventListener('click', async () => {
  if (!state.qrToken) return;
  const r = await api('/api/qr/scan', { token: state.qrToken });
  if (!r.ok) { $('qrTip').textContent = r.error || '扫码失败'; return; }
  state.qrStatus = 'scanned';
  $('qrTip').textContent = '已扫码，请在手机上确认登录';
  $('qrConfirm').disabled = false;
});

$('qrConfirm').addEventListener('click', async () => {
  if (!state.qrToken) return;
  const r = await api('/api/qr/confirm', { token: state.qrToken });
  if (!r.ok) { $('qrTip').textContent = r.error || '确认失败'; return; }
  stopQr();
  saveSession(r.token, r.email, '', '扫码登录');
  location.href = 'app.html';
});

/* ---------- 邮箱验证码 ---------- */
$('emailSend').addEventListener('click', async () => {
  const email = $('emailLogin').value.trim();
  const box = $('emailMsg');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return msg(box, '请输入正确的邮箱');
  const r = await api('/api/email/send', { email });
  if (!r.ok) return msg(box, r.error || '发送失败');
  msg(box, `验证码已发送（演示环境固定 ${r.demoCode}）`, true);
  startCountdown($('emailSend'), r.cooldown || 60);
});

$('doEmailLogin').addEventListener('click', async () => {
  const email = $('emailLogin').value.trim();
  const code = $('emailCode').value.trim();
  const box = $('emailMsg');
  if (!email) return msg(box, '请输入邮箱');
  if (!code) return msg(box, '请输入邮箱验证码');
  const r = await api('/api/login/email', { email, code });
  if (!r.ok) return msg(box, r.error || '登录失败');
  saveSession(r.token, r.email, r.phone, '邮箱验证码登录');
  location.href = 'app.html';
});

/* ---------- 注册 ---------- */
$('captchaRefresh').addEventListener('click', event => { event.preventDefault(); refreshCaptcha(); });
$('captchaBox').addEventListener('click', refreshCaptcha);

$('regSend').addEventListener('click', () => sendSms($('regPhone').value.trim(), 'register', $('regSend'), $('regMsg')));

['regEmail', 'regPassword', 'regPassword2', 'regCaptcha', 'regPhone', 'regCode', 'regAgree'].forEach(id => {
  $(id).addEventListener('input', syncRegButton);
  $(id).addEventListener('change', syncRegButton);
});

$('doRegister').addEventListener('click', async () => {
  const box = $('regMsg');
  const payload = {
    email: $('regEmail').value.trim(),
    password: $('regPassword').value,
    confirm: $('regPassword2').value,
    captchaId: state.captchaId,
    captcha: $('regCaptcha').value.trim(),
    phone: $('regPhone').value.trim(),
    code: $('regCode').value.trim(),
    agree: $('regAgree').checked,
  };
  if (!regValid()) {
    if (!payload.email) return msg(box, '请输入邮箱');
    if (payload.password.length < 6) return msg(box, '密码至少 6 位字符');
    if (payload.password !== payload.confirm) return msg(box, '两次输入的密码不一致');
    if (!payload.captcha) return msg(box, '请输入图形验证码');
    if (!payload.phone) return msg(box, '请输入手机号');
    if (!payload.code) return msg(box, '请输入短信验证码');
    if (!payload.agree) return msg(box, '请先同意服务条款');
  }
  msg(box, '正在创建账户…', true);
  const r = await api('/api/register', payload);
  if (!r.ok) return msg(box, r.error || '注册失败');
  msg(box, '注册成功，请使用新账户登录', true);
  $('loginAccount').value = r.email;
  setTimeout(() => { setTab('login'); setMode('pwd'); msg($('loginMsg'), '注册成功，请输入密码登录', true); }, 700);
});

/* ---------- 找回密码 ---------- */
$('toForgot').addEventListener('click', event => {
  event.preventDefault();
  $('paneLogin').classList.add('hidden');
  $('paneRegister').classList.add('hidden');
  $('paneForgot').classList.remove('hidden');
  $('cardTitle').textContent = '找回密码';
  $('cardSub').textContent = '通过注册邮箱接收验证码';
  $('forgotReset').style.display = 'none';
  $('forgotSubmit').style.display = 'none';
  msg($('forgotMsg'), '');
});

$('forgotBack').addEventListener('click', () => { setTab('login'); });

$('forgotSend').addEventListener('click', async () => {
  const email = $('forgotEmail').value.trim();
  const box = $('forgotMsg');
  if (!email) return msg(box, '请输入注册邮箱');
  const r = await api('/api/password/request', { email });
  if (!r.ok) return msg(box, r.error || '发送失败');
  msg(box, `验证码已发送至绑定手机 ${r.phone.slice(0, 3)}****${r.phone.slice(-4)}（演示返回 ${r.demoCode}）`, true);
  $('forgotReset').style.display = '';
  $('forgotSubmit').style.display = '';
});

$('forgotSubmit').addEventListener('click', async () => {
  const box = $('forgotMsg');
  const payload = {
    email: $('forgotEmail').value.trim(),
    code: $('forgotCode').value.trim(),
    password: $('forgotPassword').value,
    confirm: $('forgotPassword2').value,
  };
  if (!payload.code) return msg(box, '请输入验证码');
  if (payload.password.length < 6) return msg(box, '新密码至少 6 位字符');
  if (payload.password !== payload.confirm) return msg(box, '两次输入的密码不一致');
  const r = await api('/api/password/reset', payload);
  if (!r.ok) return msg(box, r.error || '重置失败');
  msg(box, '密码已重置，请用新密码登录', true);
  setTimeout(() => { setTab('login'); msg($('loginMsg'), '密码已重置，请用新密码登录', true); }, 700);
});

/* ---------- 账户设置 ---------- */
$('accSave').addEventListener('click', async () => {
  const box = $('accMsg');
  if (!state.session?.token) return msg(box, '登录已失效，请重新登录');
  const payload = {
    email: $('accEmail').value.trim(),
    phone: $('accPhone').value.trim(),
    password: $('accPassword').value,
    confirm: $('accPassword2').value,
  };
  if (!payload.email) return msg(box, '请输入邮箱');
  if (!/^1\d{10}$/.test(payload.phone)) return msg(box, '请输入正确的 11 位手机号');
  if (payload.password.length < 6) return msg(box, '新密码至少 6 位字符');
  if (payload.password !== payload.confirm) return msg(box, '两次输入的密码不一致');
  const r = await api('/api/account/update', payload, { 'X-Session': state.session.token });
  if (!r.ok) return msg(box, r.error || '保存失败');
  msg(box, '登录信息已更新', true);
  saveSession(state.session.token, r.email, r.phone, '账户信息已更新');
  $('memberTitle').textContent = `欢迎回来，${r.email}`;
  $('memberEmail').textContent = r.email;
  $('memberPhone').textContent = r.phone;
});

$('doLogout').addEventListener('click', () => {
  localStorage.removeItem('claude_session');
  state.session = null;
  showAuth();
  msg($('loginMsg'), '已退出登录', true);
});

/* ---------- 密码显隐 ---------- */
document.querySelectorAll('.eye').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = $(btn.dataset.eye);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? '隐藏' : '显示';
  });
});

/* ---------- 事件绑定与初始化 ---------- */
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
$('navLogin').addEventListener('click', () => { showAuth(); setTab('login'); setMode('pwd'); });
$('navSignup').addEventListener('click', () => { showAuth(); setTab('register'); });
$('heroLogin').addEventListener('click', () => { showAuth(); setTab('login'); setMode('pwd'); });
$('heroSignup').addEventListener('click', () => { showAuth(); setTab('register'); });
$('brandHome').addEventListener('click', event => { event.preventDefault(); showAuth(); });

const saved = loadSession();
if (saved && saved.token) {
  location.replace('app.html');
} else {
  showAuth();
}
setMode('pwd');
