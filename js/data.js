// ============================================================
// 数据存储层 - 通过后端 API 持久化到 data.json 文件
// ============================================================

const DB = {
  // 内存缓存，避免重复请求
  _cache: null,

  // 默认数据（后端首次启动时写入文件，这里仅作前端兜底）
  defaults: {
    profile: {
      name: "Alex Chen",
      role: "Full-Stack Developer & Creative Coder",
      school: "Tsinghua University · Computer Science · Class of 2024",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=alex&backgroundColor=b6e3f4",
      bio: "热爱技术与艺术的交叉地带，专注于构建优雅、高性能的 Web 应用。喜欢用代码诠释创意，用设计传递情感。",
      hobbies: [
        { icon: "🎵", label: "音乐制作" },
        { icon: "📷", label: "摄影" },
        { icon: "🎮", label: "游戏开发" },
        { icon: "✈️", label: "旅行" },
        { icon: "📚", label: "阅读" },
        { icon: "🏃", label: "长跑" }
      ],
      socials: [
        { platform: "GitHub", url: "https://github.com", icon: "github" },
        { platform: "Twitter", url: "https://twitter.com", icon: "twitter" },
        { platform: "Email", url: "mailto:alex@example.com", icon: "mail" }
      ]
    },
    team: [],
    photos: [],
    music: [],
    videos: []
  },

  // 加载全部数据到缓存（异步）
  async loadAll() {
    try {
      const res = await fetch('/api/all');
      if (!res.ok) throw new Error('fetch failed');
      this._cache = await res.json();
    } catch (e) {
      console.warn('[DB] 无法连接后端，使用默认数据', e);
      this._cache = JSON.parse(JSON.stringify(this.defaults));
    }
  },

  // 同步读取（从缓存）
  get(key) {
    if (this._cache && key in this._cache) {
      return JSON.parse(JSON.stringify(this._cache[key]));
    }
    return JSON.parse(JSON.stringify(this.defaults[key] ?? null));
  },

  // 异步保存到后端文件，同时更新缓存
  async set(key, value) {
    if (!this._cache) this._cache = {};
    this._cache[key] = value;
    try {
      const res = await fetch('/api/' + key, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value)
      });
      if (!res.ok) throw new Error('save failed');
      return true;
    } catch (e) {
      console.error('[DB] 保存失败:', e);
      return false;
    }
  },

  // 兼容旧同步 set（如 admin.js 中调用），内部调用异步版本
  setSync(key, value) {
    this.set(key, value);
  },

  // 初始化：加载数据
  async init() {
    await this.loadAll();
  }
};
