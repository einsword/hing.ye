(function() {
  const AVATAR_EMOJIS = ['👤', '😀', '😎', '🦊', '🐺', '🦁', '🐉', '👽', '🤖', '👾', '🎃', '💀', '🧙', '🧛', '🦸', '🐱'];

  const user = getCurrent();
  const card = document.getElementById('profile-card');
  const emptyEl = document.getElementById('profile-empty');
  if (!card) return;

  if (!user) {
    document.getElementById('profile-header').classList.add('hidden');
    document.getElementById('profile-stats').classList.add('hidden');
    document.getElementById('rpg-stats').classList.add('hidden');
    document.getElementById('badges-block').classList.add('hidden');
    document.getElementById('profile-actions').classList.add('hidden');
    emptyEl.classList.remove('hidden');
    return;
  }

  // RPG ПРОГРЕСС
  function loadRpgStats() {
    const saveKey = 'hing_rpg_save_v2_' + user.id;
    const saved = localStorage.getItem(saveKey);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.player) {
          document.getElementById('rpg-level').textContent = data.player.level;
          document.getElementById('rpg-gold').textContent = data.player.gold;
          return;
        }
      } catch (e) {}
    }
    document.getElementById('rpg-level').textContent = '1';
    document.getElementById('rpg-gold').textContent = '0';
  }

  // БЕЙДЖИ
  function loadBadges() {
    const saveKey = 'hing_rpg_save_v2_' + user.id;
    const saved = localStorage.getItem(saveKey);
    const badgesList = document.getElementById('badges-list');
    if (!saved || !badgesList) return;
    
    try {
      const data = JSON.parse(saved);
      if (data.player && data.player.activeBadges) {
        const now = Date.now();
        const active = data.player.activeBadges.filter(b => b.expire > now);
        
        if (active.length === 0) {
          badgesList.innerHTML = '<p style="color: var(--text-dim); font-size: 0.9rem;">Пока нет наград.</p>';
          return;
        }

        badgesList.innerHTML = '';
        const BADGES_MAP = { 'b_fire': '🔥', 'b_water': '💧', 'b_earth': '🪨', 'b_air': '🌪️' };

        active.forEach(b => {
          const icon = BADGES_MAP[b.id] || '🏅';
          const hoursLeft = Math.ceil((b.expire - now) / (1000 * 60 * 60));
          
          const div = document.createElement('div');
          div.style.cssText = 'display: flex; flex-direction: column; align-items: center; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 10px; border: 1px solid var(--accent); box-shadow: 0 0 10px var(--accent-glow);';
          div.innerHTML = `<div style="font-size: 2rem;">${icon}</div><div style="font-size: 0.7rem; color: var(--text-dim); margin-top: 5px;">${hoursLeft} ч</div>`;
          badgesList.appendChild(div);
        });
      }
    } catch (e) {}
  }

  function updateUser(u) {
    const users = getUsers();
    const idx = users.findIndex(x => x.id === u.id);
    if (idx >= 0) { users[idx] = u; saveUsers(users); }
  }

  function renderProfile() {
    const u = getCurrent();
    if (!u) return;
    document.getElementById('profile-name').textContent = u.login;
    document.getElementById('profile-role').textContent = u.role === 'admin' ? '👑 Админ' : 'Пользователь';
    document.getElementById('profile-status').textContent = u.status === 'online' ? '🟢 Онлайн' : '⚫ Оффлайн';
    document.getElementById('profile-id').textContent = '#' + u.id;
    document.getElementById('profile-messages').textContent = u.messages || 0;
    document.getElementById('profile-created').textContent = new Date(u.created).toLocaleDateString('ru-RU');

    const avatarEl = document.getElementById('avatar-display');
    if (u.avatar && u.avatar.startsWith('data:image')) {
      avatarEl.innerHTML = `<img src="${u.avatar}" alt="avatar" class="avatar-img">`;
    } else if (u.avatar) {
      avatarEl.textContent = u.avatar;
      avatarEl.innerHTML = u.avatar;
    } else {
      avatarEl.textContent = '👤';
    }
  }

  loadRpgStats();
  loadBadges();
  renderProfile();

  document.getElementById('btn-avatar').addEventListener('click', () => {
    document.getElementById('panel-avatar').classList.toggle('hidden');
    document.getElementById('panel-password').classList.add('hidden');
  });
  document.getElementById('btn-password').addEventListener('click', () => {
    document.getElementById('panel-password').classList.toggle('hidden');
    document.getElementById('panel-avatar').classList.add('hidden');
  });
  document.getElementById('btn-logout').addEventListener('click', () => {
    localStorage.removeItem('hing_current');
    window.location.href = 'index.html';
  });

  const picker = document.getElementById('avatar-picker');
  AVATAR_EMOJIS.forEach(emoji => {
    const btn = document.createElement('button');
    btn.className = 'avatar-emoji';
    btn.textContent = emoji;
    if (user.avatar === emoji) btn.classList.add('selected');
    btn.addEventListener('click', () => {
      const u = getCurrent();
      u.avatar = emoji;
      updateUser(u);
      picker.querySelectorAll('.avatar-emoji').forEach(x => x.classList.remove('selected'));
      btn.classList.add('selected');
      renderProfile();
    });
    picker.appendChild(btn);
  });

  document.getElementById('avatar-upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const err = document.getElementById('avatar-error');
    if (!file) return;
    if (file.size > 200 * 1024) { err.textContent = 'Файл больше 200 КБ — сожми'; return; }
    err.textContent = '';
    const reader = new FileReader();
    reader.onload = (ev) => {
      const u = getCurrent();
      u.avatar = ev.target.result;
      updateUser(u);
      renderProfile();
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('pwd-save').addEventListener('click', () => {
    const oldP = document.getElementById('pwd-old').value;
    const newP = document.getElementById('pwd-new').value;
    const newP2 = document.getElementById('pwd-new2').value;
    const err = document.getElementById('pwd-error');
    const u = getCurrent();

    if (u.password !== oldP) { err.style.color = '#ef4444'; err.textContent = 'Старый пароль неверный'; return; }
    if (newP.length < 4) { err.style.color = '#ef4444'; err.textContent = 'Новый пароль минимум 4 символа'; return; }
    if (newP !== newP2) { err.style.color = '#ef4444'; err.textContent = 'Пароли не совпадают'; return; }
    
    u.password = newP;
    updateUser(u);
    document.getElementById('pwd-old').value = '';
    document.getElementById('pwd-new').value = '';
    document.getElementById('pwd-new2').value = '';
    err.style.color = '#22c55e';
    err.textContent = '✓ Пароль изменён';
    setTimeout(() => { err.textContent = ''; err.style.color = ''; }, 2000);
  });
})();