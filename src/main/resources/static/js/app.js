const $ = (id) => document.getElementById(id);

// ---- APIを呼ぶ共通関数 ----
async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(path, { ...options, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    // トークンを持っているのに401 = 期限切れ
    if (res.status === 401 && token) {
      logout();
      throw new Error('ログインの期限が切れました。もう一度ログインしてください');
    }
    throw new Error((data && data.message) || ('エラー(' + res.status + ')'));
  }
  return data;
}

// ---- メッセージ表示 ----
function showMessage(text, isError = false) {
  const el = $('message');
  el.textContent = text;
  el.className = 'message' + (isError ? ' error' : '');
  el.hidden = false;
}

// ---- ログアウト ----
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  renderAuth();
}

// ---- ログイン状態に応じて表示を切り替える ----
function renderAuth() {
  const loggedIn = !!localStorage.getItem('token');
  $('auth-area').hidden = loggedIn;
  $('write-area').hidden = !loggedIn;
  $('mine-area').hidden = !loggedIn;
  if (!loggedIn) $('detail-area').hidden = true;

  const area = $('user-area');
  area.textContent = '';
  if (loggedIn) {
    const name = document.createElement('span');
    name.textContent = localStorage.getItem('username') + ' さん ';
    const btn = document.createElement('button');
    btn.textContent = 'ログアウト';
    btn.addEventListener('click', () => {
      logout();
      showMessage('ログアウトしました');
    });
    area.append(name, btn);
    loadMine();
  }
}

// ---- 記事1件分の表示部品 ----
function postItem(p, withActions) {
  const li = document.createElement('li');

  const title = document.createElement('a');
  title.href = '#';
  title.className = 'title';
  title.textContent = p.title;
  title.addEventListener('click', (ev) => {
    ev.preventDefault();
    showDetail(p.id);
  });

  const meta = document.createElement('div');
  meta.className = 'meta';
  const status = p.status === 'PUBLISHED' ? '公開中' : '下書き';
  meta.textContent = p.authorName + ' / ' + p.createdAt.slice(0, 10) + ' / ' + status;

  li.append(title, meta);

  if (withActions) {
    const actions = document.createElement('div');
    actions.className = 'actions';

    if (p.status === 'DRAFT') {
      const pub = document.createElement('button');
      pub.textContent = '公開する';
      pub.addEventListener('click', () => publishPost(p.id));
      actions.append(pub);
    }

    const del = document.createElement('button');
    del.textContent = '削除';
    del.className = 'danger';
    del.addEventListener('click', () => deletePost(p.id, p.title));
    actions.append(del);

    li.append(actions);
  }
  return li;
}

// ---- 一覧の表示 ----
async function renderList(listId, path, withActions, emptyText) {
  const list = $(listId);
  list.textContent = '';
  try {
    const posts = await api(path);
    if (posts.length === 0) {
      list.textContent = emptyText;
      return;
    }
    for (const p of posts) list.append(postItem(p, withActions));
  } catch (e) {
    showMessage(e.message, true);
  }
}

function loadPosts() {
  return renderList('post-list', '/api/posts', false, '公開された記事はまだありません');
}

function loadMine() {
  return renderList('mine-list', '/api/posts/mine', true, 'まだ記事がありません');
}

// ---- 記事の詳細 ----
async function showDetail(id) {
  if (!localStorage.getItem('token')) {
    showMessage('本文を読むにはログインしてください', true);
    return;
  }
  try {
    const p = await api('/api/posts/' + id);
    $('detail-title').textContent = p.title;
    $('detail-meta').textContent = p.authorName + ' / ' + p.createdAt.slice(0, 10);
    $('detail-content').textContent = p.content;
    $('detail-area').hidden = false;
    $('detail-area').scrollIntoView();
  } catch (e) {
    showMessage(e.message, true);
  }
}

$('detail-close').addEventListener('click', () => { $('detail-area').hidden = true; });

// ---- 公開する ----
async function publishPost(id) {
  try {
    await api('/api/posts/' + id + '/publish', { method: 'PUT' });
    showMessage('公開しました');
    loadPosts();
    loadMine();
  } catch (e) {
    showMessage(e.message, true);
  }
}

// ---- 削除する ----
async function deletePost(id, title) {
  if (!confirm('「' + title + '」を削除しますか?')) return;
  try {
    await api('/api/posts/' + id, { method: 'DELETE' });
    $('detail-area').hidden = true;
    showMessage('削除しました');
    loadPosts();
    loadMine();
  } catch (e) {
    showMessage(e.message, true);
  }
}

// ---- ログイン ----
$('login-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = new FormData(ev.target);
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: form.get('username'), password: form.get('password') })
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', form.get('username'));
    ev.target.reset();
    renderAuth();
    showMessage('ログインしました');
  } catch (e) {
    showMessage(e.message, true);
  }
});

// ---- 会員登録 ----
$('register-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = new FormData(ev.target);
  try {
    await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username: form.get('username'), password: form.get('password') })
    });
    ev.target.reset();
    showMessage('登録しました。ログインしてください');
  } catch (e) {
    showMessage(e.message, true);
  }
});

// ---- 記事の作成 ----
$('post-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = new FormData(ev.target);
  try {
    await api('/api/posts', {
      method: 'POST',
      body: JSON.stringify({ title: form.get('title'), content: form.get('content') })
    });
    ev.target.reset();
    showMessage('下書きとして保存しました');
    loadMine();
  } catch (e) {
    showMessage(e.message, true);
  }
});

// ---- 起動時 ----
renderAuth();
loadPosts();