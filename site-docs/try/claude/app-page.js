const $ = id => document.getElementById(id);

function readSession() {
  try { return JSON.parse(localStorage.getItem('claude_session') || 'null'); } catch { return null; }
}

const session = readSession();
if (!session || !session.token) {
  location.replace('index.html');
}

function api(path, body, headers = {}) {
  return fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).then(async res => {
    let data = null;
    try { data = await res.json(); } catch { data = { ok: false, error: '服务无响应' }; }
    if (!res.ok && !data.error) data.error = `请求失败（${res.status}）`;
    return data;
  });
}

const email = session.email;
$('navEmail').textContent = email;
$('welcomeLine').textContent = `欢迎回来，${email}`;

/* ---------- 用户菜单 ---------- */
$('userChip').addEventListener('click', () => $('userMenu').classList.toggle('hidden'));
document.addEventListener('click', event => {
  if (!$('userChip').contains(event.target) && !$('userMenu').contains(event.target)) {
    $('userMenu').classList.add('hidden');
  }
});

$('logout').addEventListener('click', () => {
  localStorage.removeItem('claude_session');
  location.href = 'index.html';
});

/* ---------- 账户设置 ---------- */
const modal = $('accountModal');
function openAccount() {
  $('mEmail').value = session.email || '';
  $('mPhone').value = session.phone || '';
  $('mPassword').value = '';
  $('mPassword2').value = '';
  $('mMsg').textContent = '';
  modal.classList.remove('hidden');
  $('userMenu').classList.add('hidden');
  api('/api/account/info', undefined, { 'X-Session': session.token }).then(me => {
    if (me.ok) {
      $('mEmail').value = me.email;
      $('mPhone').value = me.phone;
    }
  });
}
$('openAccount').addEventListener('click', openAccount);
$('mCancel').addEventListener('click', () => modal.classList.add('hidden'));
$('modalMask').addEventListener('click', () => modal.classList.add('hidden'));

$('mEye').addEventListener('click', () => {
  const input = $('mPassword');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  $('mEye').textContent = show ? '隐藏' : '显示';
});

$('mSave').addEventListener('click', async () => {
  const box = $('mMsg');
  box.classList.remove('ok');
  const payload = {
    email: $('mEmail').value.trim(),
    phone: $('mPhone').value.trim(),
    password: $('mPassword').value,
    confirm: $('mPassword2').value,
  };
  if (!payload.email) { box.textContent = '请输入邮箱'; return; }
  if (!/^1\d{10}$/.test(payload.phone)) { box.textContent = '请输入正确的 11 位手机号'; return; }
  if (payload.password.length < 6) { box.textContent = '新密码至少 6 位字符'; return; }
  if (payload.password !== payload.confirm) { box.textContent = '两次输入的密码不一致'; return; }
  const r = await api('/api/account/update', payload, { 'X-Session': session.token });
  if (!r.ok) { box.textContent = r.error || '保存失败'; return; }
  box.textContent = '登录信息已更新';
  box.classList.add('ok');
  session.email = r.email;
  session.phone = r.phone;
  localStorage.setItem('claude_session', JSON.stringify(session));
  $('navEmail').textContent = r.email;
  $('welcomeLine').textContent = `欢迎回来，${r.email}`;
});

/* ---------- 对话演示 ---------- */
const chatBody = $('chatBody');
const script = [
  { role: 'user', text: '帮我把这段产品介绍改得更简洁。' },
  { role: 'bot', text: '可以。我保留了三处关键信息，删掉了重复修饰，并把长句拆成了两段。' },
  { role: 'user', text: '再给我一个更口语的版本。' },
  { role: 'bot', text: '好，我换成对话式语气，读起来更像当面介绍。' },
];

async function playChat() {
  while (true) {
    chatBody.innerHTML = '';
    for (const line of script) {
      const bubble = document.createElement('div');
      bubble.className = `bubble ${line.role}`;
      if (line.role === 'bot') {
        bubble.classList.add('typing');
        bubble.innerHTML = '<i></i><i></i><i></i>';
        chatBody.appendChild(bubble);
        await wait(900);
        bubble.classList.remove('typing');
        bubble.textContent = '';
        for (const ch of line.text) {
          bubble.textContent += ch;
          await wait(22);
        }
      } else {
        bubble.textContent = line.text;
        chatBody.appendChild(bubble);
        await wait(900);
      }
      await wait(700);
    }
    await wait(2600);
  }
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
playChat();

/* ---------- 滚动显现 ---------- */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ---------- 数字增长 ---------- */
const counters = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1100;
    const tick = now => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      let value = Math.round(target * eased);
      if (target >= 100000) value = (value / 10000).toFixed(1) + ' 万';
      el.textContent = value + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.4 });
counters.forEach(el => counterObserver.observe(el));

/* ---------- 产品标签 ---------- */
$('productTabs').addEventListener('click', event => {
  const btn = event.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#productTabs button').forEach(b => b.classList.toggle('on', b === btn));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.dataset.panel === btn.dataset.panel));
});

/* ---------- 评价轮播 ---------- */
const quotes = [
  ['“把一周的会议记录丢给 Claude，十分钟就拿到了结构清晰的决策摘要。”', '产品经理 · 林'],
  ['“读代码库比我自己翻得快，报错原因解释得很清楚。”', '后端工程师 · 周'],
  ['“研究资料的多来源比对省了大量核对时间，引用也能追溯。”', '研究生 · 陈'],
];
let quoteIndex = 0;
const dots = $('quoteDots');
quotes.forEach((_, i) => {
  const dot = document.createElement('button');
  if (i === 0) dot.className = 'on';
  dot.addEventListener('click', () => setQuote(i));
  dots.appendChild(dot);
});
function setQuote(i) {
  quoteIndex = i;
  $('quoteText').textContent = quotes[i][0];
  $('quoteBy').textContent = quotes[i][1];
  [...dots.children].forEach((d, idx) => d.classList.toggle('on', idx === i));
}
setInterval(() => setQuote((quoteIndex + 1) % quotes.length), 4200);

/* ---------- CTA ---------- */
$('startChat').addEventListener('click', () => $('chatDemo').scrollIntoView({ behavior: 'smooth', block: 'center' }));
$('ctaChat').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
