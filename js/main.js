// ============================================================
// 主入口
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  await DB.init();
  initBgCanvas();
  initNav();
  renderHero();
  renderHobbies();
  renderTeam();
  initPhotoSlider();
  initMusicPlayer();
  initVideoGrid();
  initReveal();
});

// ============================================================
// 背景粒子
// ============================================================
function initBgCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 1.5 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.alpha = Math.random() * 0.4 + 0.1;
      const colors = ['124,108,240', '224,108,188', '108,224,212'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: 120 }, () => new Particle());
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124,108,240,${0.08 * (1 - d/100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(loop);
  }

  init();
  loop();
  window.addEventListener('resize', () => { resize(); particles.forEach(p => p.reset()); });
}

// ============================================================
// 导航
// ============================================================
function initNav() {
  const nav = document.querySelector('nav');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });

  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Active link on scroll
  const sections = document.querySelectorAll('section[id], div[id]');
  const links = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (link) link.classList.add('active');
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      navLinks.classList.remove('open');
      const target = document.querySelector(a.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// ============================================================
// 渲染首页
// ============================================================
function renderHero() {
  const profile = DB.get('profile');
  const el = id => document.getElementById(id);

  const avatarEl = el('hero-avatar');
  if (avatarEl) avatarEl.src = profile.avatar;

  const nameEl = el('hero-name');
  if (nameEl) nameEl.textContent = profile.name;

  const roleEl = el('hero-role');
  if (roleEl) roleEl.textContent = profile.role;

  const schoolEl = el('hero-school');
  if (schoolEl) schoolEl.textContent = '🎓 ' + profile.school;

  const bioEl = el('hero-bio');
  if (bioEl) bioEl.textContent = profile.bio;

  const socialsEl = el('hero-socials');
  if (socialsEl) {
    socialsEl.innerHTML = profile.socials.map(s => `
      <a href="${s.url}" class="social-link" title="${s.platform}" target="_blank">
        ${getSocialIcon(s.icon)}
      </a>
    `).join('');
  }
}

function getSocialIcon(name) {
  const icons = {
    github: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>`,
    twitter: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    mail: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,14 22,4"/></svg>`,
    linkedin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`
  };
  return icons[name] || `<span>${name[0].toUpperCase()}</span>`;
}

// ============================================================
// 渲染爱好
// ============================================================
function renderHobbies() {
  const container = document.getElementById('hobbies-list');
  if (!container) return;
  const profile = DB.get('profile');
  container.innerHTML = profile.hobbies.map(h => `
    <div class="hobby-chip">
      <span class="emoji">${h.icon}</span>
      <span>${h.label}</span>
    </div>
  `).join('');
}

// ============================================================
// 渲染团队
// ============================================================
function renderTeam() {
  const container = document.getElementById('team-grid');
  if (!container) return;
  const team = DB.get('team');
  container.innerHTML = team.map(m => `
    <div class="glass-card team-card reveal">
      <img src="${m.avatar}" alt="${m.name}" class="team-avatar" onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=${m.id}'">
      <div class="team-name">${m.name}</div>
      <div class="team-role">${m.role}</div>
      <div class="team-desc">${m.desc}</div>
      <div class="skill-tags">
        ${m.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
      </div>
    </div>
  `).join('');
  initReveal();
}

// ============================================================
// 照片轮播
// ============================================================
function initPhotoSlider() {
  const photos = DB.get('photos');
  renderSlider(photos, 'all');

  // 筛选按钮
  const categories = ['all', ...new Set(photos.map(p => p.category))];
  const filterContainer = document.getElementById('photo-filters');
  if (filterContainer) {
    filterContainer.innerHTML = categories.map(c => `
      <button class="filter-btn ${c === 'all' ? 'active' : ''}" data-cat="${c}">
        ${c === 'all' ? '全部' : c}
      </button>
    `).join('');

    filterContainer.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      const filtered = cat === 'all' ? photos : photos.filter(p => p.category === cat);
      renderSlider(filtered, cat);
    });
  }
}

let sliderState = { index: 0, photos: [], dragging: false, startX: 0, currentX: 0, trackOffset: 0 };

function renderSlider(photos, _cat) {
  sliderState.photos = photos;
  sliderState.index = 0;

  const track = document.getElementById('slider-track');
  const dots = document.getElementById('slider-dots');
  if (!track) return;

  track.innerHTML = photos.map((p, i) => `
    <div class="slide" data-index="${i}">
      <img src="${p.url}" alt="${p.caption}" loading="lazy" draggable="false">
      <div class="slide-overlay">
        <div class="slide-caption">${p.caption}</div>
        <div class="slide-category">${p.category}</div>
      </div>
      <button class="slide-zoom-btn" onclick="openLightbox(${i})">🔍</button>
    </div>
  `).join('');

  if (dots) {
    const total = Math.ceil(photos.length / getVisibleCount());
    dots.innerHTML = Array.from({ length: total }, (_, i) =>
      `<button class="slider-dot ${i === 0 ? 'active' : ''}" data-dot="${i}"></button>`
    ).join('');
    dots.addEventListener('click', e => {
      const dot = e.target.closest('.slider-dot');
      if (dot) goToSlide(parseInt(dot.dataset.dot) * getVisibleCount());
    });
  }

  updateSliderTransform();
  initSliderDrag();
}

function getVisibleCount() {
  if (window.innerWidth <= 600) return 1;
  if (window.innerWidth <= 900) return 2;
  return 3;
}

function getSlideWidth() {
  const track = document.getElementById('slider-track');
  if (!track) return 0;
  const slide = track.querySelector('.slide');
  if (!slide) return 0;
  return slide.offsetWidth + 16; // margin
}

function updateSliderTransform(extraOffset = 0) {
  const track = document.getElementById('slider-track');
  if (!track) return;
  const offset = -sliderState.index * getSlideWidth() + extraOffset;
  track.style.transform = `translateX(${offset}px)`;

  const dots = document.querySelectorAll('.slider-dot');
  const activeDot = Math.floor(sliderState.index / getVisibleCount());
  dots.forEach((d, i) => d.classList.toggle('active', i === activeDot));
}

function goToSlide(idx) {
  const max = Math.max(0, sliderState.photos.length - getVisibleCount());
  sliderState.index = Math.max(0, Math.min(idx, max));
  updateSliderTransform();
}

window.prevSlide = () => goToSlide(sliderState.index - getVisibleCount());
window.nextSlide = () => goToSlide(sliderState.index + getVisibleCount());

function initSliderDrag() {
  const container = document.querySelector('.slider-container');
  if (!container) return;

  // 清除旧的拖拽监听（通过标记方式，避免克隆 DOM 破坏结构）
  if (container._dragInited) {
    container.removeEventListener('mousedown', container._onMouseDown);
    container.removeEventListener('touchstart', container._onTouchStart);
    container.removeEventListener('touchmove', container._onTouchMove);
    container.removeEventListener('touchend', container._onTouchEnd);
    container.removeEventListener('click', container._onClick);
    if (container._onMouseMove) window.removeEventListener('mousemove', container._onMouseMove);
    if (container._onMouseUp) window.removeEventListener('mouseup', container._onMouseUp);
  }

  const track = document.getElementById('slider-track');
  let startX = 0, startOffset = 0, dragging = false;

  function onStart(x) {
    dragging = true;
    startX = x;
    startOffset = -sliderState.index * getSlideWidth();
    track.classList.add('no-transition');
    container.classList.add('dragging');
  }
  function onMove(x) {
    if (!dragging) return;
    const delta = x - startX;
    track.style.transform = `translateX(${startOffset + delta}px)`;
  }
  function onEnd(x) {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('no-transition');
    container.classList.remove('dragging');
    const delta = x - startX;
    const threshold = 60;
    if (delta < -threshold) goToSlide(sliderState.index + getVisibleCount());
    else if (delta > threshold) goToSlide(sliderState.index - getVisibleCount());
    else updateSliderTransform();
  }

  container._onMouseDown = e => { e.preventDefault(); onStart(e.clientX); };
  container._onMouseMove = e => onMove(e.clientX);
  container._onMouseUp = e => onEnd(e.clientX);
  container._onTouchStart = e => onStart(e.touches[0].clientX);
  container._onTouchMove = e => onMove(e.touches[0].clientX);
  container._onTouchEnd = e => onEnd(e.changedTouches[0].clientX);
  container._onClick = e => {
    if (Math.abs(e.clientX - startX) < 5) {
      const slide = e.target.closest('.slide');
      if (slide && !e.target.closest('.slide-zoom-btn')) {
        openLightbox(parseInt(slide.dataset.index));
      }
    }
  };

  container.addEventListener('mousedown', container._onMouseDown);
  window.addEventListener('mousemove', container._onMouseMove);
  window.addEventListener('mouseup', container._onMouseUp);
  container.addEventListener('touchstart', container._onTouchStart, { passive: true });
  container.addEventListener('touchmove', container._onTouchMove, { passive: true });
  container.addEventListener('touchend', container._onTouchEnd);
  container.addEventListener('click', container._onClick);
  container._dragInited = true;
}

// ============================================================
// 灯箱
// ============================================================
let lightboxIndex = 0;
window.openLightbox = function(index) {
  lightboxIndex = index;
  updateLightbox();
  document.getElementById('lightbox').classList.add('active');
  document.body.style.overflow = 'hidden';
};

function updateLightbox() {
  const photos = sliderState.photos;
  const photo = photos[lightboxIndex];
  if (!photo) return;
  const img = document.getElementById('lb-img');
  const caption = document.getElementById('lb-caption');
  const category = document.getElementById('lb-category');
  if (img) img.src = photo.url;
  if (caption) caption.textContent = photo.caption;
  if (category) category.textContent = photo.category;
}

window.closeLightbox = function() {
  document.getElementById('lightbox').classList.remove('active');
  document.body.style.overflow = '';
};

window.lightboxPrev = function() {
  lightboxIndex = (lightboxIndex - 1 + sliderState.photos.length) % sliderState.photos.length;
  updateLightbox();
};
window.lightboxNext = function() {
  lightboxIndex = (lightboxIndex + 1) % sliderState.photos.length;
  updateLightbox();
};

document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (!lb?.classList.contains('active')) return;
  if (e.key === 'Escape') window.closeLightbox();
  if (e.key === 'ArrowLeft') window.lightboxPrev();
  if (e.key === 'ArrowRight') window.lightboxNext();
});

// ============================================================
// 音乐播放器
// ============================================================
let musicState = {
  tracks: [],
  current: 0,
  playing: false,
  audio: null,
  shuffle: false,
  repeat: false,
  visualizerBars: [],
  animFrame: null
};

function initMusicPlayer() {
  musicState.tracks = DB.get('music');
  musicState.audio = new Audio();
  musicState.audio.volume = 0.7;

  renderPlaylist();
  if (musicState.tracks.length > 0) {
    loadTrack(0);
  } else {
    setText('player-title', '暂无音乐');
    setText('player-artist', '请在管理后台添加');
    setText('player-duration', '0:00');
  }
  setupAudioEvents();
  initVisualizer();
  setupVolumeSlider();

  document.getElementById('player-progress')?.addEventListener('click', e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    if (musicState.audio.duration) musicState.audio.currentTime = ratio * musicState.audio.duration;
  });
}

function loadTrack(index) {
  const t = musicState.tracks[index];
  if (!t) return;
  musicState.current = index;
  musicState.audio.src = t.url;

  setText('player-title', t.title);
  setText('player-artist', t.artist);

  // 封面：有则设置，无则清空
  const vinylCover = document.getElementById('vinyl-cover');
  if (vinylCover) {
    vinylCover.src = t.cover || '';
    vinylCover.onerror = () => { vinylCover.src = ''; };
  }

  // 时长：有记录值则直接显示，否则等音频加载
  if (t.duration && t.duration !== '0:00') {
    setText('player-duration', t.duration);
  } else {
    musicState.audio.onloadedmetadata = () => {
      setText('player-duration', formatTime(musicState.audio.duration));
    };
  }

  document.querySelectorAll('.playlist-item').forEach((item, i) => {
    item.classList.toggle('active', i === index);
  });

  if (musicState.playing) {
    musicState.audio.play().catch(() => {});
    updateVinyl(true);
  }
}

function setupAudioEvents() {
  const audio = musicState.audio;
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    setStyle('progress-fill', 'width', pct + '%');
    setText('player-current', formatTime(audio.currentTime));
  });
  audio.addEventListener('ended', () => {
    if (musicState.repeat) { audio.currentTime = 0; audio.play(); return; }
    if (musicState.shuffle) {
      let next;
      do { next = Math.floor(Math.random() * musicState.tracks.length); } while (next === musicState.current);
      loadTrack(next); audio.play();
    } else {
      const next = (musicState.current + 1) % musicState.tracks.length;
      loadTrack(next); audio.play();
    }
  });
}

window.togglePlay = function() {
  const audio = musicState.audio;
  if (audio.paused) {
    audio.play().then(() => {
      musicState.playing = true;
      updateVinyl(true);
      updatePlayBtn(true);
      startVisualizer();
    }).catch(() => {});
  } else {
    audio.pause();
    musicState.playing = false;
    updateVinyl(false);
    updatePlayBtn(false);
    stopVisualizer();
  }
};

window.prevTrack = function() {
  const idx = (musicState.current - 1 + musicState.tracks.length) % musicState.tracks.length;
  loadTrack(idx);
  if (musicState.playing) musicState.audio.play();
};

window.nextTrack = function() {
  const idx = (musicState.current + 1) % musicState.tracks.length;
  loadTrack(idx);
  if (musicState.playing) musicState.audio.play();
};

window.toggleShuffle = function() {
  musicState.shuffle = !musicState.shuffle;
  document.getElementById('btn-shuffle')?.classList.toggle('active', musicState.shuffle);
};

window.toggleRepeat = function() {
  musicState.repeat = !musicState.repeat;
  document.getElementById('btn-repeat')?.classList.toggle('active', musicState.repeat);
};

function updateVinyl(play) {
  document.querySelector('.vinyl')?.classList.toggle('playing', play);
  const needle = document.querySelector('.vinyl-needle');
  if (needle) needle.classList.toggle('off', !play);
}

function updatePlayBtn(playing) {
  const btn = document.getElementById('btn-play');
  if (btn) btn.innerHTML = playing ? '⏸' : '▶';
}

function renderPlaylist() {
  const container = document.getElementById('playlist-items');
  if (!container) return;
  container.innerHTML = musicState.tracks.map((t, i) => `
    <div class="playlist-item ${i === 0 ? 'active' : ''}" onclick="loadTrackAndPlay(${i})">
      <img src="${t.cover}" alt="${t.title}" class="pl-cover" onerror="this.style.background='#333'">
      <div class="pl-info">
        <div class="pl-title">
          <div class="pl-playing-icon">
            <span></span><span></span><span></span>
          </div>
          ${t.title}
        </div>
        <div class="pl-artist">${t.artist}</div>
      </div>
      <div class="pl-duration">${t.duration}</div>
    </div>
  `).join('');
}

window.loadTrackAndPlay = function(index) {
  loadTrack(index);
  musicState.playing = true;
  musicState.audio.play().then(() => {
    updateVinyl(true);
    updatePlayBtn(true);
    startVisualizer();
  }).catch(() => {});
};

function setupVolumeSlider() {
  const slider = document.getElementById('volume-slider');
  if (!slider) return;

  function updateSliderBg(val) {
    const pct = val + '%';
    slider.style.background = `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}, rgba(255,255,255,0.1) ${pct}, rgba(255,255,255,0.1) 100%)`;
  }

  slider.value = musicState.audio.volume * 100;
  updateSliderBg(slider.value);

  slider.addEventListener('input', () => {
    musicState.audio.volume = slider.value / 100;
    updateSliderBg(slider.value);
    const icon = document.querySelector('.volume-icon');
    if (icon) icon.textContent = slider.value == 0 ? '🔇' : slider.value < 50 ? '🔉' : '🔊';
  });
  document.querySelector('.volume-icon')?.addEventListener('click', () => {
    musicState.audio.muted = !musicState.audio.muted;
    document.querySelector('.volume-icon').textContent = musicState.audio.muted ? '🔇' : '🔊';
    updateSliderBg(musicState.audio.muted ? 0 : slider.value);
  });
}

// ============================================================
// 音频可视化 (无 Web Audio API 的模拟版)
// ============================================================
function initVisualizer() {
  const vis = document.getElementById('visualizer');
  if (!vis) return;
  vis.innerHTML = Array.from({ length: 20 }, (_, i) =>
    `<div class="bar" style="height:4px" id="bar-${i}"></div>`
  ).join('');
}

function startVisualizer() {
  if (musicState.animFrame) return;
  function tick() {
    for (let i = 0; i < 20; i++) {
      const bar = document.getElementById('bar-' + i);
      if (bar) {
        const h = musicState.playing
          ? Math.floor(4 + Math.random() * 40 * (0.5 + Math.sin(Date.now() / 400 + i * 0.5) * 0.5))
          : 4;
        bar.style.height = h + 'px';
      }
    }
    musicState.animFrame = requestAnimationFrame(tick);
  }
  tick();
}

function stopVisualizer() {
  if (musicState.animFrame) {
    cancelAnimationFrame(musicState.animFrame);
    musicState.animFrame = null;
  }
  for (let i = 0; i < 20; i++) {
    const bar = document.getElementById('bar-' + i);
    if (bar) bar.style.height = '4px';
  }
}

// ============================================================
// 视频播放
// ============================================================
function initVideoGrid() {
  const videos = DB.get('videos');
  const container = document.getElementById('video-grid');
  if (!container) return;

  container.innerHTML = videos.map((v, i) => `
    <div class="glass-card video-card reveal" onclick="openVideo('${v.url}')">
      <div class="video-thumb">
        <img src="${v.cover}" alt="${v.title}" loading="lazy">
        <div class="video-play-overlay">
          <div class="play-icon">▶</div>
        </div>
        <div class="video-duration">${v.duration}</div>
      </div>
      <div class="video-info">
        <div class="video-title">${v.title}</div>
        <div class="video-desc">${v.desc}</div>
      </div>
    </div>
  `).join('');

  initReveal();
}

window.openVideo = function(url) {
  const modal = document.getElementById('video-modal');
  const videoEl = document.getElementById('modal-video');
  if (!modal || !videoEl) return;
  videoEl.src = url;
  modal.classList.add('active');
  videoEl.play().catch(() => {});
  document.body.style.overflow = 'hidden';
};

window.closeVideo = function() {
  const modal = document.getElementById('video-modal');
  const videoEl = document.getElementById('modal-video');
  if (modal) modal.classList.remove('active');
  if (videoEl) { videoEl.pause(); videoEl.src = ''; }
  document.body.style.overflow = '';
};

document.addEventListener('click', e => {
  if (e.target.id === 'video-modal') window.closeVideo();
});

// ============================================================
// Reveal on scroll
// ============================================================
function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal:not(.visible)').forEach(el => observer.observe(el));
}

// ============================================================
// Helpers
// ============================================================
function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}
function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = text; }
function setAttr(id, attr, val) { const el = document.getElementById(id); if (el) el[attr] = val; }
function setStyle(id, prop, val) { const el = document.getElementById(id); if (el) el.style[prop] = val; }
