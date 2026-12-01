// ============================================================
// 管理后台逻辑
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  await DB.init();
  initSidebar();
  showPanel('dashboard');
  initToast();
});

// ============================================================
// 侧边栏导航
// ============================================================
function initSidebar() {
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', () => {
      const panel = item.dataset.panel;
      if (!panel) return;
      document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      showPanel(panel);
    });
  });
}

function showPanel(name) {
  document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('panel-' + name);
  if (panel) panel.classList.add('active');

  const header = document.getElementById('admin-page-title');
  const sub = document.getElementById('admin-page-sub');
  const titles = {
    dashboard: ['仪表盘', '概览与快速操作'],
    profile: ['个人资料', '编辑个人/团队基本信息'],
    team: ['团队成员', '管理团队成员'],
    photos: ['照片管理', '管理相册内容'],
    music: ['音乐管理', '管理播放列表'],
    videos: ['视频管理', '管理视频内容']
  };
  if (titles[name] && header) {
    header.textContent = titles[name][0];
    sub.textContent = titles[name][1];
  }

  const renders = {
    dashboard: renderDashboard,
    profile: renderProfilePanel,
    team: renderTeamPanel,
    photos: renderPhotosPanel,
    music: renderMusicPanel,
    videos: renderVideosPanel
  };
  if (renders[name]) renders[name]();
}

// ============================================================
// 通用媒体上传工具
// ============================================================

// URL 输入实时同步预览
window.syncPreview = function(inputId, previewId, type) {
  const val = document.getElementById(inputId)?.value?.trim();
  updateMediaPreview(previewId, val, type);
};

// 本地文件转 Base64，填入 input 并更新预览
window.localFile = function(fileInput, inputId, previewId, type) {
  const file = fileInput.files[0];
  if (!file) return;

  // 大小限制：图片 5MB，音频/视频 100MB
  const maxSize = type === 'img' ? 5 : 100;
  if (file.size > maxSize * 1024 * 1024) {
    showToast(`文件不能超过 ${maxSize}MB`, 'error');
    return;
  }

  showToast('正在读取文件...', 'info');
  const reader = new FileReader();
  reader.onload = e => {
    const base64 = e.target.result;
    const input = document.getElementById(inputId);
    if (input) input.value = base64;
    updateMediaPreview(previewId, base64, type);
    showToast('文件已加载 ✓', 'success');
  };
  reader.onerror = () => showToast('读取文件失败', 'error');
  reader.readAsDataURL(file);
};

function updateMediaPreview(previewId, src, type) {
  const el = document.getElementById(previewId);
  if (!el) return;
  if (type === 'img') {
    el.src = src ? new URL(src, DB.baseUrl).href : '';
  } else if (type === 'audio') {
    const placeholder = document.getElementById(previewId.replace('-preview', '-placeholder'));
    if (src) {
      el.src = src;
      el.style.display = 'block';
      if (placeholder) placeholder.style.display = 'none';
    } else {
      el.style.display = 'none';
      if (placeholder) placeholder.style.display = 'flex';
    }
  } else if (type === 'video') {
    const placeholder = document.getElementById(previewId.replace('-preview', '-placeholder'));
    if (src) {
      el.src = src;
      el.style.display = 'block';
      if (placeholder) placeholder.style.display = 'none';
    } else {
      el.style.display = 'none';
      if (placeholder) placeholder.style.display = 'flex';
    }
  }
}

