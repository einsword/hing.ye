// ========== ХРАНИЛИЩЕ ==========
const USERS_KEY = 'hing_users';
const CURRENT_KEY = 'hing_current';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Первый запуск — создаём админа ID 1
function ensureAdmin() {
  const users = getUsers();
  if (!users.some(u => u.role === 'admin')) {
    users.push({
      id: 1,
      login: 'admin',
      password: 'admin',
      role: 'admin',
      avatar: '',
      status: 'offline',
      messages: 0,
      created: Date.now()
    });
    saveUsers(users);
  }
}

function nextId(users) {
  return users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
}

// ========== ТЕКУЩИЙ ЮЗЕР ==========
function getCurrent() {
  const id = parseInt(localStorage.getItem(CURRENT_KEY) || '0', 10);
  if (!id) return null;
  return getUsers().find(u => u.id === id) || null;
}

function setCurrent(id) {
  localStorage.setItem(CURRENT_KEY, id);
}

function logout() {
  localStorage.removeItem(CURRENT_KEY);
  updateAuthLink();
  renderProfileWidget();
}

// ========== ССЫЛКИ В ШАПКЕ ==========
function updateAuthLink() {
  const authLink = document.getElementById('auth-link');
  const profileLink = document.getElementById('profile-link');
  const user = getCurrent();
  
  if (user) {
    if (authLink) {
      authLink.textContent = 'Выход';
      authLink.href = '#';
      authLink.classList.remove('active');
      authLink.onclick = (e) => {
        e.preventDefault();
        logout();
        window.location.href = 'index.html';
      };
    }
    if (profileLink) {
      profileLink.classList.remove('hidden');
    }
  } else {
    if (authLink) {
      authLink.textContent = 'Вход';
      authLink.href = 'auth.html';
      authLink.classList.remove('active');
      authLink.onclick = null;
    }
    if (profileLink) {
      profileLink.classList.add('hidden');
    }
  }
}

// ========== ВИДЖЕТ ПРОФИЛЯ НА ГЛАВНОЙ ==========
function renderProfileWidget() {
  const widget = document.getElementById('profile-widget');
  if (!widget) return;

  const user = getCurrent();

  if (!user) {
    widget.innerHTML = `
      <div class="pw-guest">
        <div class="pw-avatar">👤</div>
        <div class="pw-name">Гость</div>
        <p class="pw-desc">Войди, чтобы сохранять прогресс</p>
        <div class="pw-actions">
          <a href="auth.html" class="btn btn--primary">Войти</a>
          <a href="auth.html" class="btn">Регистрация</a>
        </div>
      </div>
    `;
    return;
  }

  const saveKey = 'hing_rpg_save_v2_' + user.id;
  let rpgLevel = 1, rpgGold = 0;
  try {
    const saved = localStorage.getItem(saveKey);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.player) {
        rpgLevel = data.player.level || 1;
        rpgGold = data.player.gold || 0;
      }
    }
  } catch (e) {}

  let avatarHtml = '👤';
  if (user.avatar && user.avatar.startsWith('data:image')) {
    avatarHtml = `<img src="${user.avatar}" alt="avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
  } else if (user.avatar) {
    avatarHtml = user.avatar;
  }

  const roleLabel = user.role === 'admin' ? '👑 Админ' : 'Пользователь';

  widget.innerHTML = `
    <div class="pw-user">
      <div class="pw-avatar">${avatarHtml}</div>
      <div class="pw-name">${user.login}</div>
      <p class="pw-desc">${roleLabel} • #${user.id}</p>
      <div class="pw-stats">
        <div class="pw-stat-item">
          <div class="pw-stat-val accent">${rpgLevel}</div>
          <div class="pw-stat-label">Уровень RPG</div>
        </div>
        <div class="pw-stat-item">
          <div class="pw-stat-val gold">${rpgGold}</div>
          <div class="pw-stat-label">Золото</div>
        </div>
      </div>
      <a href="profile.html" class="btn btn--primary pw-btn">Открыть профиль</a>
    </div>
  `;
}

// ========== ВКЛАДКИ ==========
function initTabs() {
  const tabs = document.querySelectorAll('.auth-tab');
  const formLogin = document.getElementById('form-login');
  const formReg = document.getElementById('form-register');
  if (!tabs.length) return;
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      formLogin.classList.toggle('hidden', !isLogin);
      formReg.classList.toggle('hidden', isLogin);
    });
  });
}

// ========== ВХОД ==========
function initLogin() {
  const form = document.getElementById('form-login');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('login-name').value.trim();
    const pass = document.getElementById('login-pass').value;
    const err = document.getElementById('login-error');
    
    const user = getUsers().find(u => u.login.toLowerCase() === name.toLowerCase());
    if (!user || user.password !== pass) {
      err.textContent = 'Неверный логин или пароль';
      return;
    }
    err.textContent = '';
    setCurrent(user.id);
    window.location.href = 'index.html';
  });
}

// ========== РЕГИСТРАЦИЯ ==========
function initRegister() {
  const form = document.getElementById('form-register');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const pass = document.getElementById('reg-pass').value;
    const pass2 = document.getElementById('reg-pass2').value;
    const err = document.getElementById('reg-error');
    
    if (pass !== pass2) {
      err.textContent = 'Пароли не совпадают';
      return;
    }
    if (name.length < 3) {
      err.textContent = 'Логин минимум 3 символа';
      return;
    }
    const users = getUsers();
    if (users.some(u => u.login.toLowerCase() === name.toLowerCase())) {
      err.textContent = 'Такой логин уже занят';
      return;
    }
    
    const user = {
      id: nextId(users),
      login: name,
      password: pass,
      role: 'user',
      status: 'online',
      messages: 0,
      created: Date.now()
    };
    users.push(user);
    saveUsers(users);
    setCurrent(user.id);
    window.location.href = 'index.html';
  });
}

// ========== ЗАПУСК ==========
ensureAdmin();
initTabs();
initLogin();
initRegister();
updateAuthLink();
renderProfileWidget();