// ============ FUNBOOK - app.js ============
// No Supabase needed for this clean version.
// Everything saves in your browser (localStorage) and updates live.

// ---------- DATA ----------
let profiles = [
  { id: 1, name: "Emeka Dolla", bio: "Founder of Funbook ✨ | Ontario / Tripoli", followers: 1240 },
  { id: 2, name: "Sarah John", bio: "Food lover 🍕 | Lagos", followers: 890 },
  { id: 3, name: "David Okafor", bio: "Music & vibes 🎵", followers: 2100 },
  { id: 4, name: "Aisha Bello", bio: "Designer | Travel ✈️", followers: 1560 },
];

let posts = JSON.parse(localStorage.getItem('funbook_posts')) || [
  { id: 1, author_name: "Sarah John", content: "Just tried a new pizza spot in town, so good! Who wants to go with me tomorrow?", likes: 12, liked: false, comments: ["Let's go! 🔥", "Count me in"] },
  { id: 2, author_name: "David Okafor", content: "New song dropping this Friday. Stay tuned 🎵", likes: 28, liked: false, comments: ["Can't wait!"] },
  { id: 3, author_name: "Emeka Dolla", content: "Welcome to Funbook! This is our own social app. Post something 👇", likes: 45, liked: false, comments: ["Let's gooo!"] },
];

let messages = JSON.parse(localStorage.getItem('funbook_msgs')) || [
  { from: "Sarah John", text: "Hey Emeka, saw your Funbook app, it's fire 🔥", me: false },
  { from: "You", text: "Thank you! We are just getting started.", me: true },
];

let notifications = JSON.parse(localStorage.getItem('funbook_notifs')) || [
  { text: "Sarah John liked your post", read: false },
  { text: "David Okafor commented on your post", read: false },
  { text: "Aisha Bello started following you", read: true },
];

let selectedProfile = profiles[0];
let currentTab = 'feed';

// ---------- HELPERS ----------
function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function save() {
  localStorage.setItem('funbook_posts', JSON.stringify(posts));
  localStorage.setItem('funbook_msgs', JSON.stringify(messages));
  localStorage.setItem('funbook_notifs', JSON.stringify(notifications));
}
function addNotif(text) {
  notifications.unshift({ text, read: false });
  save(); loadNotifs();
}

// ---------- PROFILES ----------
function loadProfiles(list = profiles) {
  document.getElementById('profiles').innerHTML = list.map(p => `
    <div class="profile" onclick="openProfile(${p.id})">
      <div class="avatar">${esc(p.name[0])}</div>
      <div><b>${esc(p.name)}</b><div class="muted">${p.followers} followers</div></div>
    </div>
  `).join('');
}
function openProfile(id) {
  selectedProfile = profiles.find(p => p.id === id) || profiles[0];
  showTab('profile');
}
function showTab(tab) {
  currentTab = tab;
  document.getElementById('tabFeed').className = tab === 'feed' ? 'active' : '';
  document.getElementById('tabProfile').className = tab === 'profile' ? 'active' : '';
  const pv = document.getElementById('profileView');
  if (tab === 'profile') {
    pv.style.display = 'block';
    pv.innerHTML = `
      <div style="display:flex;gap:14px;align-items:center">
        <div class="avatar big">${esc(selectedProfile.name[0])}</div>
        <div><h2 style="margin:0">${esc(selectedProfile.name)}</h2><p class="muted" style="margin:4px 0">${esc(selectedProfile.bio)}</p><p class="muted" style="margin:0">${selectedProfile.followers} followers</p></div>
      </div>
      <div style="margin-top:12px"><button onclick="followProfile(${selectedProfile.id})">Follow</button></div>
    `;
  } else {
    pv.style.display = 'none';
  }
}
function followProfile(id) {
  const p = profiles.find(x => x.id === id);
  p.followers++;
  addNotif(`You followed ${p.name}`);
  loadProfiles(); showTab('profile');
}

// ---------- POSTS ----------
function loadPosts(list = posts) {
  document.getElementById('posts').innerHTML = list.length ? list.map(p => `
    <div class="post">
      <div style="display:flex;gap:10px;align-items:center">
        <div class="avatar">${esc(p.author_name[0])}</div>
        <b>${esc(p.author_name)}</b>
      </div>
      <p style="margin:10px 0">${esc(p.content)}</p>
      <div class="actions">
        <button class="${p.liked ? 'active' : ''}" onclick="likePost(${p.id})">👍 Like (${p.likes})</button>
        <button onclick="commentPost(${p.id})">💬 Comment (${p.comments.length})</button>
      </div>
      <div style="margin-top:8px">${p.comments.map(c => `<div class="muted" style="padding:4px 0">💬 ${esc(c)}</div>`).join('')}</div>
    </div>
  `).join('') : `<p class="muted">No results</p>`;
}
function createPost() {
  const input = document.getElementById('postInput');
  const text = input.value.trim();
  if (!text) return;
  posts.unshift({ id: Date.now(), author_name: "Emeka Dolla", content: text, likes: 0, liked: false, comments: [] });
  input.value = '';
  save(); loadPosts();
  addNotif(`You posted: ${text.slice(0, 30)}...`);
}
function likePost(id) {
  const p = posts.find(x => x.id === id);
  p.liked = !p.liked;
  p.likes += p.liked ? 1 : -1;
  save(); loadPosts();
}
function commentPost(id) {
  const text = prompt("Write a comment:");
  if (!text) return;
  const p = posts.find(x => x.id === id);
  p.comments.push(text);
  save(); loadPosts();
  addNotif(`${p.author_name} got a new comment`);
}

// ---------- MESSAGES ----------
function loadMsgs() {
  document.getElementById('messages').innerHTML = messages.map(m => `
    <div class="msg ${m.me ? 'me' : ''}"><b>${esc(m.from)}:</b> ${esc(m.text)}</div>
  `).join('');
}
function sendMsg() {
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  if (!text) return;
  messages.push({ from: "You", text, me: true });
  input.value = '';
  save(); loadMsgs();
  setTimeout(() => {
    messages.push({ from: "Sarah John", text: "Nice! Got it 👍", me: false });
    save(); loadMsgs();
    addNotif("Sarah John sent you a message");
  }, 1200);
}

// ---------- NOTIFICATIONS ----------
function loadNotifs() {
  const unread = notifications.filter(n => !n.read).length;
  document.getElementById('notifCount').textContent = `🔔 ${unread}`;
  document.getElementById('notifications').innerHTML = notifications.map(n => `
    <div class="notif ${n.read ? '' : 'unread'}">${esc(n.text)}</div>
  `).join('') || `<p class="muted">No notifications</p>`;
}
function markAllRead() {
  notifications.forEach(n => n.read = true);
  save(); loadNotifs();
}

// ---------- SEARCH ----------
function searchAll(q) {
  q = q.toLowerCase();
  loadProfiles(profiles.filter(p => p.name.toLowerCase().includes(q)));
  loadPosts(posts.filter(p => p.content.toLowerCase().includes(q) || p.author_name.toLowerCase().includes(q)));
}

// ---------- INIT ----------
function init() {
  loadProfiles();
  loadPosts();
  loadMsgs();
  loadNotifs();
  showTab('feed');
  setInterval(() => { loadPosts(); loadNotifs(); }, 3000);
}
init();