// ============================================================
// 仪表盘
// ============================================================
function renderDashboard() {
  const photos = DB.get('photos');
  const music = DB.get('music');
  const videos = DB.get('videos');
  const team = DB.get('team');

  const stats = [
    { icon: '👥', label: '团队成员', val: team.length },
    { icon: '📷', label: '照片数量', val: photos.length },
    { icon: '🎵', label: '音乐曲目', val: music.length },
    { icon: '🎬', label: '视频内容', val: videos.length }
  ];

  const grid = document.getElementById('dash-stats');
  if (grid) {
    grid.innerHTML = stats.map(s => `
      <div class="stat-card">
        <div class="stat-icon">${s.icon}</div>
        <div class="stat-val">${s.val}</div>
        <div class="stat-label">${s.label}</div>
      </div>
    `).join('');
  }

  const recentPanel = document.getElementById('dash-recent');
  if (recentPanel) {
    recentPanel.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
        <div class="stat-card" style="cursor:pointer" onclick="adminNav('photos')">
          <div style="font-size:2rem;margin-bottom:.5rem">📷</div>
          <div style="font-weight:700">管理照片</div>
          <div style="font-size:.8rem;color:var(--text-secondary);margin-top:.25rem">${photos.length} 张照片</div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="adminNav('music')">
          <div style="font-size:2rem;margin-bottom:.5rem">🎵</div>
          <div style="font-weight:700">管理音乐</div>
          <div style="font-size:.8rem;color:var(--text-secondary);margin-top:.25rem">${music.length} 首曲目</div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="adminNav('videos')">
          <div style="font-size:2rem;margin-bottom:.5rem">🎬</div>
          <div style="font-weight:700">管理视频</div>
          <div style="font-size:.8rem;color:var(--text-secondary);margin-top:.25rem">${videos.length} 个视频</div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="adminNav('team')">
          <div style="font-size:2rem;margin-bottom:.5rem">👥</div>
          <div style="font-weight:700">管理团队</div>
          <div style="font-size:.8rem;color:var(--text-secondary);margin-top:.25rem">${team.length} 位成员</div>
        </div>
      </div>
    `;
  }
}

window.adminNav = function(panel) {
  document.querySelectorAll('.sidebar-item').forEach(i => {
    i.classList.toggle('active', i.dataset.panel === panel);
  });
  showPanel(panel);
};

// ============================================================
// 个人资料
// ============================================================
function renderProfilePanel() {
  const profile = DB.get('profile');
  const el = id => document.getElementById(id);

  setVal('pf-name', profile.name);
  setVal('pf-role', profile.role);
  setVal('pf-school', profile.school);
  setVal('pf-avatar', profile.avatar);
  setVal('pf-bio', profile.bio);
  updateMediaPreview('pf-avatar-preview', profile.avatar, 'img');

  const hobbiesEl = el('pf-hobbies');
  if (hobbiesEl) {
    hobbiesEl.innerHTML = profile.hobbies.map((h, i) => `
      <div class="hobby-row" style="display:flex;gap:.5rem;align-items:center;margin-bottom:.5rem">
        <input type="text" value="${h.icon}" style="width:60px" onchange="updateHobby(${i},'icon',this.value)">
        <input type="text" value="${h.label}" style="flex:1" onchange="updateHobby(${i},'label',this.value)">
        <button class="btn btn-sm btn-danger" onclick="removeHobby(${i})">✕</button>
      </div>
    `).join('');
  }

  const socialsEl = el('pf-socials');
  if (socialsEl) {
    socialsEl.innerHTML = profile.socials.map((s, i) => `
      <div style="display:flex;gap:.5rem;align-items:center;margin-bottom:.5rem">
        <input type="text" value="${s.platform}" style="width:110px" onchange="updateSocial(${i},'platform',this.value)">
        <input type="text" value="${s.url}" style="flex:1" placeholder="URL" onchange="updateSocial(${i},'url',this.value)">
        <input type="text" value="${s.icon}" style="width:90px" placeholder="icon" onchange="updateSocial(${i},'icon',this.value)">
        <button class="btn btn-sm btn-danger" onclick="removeSocial(${i})">✕</button>
      </div>
    `).join('');
  }
}

window.updateHobby = function(index, field, value) {
  const profile = DB.get('profile');
  profile.hobbies[index][field] = value;
  DB.set('profile', profile);
};
window.removeHobby = function(index) {
  const profile = DB.get('profile');
  profile.hobbies.splice(index, 1);
  DB.set('profile', profile);
  renderProfilePanel();
  showToast('已删除爱好', 'info');
};
window.addHobby = function() {
  const profile = DB.get('profile');
  profile.hobbies.push({ icon: '✨', label: '新爱好' });
  DB.set('profile', profile);
  renderProfilePanel();
};
window.updateSocial = function(index, field, value) {
  const profile = DB.get('profile');
  profile.socials[index][field] = value;
  DB.set('profile', profile);
};
window.removeSocial = function(index) {
  const profile = DB.get('profile');
  profile.socials.splice(index, 1);
  DB.set('profile', profile);
  renderProfilePanel();
};
window.addSocial = function() {
  const profile = DB.get('profile');
  profile.socials.push({ platform: 'Platform', url: '#', icon: 'link' });
  DB.set('profile', profile);
  renderProfilePanel();
};
window.saveProfile = async function() {
  const profile = DB.get('profile');
  profile.name = getVal('pf-name');
  profile.role = getVal('pf-role');
  profile.school = getVal('pf-school');
  profile.avatar = getVal('pf-avatar');
  profile.bio = getVal('pf-bio');
  const ok = await DB.set('profile', profile);
  showToast(ok ? '个人资料已保存 ✓' : '保存失败，请检查服务器', ok ? 'success' : 'error');
};

// ============================================================
// 团队成员 CRUD
// ============================================================
function renderTeamPanel() {
  const team = DB.get('team');
  const tbody = document.getElementById('team-tbody');
  if (!tbody) return;
  tbody.innerHTML = team.map((m, i) => `
    <tr>
      <td><img src="${m.avatar}" class="cell-avatar" onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=${m.id}'"></td>
      <td><strong>${m.name}</strong></td>
      <td><span class="badge badge-purple">${m.role}</span></td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-secondary)">${m.desc}</td>
      <td><div style="display:flex;gap:.4rem;flex-wrap:wrap">${m.skills.map(s => `<span class="badge badge-teal">${s}</span>`).join('')}</div></td>
      <td>
        <div style="display:flex;gap:.4rem">
          <button class="btn btn-sm btn-ghost" onclick="editTeamMember(${i})">编辑</button>
          <button class="btn btn-sm btn-danger" onclick="deleteTeamMember(${i})">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

window.editTeamMember = function(index) {
  const team = DB.get('team');
  const m = index === -1 ? { id: Date.now(), name: '', role: '', avatar: '', desc: '', skills: [] } : team[index];
  openModal('team-modal');
  setVal('tm-name', m.name);
  setVal('tm-role', m.role);
  setVal('tm-avatar', m.avatar);
  setVal('tm-desc', m.desc);
  setVal('tm-skills', m.skills.join(', '));
  updateMediaPreview('tm-avatar-preview', m.avatar, 'img');
  document.getElementById('tm-save').onclick = () => saveTeamMember(index);
};
window.saveTeamMember = async function(index) {
  const team = DB.get('team');
  const member = {
    id: index === -1 ? Date.now() : team[index].id,
    name: getVal('tm-name'),
    role: getVal('tm-role'),
    avatar: getVal('tm-avatar') || `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
    desc: getVal('tm-desc'),
    skills: getVal('tm-skills').split(',').map(s => s.trim()).filter(Boolean)
  };
  if (index === -1) team.push(member);
  else team[index] = member;
  const ok = await DB.set('team', team);
  closeModal('team-modal');
  renderTeamPanel();
  showToast(ok ? (index === -1 ? '成员已添加 ✓' : '成员已更新 ✓') : '保存失败', ok ? 'success' : 'error');
};
window.deleteTeamMember = async function(index) {
  if (!confirm('确认删除该成员？')) return;
  const team = DB.get('team');
  team.splice(index, 1);
  await DB.set('team', team);
  renderTeamPanel();
  showToast('成员已删除', 'info');
};

// ============================================================
// 照片 CRUD
// ============================================================
function renderPhotosPanel() {
  const photos = DB.get('photos');
  const grid = document.getElementById('photos-grid');
  if (!grid) return;
  grid.innerHTML = photos.map((p, i) => `
    <div class="admin-card">
      <img src="${p.url}" class="admin-card-img" onerror="this.style.background='#333'">
      <div class="admin-card-body">
        <div class="admin-card-title">${p.caption}</div>
        <div class="admin-card-sub"><span class="badge badge-pink">${p.category}</span></div>
        <div class="admin-card-actions">
          <button class="btn btn-sm btn-ghost" onclick="editPhoto(${i})">编辑</button>
          <button class="btn btn-sm btn-danger" onclick="deletePhoto(${i})">删除</button>
        </div>
      </div>
    </div>
  `).join('');
}

window.editPhoto = function(index) {
  const photos = DB.get('photos');
  const p = index === -1 ? { id: Date.now(), url: '', caption: '', category: '' } : photos[index];
  openModal('photo-modal');
  setVal('ph-url', p.url);
  setVal('ph-caption', p.caption);
  setVal('ph-category', p.category);
  updateMediaPreview('ph-url-preview', p.url, 'img');
  document.getElementById('ph-save').onclick = () => savePhoto(index);
};
window.savePhoto = async function(index) {
  const photos = DB.get('photos');
  const photo = {
    id: index === -1 ? Date.now() : photos[index].id,
    url: getVal('ph-url'),
    caption: getVal('ph-caption'),
    category: getVal('ph-category')
  };
  if (index === -1) photos.push(photo);
  else photos[index] = photo;
  const ok = await DB.set('photos', photos);
  closeModal('photo-modal');
  renderPhotosPanel();
  showToast(ok ? (index === -1 ? '照片已添加 ✓' : '照片已更新 ✓') : '保存失败', ok ? 'success' : 'error');
};
window.deletePhoto = async function(index) {
  if (!confirm('确认删除该照片？')) return;
  const photos = DB.get('photos');
  photos.splice(index, 1);
  await DB.set('photos', photos);
  renderPhotosPanel();
  showToast('照片已删除', 'info');
};

// ============================================================
// 音乐 CRUD
// ============================================================
function renderMusicPanel() {
  const music = DB.get('music');
  const tbody = document.getElementById('music-tbody');
  if (!tbody) return;
  tbody.innerHTML = music.map((m, i) => `
    <tr>
      <td><img src="${m.cover}" class="cell-cover" onerror="this.style.background='#333'"></td>
      <td><strong>${m.title}</strong></td>
      <td style="color:var(--text-secondary)">${m.artist}</td>
      <td>${m.duration}</td>
      <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
        <span style="font-size:.75rem;color:var(--text-muted)">${m.url.startsWith('data:') ? '📁 本地文件' : m.url.substring(0,35) + '...'}</span>
      </td>
      <td>
        <div style="display:flex;gap:.4rem">
          <button class="btn btn-sm btn-ghost" onclick="editMusic(${i})">编辑</button>
          <button class="btn btn-sm btn-danger" onclick="deleteMusic(${i})">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

window.editMusic = function(index) {
  const music = DB.get('music');
  const m = index === -1 ? { id: Date.now(), title: '', artist: '', cover: '', url: '', duration: '' } : music[index];
  openModal('music-modal');
  setVal('mu-title', m.title);
  setVal('mu-artist', m.artist);
  setVal('mu-cover', m.cover);
  setVal('mu-url', m.url);
  setVal('mu-duration', m.duration);
  updateMediaPreview('mu-cover-preview', m.cover, 'img');
  updateMediaPreview('mu-url-preview', m.url, 'audio');
  document.getElementById('mu-save').onclick = () => saveMusic(index);
};
window.saveMusic = async function(index) {
  const music = DB.get('music');
  const track = {
    id: index === -1 ? Date.now() : music[index].id,
    title: getVal('mu-title'),
    artist: getVal('mu-artist'),
    cover: getVal('mu-cover'),
    url: getVal('mu-url'),
    duration: getVal('mu-duration')
  };
  if (index === -1) music.push(track);
  else music[index] = track;
  const ok = await DB.set('music', music);
  closeModal('music-modal');
  renderMusicPanel();
  showToast(ok ? (index === -1 ? '曲目已添加 ✓' : '曲目已更新 ✓') : '保存失败', ok ? 'success' : 'error');
};
window.deleteMusic = async function(index) {
  if (!confirm('确认删除该曲目？')) return;
  const music = DB.get('music');
  music.splice(index, 1);
  await DB.set('music', music);
  renderMusicPanel();
  showToast('曲目已删除', 'info');
};

// ============================================================
// 视频 CRUD
// ============================================================
function renderVideosPanel() {
  const videos = DB.get('videos');
  const tbody = document.getElementById('videos-tbody');
  if (!tbody) return;
  tbody.innerHTML = videos.map((v, i) => `
    <tr>
      <td><img src="${v.cover}" class="cell-img" onerror="this.style.background='#333'"></td>
      <td><strong>${v.title}</strong></td>
      <td style="color:var(--text-secondary);max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${v.desc}</td>
      <td>${v.duration}</td>
      <td>
        <div style="display:flex;gap:.4rem">
          <button class="btn btn-sm btn-ghost" onclick="editVideo(${i})">编辑</button>
          <button class="btn btn-sm btn-danger" onclick="deleteVideo(${i})">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

window.editVideo = function(index) {
  const videos = DB.get('videos');
  const v = index === -1 ? { id: Date.now(), title: '', desc: '', cover: '', url: '', duration: '' } : videos[index];
  openModal('video-modal-admin');
  setVal('vi-title', v.title);
  setVal('vi-desc', v.desc);
  setVal('vi-cover', v.cover);
  setVal('vi-url', v.url);
  setVal('vi-duration', v.duration);
  updateMediaPreview('vi-cover-preview', v.cover, 'img');
  updateMediaPreview('vi-url-preview', v.url, 'video');
  document.getElementById('vi-save').onclick = () => saveVideo(index);
};
window.saveVideo = async function(index) {
  const videos = DB.get('videos');
  const video = {
    id: index === -1 ? Date.now() : videos[index].id,
    title: getVal('vi-title'),
    desc: getVal('vi-desc'),
    cover: getVal('vi-cover'),
    url: getVal('vi-url'),
    duration: getVal('vi-duration')
  };
  if (index === -1) videos.push(video);
  else videos[index] = video;
  const ok = await DB.set('videos', videos);
  closeModal('video-modal-admin');
  renderVideosPanel();
  showToast(ok ? (index === -1 ? '视频已添加 ✓' : '视频已更新 ✓') : '保存失败', ok ? 'success' : 'error');
};
window.deleteVideo = async function(index) {
  if (!confirm('确认删除该视频？')) return;
  const videos = DB.get('videos');
  videos.splice(index, 1);
  await DB.set('videos', videos);
  renderVideosPanel();
  showToast('视频已删除', 'info');
};

// ============================================================
// 重置数据
// ============================================================
window.resetAllData = async function() {
  if (!confirm('确认重置所有数据为默认值？此操作不可撤销。')) return;
  for (const key of Object.keys(DB.defaults)) {
    await DB.set(key, JSON.parse(JSON.stringify(DB.defaults[key])));
  }
  await DB.loadAll();
  showPanel('dashboard');
  showToast('数据已重置为默认值', 'info');
};

// ============================================================
// Modal 工具
// ============================================================
function openModal(id) {
  document.getElementById(id + '-overlay')?.classList.add('active');
}
function closeModal(id) {
  document.getElementById(id + '-overlay')?.classList.remove('active');
}
window.closeModal = closeModal;

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// ============================================================
// Toast
// ============================================================
function initToast() {
  if (!document.getElementById('toast-container')) {
    const div = document.createElement('div');
    div.id = 'toast-container';
    div.className = 'toast-container';
    document.body.appendChild(div);
  }
}
window.showToast = function(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => { requestAnimationFrame(() => toast.classList.add('show')); });
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
};

// ============================================================
// Helpers
// ============================================================
function getVal(id) { return (document.getElementById(id)?.value || '').trim(); }
function setVal(id, val) { const el = document.getElementById(id); if (el) el.value = val || ''; }
