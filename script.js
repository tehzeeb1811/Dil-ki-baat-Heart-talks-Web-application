/* ===== Dil Ki Baat · script.js =====
   Front-end only. Data is demo data + localStorage.
   Replace the arrays below with a real backend later. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
};
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 1. Router (shows one "page" at a time) ---------- */
const pages = $$('.page');
function route() {
  const id = (location.hash || '#home').slice(1);
  const target = pages.some(p => p.id === id) ? id : 'home';
  pages.forEach(p => p.classList.toggle('show', p.id === target));
  $$('[data-link]').forEach(a => a.classList.toggle('active', a.dataset.link === target));
  $('#navLinks').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.addEventListener('hashchange', route);
$('#menuBtn').onclick = () => $('#navLinks').classList.toggle('open');

/* ---------- 2. Home: gentle quotes ---------- */
const quotes = [
  "You don't have to be strong all the time.",
  "Healing is not linear, and that's okay.",
  "Asking for help is an act of courage.",
  "Rest is productive. Your mind deserves care too.",
  "You are allowed to take up space.",
  "Be as kind to yourself as you are to others.",
  "Small steps still move you forward."
];
$('#newQuote').onclick = () => {
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  $('#dailyQuote').textContent = `"${q}"`;
};

/* ---------- 3. Education tabs ---------- */
$$('#eduTabs .tab').forEach(btn => btn.onclick = () => {
  $$('#eduTabs .tab').forEach(b => b.classList.remove('active'));
  $$('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  $('#tab-' + btn.dataset.tab).classList.add('active');
});

/* ---------- 4. Stories ---------- */
const sampleStories = [
  {
    id: 1, name: "Sana, 26", topic: "anxiety", title: "The day I finally said it out loud",
    text: "For years I thought my racing heart was just who I was. One evening I told my sister, 'I think something is wrong.' She hugged me and said, 'I'm so glad you told me.' That sentence started my healing. Therapy taught me that anxiety is a signal, not a failure.",
    img: "https://picsum.photos/seed/dkb-s1/500/300"
  },
  {
    id: 2, name: "Mariam, 34", topic: "motherhood", title: "Loving my baby and still feeling empty",
    text: "Everyone said I should be happy. I was tired, tearful and ashamed. A kind doctor explained postpartum depression to me, and for the first time I felt understood. With support, sleep and counselling, the fog lifted slowly.",
    img: "https://picsum.photos/seed/dkb-s2/500/300"
  },
  {
    id: 3, name: "Hira, 29", topic: "grief", title: "Learning to live after losing Ammi",
    text: "Grief came in waves, at the grocery store, in the kitchen, in the middle of laughing. I learned to let myself cry without apologising. Writing her letters every Sunday helped me keep her close and keep going.",
    img: "https://picsum.photos/seed/dkb-s3/500/300"
  },
  {
    id: 4, name: "Noor, 31", topic: "career", title: "Burnout in a corner office",
    text: "I was praised for working late until I couldn't get out of bed. Burnout taught me boundaries. Saying 'no' was terrifying at first, then freeing. I now protect my evenings like an important meeting.",
    img: "https://picsum.photos/seed/dkb-s4/500/300"
  },
  {
    id: 5, name: "Zara, 22", topic: "anxiety", title: "Exam panic and the 4-7-8 breath",
    text: "I froze before every exam. A counsellor at university taught me slow breathing and kind self-talk. I still feel nervous, but now I know how to steady myself.",
    img: "https://picsum.photos/seed/dkb-s5/500/300"
  }
];
let stories = [...store.get('dkb_stories', []), ...sampleStories];
let storyFilter = 'all';
function renderStories() {
  const list = stories.filter(s => storyFilter === 'all' || s.topic === storyFilter);
  $('#storyGrid').innerHTML = list.map(s => `
    <article class="story-card">
      <img src="${s.img || 'https://picsum.photos/seed/dkb-new' + s.id + '/500/300'}" alt="" loading="lazy" />
      <div class="body">
        <span class="badge">${esc(s.topic)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text.slice(0, 120))}…</p>
        <button class="btn btn-small" data-read="${s.id}">Read story</button>
      </div>
    </article>`).join('') || '<p class="center muted">No stories yet. Be the first 💗</p>';
}
$('#storyGrid').addEventListener('click', e => {
  const id = e.target.dataset.read; if (!id) return;
  const s = stories.find(x => String(x.id) === id);
  $('#mTitle').textContent = s.title;
  $('#mMeta').textContent = `${s.name} · ${s.topic}`;
  $('#mBody').textContent = s.text;
  $('#storyModal').classList.add('open');
});
$$('#storyFilters .chip').forEach(c => c.onclick = () => {
  $$('#storyFilters .chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active'); storyFilter = c.dataset.f; renderStories();
});
$('#listenBtn').onclick = () => {   // Text-to-speech (listen to stories)
  if (!('speechSynthesis' in window)) return toast("Your browser doesn't support listening");
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance($('#mTitle').textContent + '. ' + $('#mBody').textContent));
};
$('#storyForm').onsubmit = e => {
  e.preventDefault();
  const s = {
    id: Date.now(), name: $('#sName').value.trim(), topic: $('#sTopic').value,
    title: 'A story from ' + $('#sName').value.trim(), text: $('#sText').value.trim()
  };
  const mine = store.get('dkb_stories', []); mine.unshift(s); store.set('dkb_stories', mine);
  stories.unshift(s); renderStories(); e.target.reset();
  toast('Thank you for sharing 💗');
};

/* ---------- 5. Modals (shared close logic) ---------- */
$$('.modal').forEach(m => m.addEventListener('click', e => {
  if (e.target === m || e.target.hasAttribute('data-close')) {
    m.classList.remove('open'); speechSynthesis?.cancel();
  }
}));

/* ---------- 6. Friendship chat (simulated) ---------- */
const friends = [
  { id: 'a', name: 'Aisha', emoji: '🦋', bio: 'Anxiety · loves chai', replies: ["I hear you. That sounds really heavy.", "Me too! You're not alone in this 💗", "Want to try a short walk together tomorrow?"] },
  { id: 'b', name: 'Fatima', emoji: '🌷', bio: 'New mum · postpartum journey', replies: ["Thank you for sharing that with me.", "Some days are just survival, and that's okay.", "Sending you a big virtual hug 🤗"] },
  { id: 'c', name: 'Maha', emoji: '🌙', bio: 'Grief & healing', replies: ["Take your time. I'm here.", "Writing helped me a lot. Have you tried it?", "You're so brave for talking about it."] },
  { id: 'd', name: 'Rida', emoji: '☀️', bio: 'Student · burnout recovery', replies: ["Ugh, I totally get that feeling.", "Let's celebrate small wins today!", "Proud of you for reaching out ✨"] }
];
let current = null;
let chats = store.get('dkb_chats', {});
$('#friendList').innerHTML = friends.map(f => `
  <div class="friend" data-id="${f.id}"><div class="avatar">${f.emoji}</div>
  <div><strong>${f.name}</strong><small>${f.bio}</small></div></div>`).join('');
$('#friendList').addEventListener('click', e => {
  const el = e.target.closest('.friend'); if (!el) return;
  current = friends.find(f => f.id === el.dataset.id);
  $$('.friend').forEach(x => x.classList.toggle('active', x === el));
  $('#chatHead').textContent = `Chatting with ${current.name} ${current.emoji}`;
  $('#chatInput').disabled = false; $('#chatSend').disabled = false;
  if (!chats[current.id]) chats[current.id] = [{ who: 'them', text: `Hi! I'm ${current.name}. So glad you're here 💗` }];
  renderChat();
});
function renderChat() {
  const body = $('#chatBody');
  body.innerHTML = (chats[current.id] || []).map(m => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join('');
  body.scrollTop = body.scrollHeight; store.set('dkb_chats', chats);
}
$('#chatForm').onsubmit = e => {
  e.preventDefault();
  const input = $('#chatInput'), text = input.value.trim();
  if (!text || !current) return;
  chats[current.id].push({ who: 'me', text }); input.value = ''; renderChat();
  const who = current;
  setTimeout(() => {
    const r = who.replies[Math.floor(Math.random() * who.replies.length)];
    chats[who.id].push({ who: 'them', text: r });
    if (current && current.id === who.id) renderChat(); else store.set('dkb_chats', chats);
  }, 1200);
};

/* ---------- 7. Exercises ---------- */
// 7a. Affirmation writing
let aff = store.get('dkb_aff', { count: 0, date: new Date().toDateString(), list: [] });
if (aff.date !== new Date().toDateString()) aff = { count: 0, date: new Date().toDateString(), list: [] };
function renderAff() {
  const goal = +$('#affGoal').value;
  $('#affCount').textContent = `${aff.count} / ${goal}`;
  $('#affBar').style.width = Math.min(100, aff.count / goal * 100) + '%';
  $('#affList').innerHTML = aff.list.slice(-20).reverse().map(t => `<div>✓ ${esc(t)}</div>`).join('');
  store.set('dkb_aff', aff);
}
$('#affAdd').onclick = () => {
  const t = $('#affText').value.trim(); if (!t) return;
  aff.count++; aff.list.push(t); renderAff();
  if (aff.count === +$('#affGoal').value) toast('Goal reached! You are doing beautifully 🌸');
};
$('#affReset').onclick = () => { aff = { count: 0, date: new Date().toDateString(), list: [] }; renderAff(); };
$('#affGoal').onchange = renderAff;

// 7b. Walking challenge
let walk = store.get('dkb_walk', Array(7).fill(false));
function renderWalk() {
  $('#walkDays').innerHTML = walk.map((d, i) => `<button class="day ${d ? 'done' : ''}" data-i="${i}">${d ? '✓' : i + 1}</button>`).join('');
  const done = walk.filter(Boolean).length;
  $('#walkBar').style.width = (done / 7 * 100) + '%';
  $('#walkMsg').textContent = done === 7 ? '🎉 Challenge complete! Be proud of yourself.' : `${done} of 7 days done. Keep going!`;
  store.set('dkb_walk', walk);
}
$('#walkDays').addEventListener('click', e => {
  const i = e.target.dataset.i; if (i === undefined) return;
  walk[i] = !walk[i]; renderWalk();
});

// 7c. Breathing
let breathTimer = null;
$('#breathBtn').onclick = () => {
  const b = $('#breath'), btn = $('#breathBtn');
  if (breathTimer) { clearInterval(breathTimer); breathTimer = null; b.classList.remove('grow'); b.textContent = 'Ready'; btn.textContent = 'Start'; return; }
  btn.textContent = 'Stop';
  let inhale = true;
  const cycle = () => { b.classList.toggle('grow', inhale); b.textContent = inhale ? 'Breathe in' : 'Breathe out'; inhale = !inhale; };
  cycle(); breathTimer = setInterval(cycle, 4000);
};

// 7d. Gratitude
$('#gratSave').onclick = () => {
  const items = $$('.grat').map(i => i.value.trim()).filter(Boolean);
  if (!items.length) return toast('Write at least one thing 🌸');
  const log = store.get('dkb_grat', {}); log[new Date().toDateString()] = items; store.set('dkb_grat', log);
  $('#gratMsg').textContent = 'Saved. Gratitude trains your mind to notice the good 💗';
};

// 7e. Bubble game
let bubTimer = null, score = 0;
$('#bubBtn').onclick = () => {
  clearInterval(bubTimer); score = 0; $('#bubScore').textContent = 0; $('#bubArea').innerHTML = '';
  const worries = ['stress', 'doubt', 'fear', 'worry', 'rush', 'guilt'];
  let secs = 30;
  bubTimer = setInterval(() => {
    secs--; if (secs <= 0) { clearInterval(bubTimer); toast(`Time! You popped ${score} worries 🫧`); return; }
    const area = $('#bubArea'), size = 44 + Math.random() * 36;
    const b = document.createElement('div');
    b.className = 'bubble'; b.textContent = worries[Math.floor(Math.random() * worries.length)];
    Object.assign(b.style, { width: size + 'px', height: size + 'px', left: Math.random() * (area.clientWidth - size) + 'px', animationDuration: (4 + Math.random() * 3) + 's' });
    b.onclick = () => { score++; $('#bubScore').textContent = score; b.remove(); };
    b.onanimationend = () => b.remove();
    area.appendChild(b);
  }, 700);
};

/* ---------- 8. Psychologists ---------- */
const samplePsy = [
  { id: 1, name: "Dr. Sample One", spec: "Anxiety", bio: "Sample profile: CBT-based support for anxiety, panic and stress.", fee: 3000, img: "https://picsum.photos/seed/dkb-p1/300/300" },
  { id: 2, name: "Dr. Sample Two", spec: "Depression", bio: "Sample profile: compassionate care for low mood and burnout.", fee: 3500, img: "https://picsum.photos/seed/dkb-p2/300/300" },
  { id: 3, name: "Dr. Sample Three", spec: "Trauma", bio: "Sample profile: trauma-informed therapy in a safe, gentle space.", fee: 4000, img: "https://picsum.photos/seed/dkb-p3/300/300" },
  { id: 4, name: "Dr. Sample Four", spec: "Relationships", bio: "Sample profile: family, marriage and communication counselling.", fee: 3200, img: "https://picsum.photos/seed/dkb-p4/300/300" }
];
let psys = [...store.get('dkb_psys', []), ...samplePsy];
let psyFilter = 'all', bookingFor = null;
function renderPsy() {
  const list = psys.filter(p => psyFilter === 'all' || p.spec.toLowerCase().includes(psyFilter.toLowerCase()));
  $('#psyGrid').innerHTML = list.map(p => `
    <div class="psy-card">
      <img src="${p.img || 'https://picsum.photos/seed/dkb-ps' + p.id + '/300/300'}" alt="" loading="lazy" />
      <h3>${esc(p.name)}</h3><div class="spec">${esc(p.spec)}</div>
      <p>${esc(p.bio)}</p><div class="fee">PKR ${esc(String(p.fee))} / session</div>
      <button class="btn btn-small" data-book="${p.id}">Book online session</button>
    </div>`).join('') || '<p class="center muted">No psychologists found for this filter.</p>';
}
$$('#psyFilters .chip').forEach(c => c.onclick = () => {
  $$('#psyFilters .chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active'); psyFilter = c.dataset.f; renderPsy();
});
$('#psyGrid').addEventListener('click', e => {
  const id = e.target.dataset.book; if (!id) return;
  bookingFor = psys.find(p => String(p.id) === id);
  $('#bTitle').textContent = 'Book with ' + bookingFor.name;
  $('#bDate').min = new Date().toISOString().split('T')[0];
  $('#bookModal').classList.add('open');
});
$('#bookForm').onsubmit = e => {
  e.preventDefault();
  const bookings = store.get('dkb_bookings', []);
  bookings.push({ psy: bookingFor.name, name: $('#bName').value, email: $('#bEmail').value, date: $('#bDate').value, time: $('#bTime').value });
  store.set('dkb_bookings', bookings);
  $('#bookModal').classList.remove('open'); e.target.reset();
  toast('Session requested! Confirmation would be emailed 💌');
};
$('#psyForm').onsubmit = e => {
  e.preventDefault();
  const p = {
    id: Date.now(), name: $('#pName').value.trim(), spec: $('#pSpec').value.trim(),
    bio: $('#pBio').value.trim(), fee: $('#pFee').value, license: $('#pLic').value.trim()
  };
  const mine = store.get('dkb_psys', []); mine.unshift(p); store.set('dkb_psys', mine);
  psys.unshift(p); renderPsy(); e.target.reset();
  toast('Profile created (demo) 🩺');
};

/* ---------- Init ---------- */
renderStories(); renderAff(); renderWalk(); renderPsy(); route();
