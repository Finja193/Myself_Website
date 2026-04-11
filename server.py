"""
Portfolio 本地服务器
运行方式: python server.py
访问地址: http://localhost:8080
"""
import http.server
import json
import os
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).parent
DATA_FILE = ROOT / "data.json"

# ── 初始默认数据 ───────────────────────────────────────────────
DEFAULT_DATA = {
    "profile": {
        "name": "Alex Chen",
        "role": "Full-Stack Developer & Creative Coder",
        "school": "Tsinghua University · Computer Science · Class of 2024",
        "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=alex&backgroundColor=b6e3f4",
        "bio": "热爱技术与艺术的交叉地带，专注于构建优雅、高性能的 Web 应用。喜欢用代码诠释创意，用设计传递情感。",
        "hobbies": [
            {"icon": "🎵", "label": "音乐制作"},
            {"icon": "📷", "label": "摄影"},
            {"icon": "🎮", "label": "游戏开发"},
            {"icon": "✈️", "label": "旅行"},
            {"icon": "📚", "label": "阅读"},
            {"icon": "🏃", "label": "长跑"}
        ],
        "socials": [
            {"platform": "GitHub", "url": "https://github.com", "icon": "github"},
            {"platform": "Twitter", "url": "https://twitter.com", "icon": "twitter"},
            {"platform": "Email", "url": "mailto:alex@example.com", "icon": "mail"}
        ]
    },
    "team": [
        {"id": 1, "name": "Alex Chen", "role": "队长 · 全栈开发",
         "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=alex&backgroundColor=b6e3f4",
         "desc": "负责架构设计与核心功能开发，5年 Web 开发经验。",
         "skills": ["React", "Node.js", "TypeScript", "PostgreSQL"]},
        {"id": 2, "name": "Mia Wang", "role": "UI/UX 设计师",
         "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=mia&backgroundColor=ffd5dc",
         "desc": "专注于用户体验与交互设计，擅长 Figma 与动效设计。",
         "skills": ["Figma", "Motion Design", "CSS", "Illustration"]},
        {"id": 3, "name": "Leo Zhang", "role": "后端工程师",
         "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=leo&backgroundColor=c0aede",
         "desc": "负责服务端架构、数据库优化与 API 设计。",
         "skills": ["Python", "FastAPI", "Redis", "Docker"]},
        {"id": 4, "name": "Zoe Liu", "role": "数据科学家",
         "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=zoe&backgroundColor=d1f4cc",
         "desc": "专注于机器学习模型训练与数据可视化分析。",
         "skills": ["Python", "TensorFlow", "D3.js", "Spark"]}
    ],
    "photos": [
        {"id": 1, "url": "https://picsum.photos/seed/city1/800/600", "caption": "城市夜景", "category": "城市"},
        {"id": 2, "url": "https://picsum.photos/seed/nature2/800/600", "caption": "山间晨雾", "category": "自然"},
        {"id": 3, "url": "https://picsum.photos/seed/arch3/800/600", "caption": "现代建筑", "category": "建筑"},
        {"id": 4, "url": "https://picsum.photos/seed/port4/800/600", "caption": "港口黄昏", "category": "城市"},
        {"id": 5, "url": "https://picsum.photos/seed/forest5/800/600", "caption": "森林小径", "category": "自然"},
        {"id": 6, "url": "https://picsum.photos/seed/sky6/800/600", "caption": "星空银河", "category": "自然"},
        {"id": 7, "url": "https://picsum.photos/seed/street7/800/600", "caption": "街头艺术", "category": "城市"},
        {"id": 8, "url": "https://picsum.photos/seed/beach8/800/600", "caption": "海边日落", "category": "自然"},
        {"id": 9, "url": "https://picsum.photos/seed/museum9/800/600", "caption": "博物馆走廊", "category": "建筑"}
    ],
    "music": [
        {"id": 1, "title": "Clair de Lune", "artist": "Claude Debussy",
         "cover": "https://picsum.photos/seed/music1/300/300",
         "url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", "duration": "5:02"},
        {"id": 2, "title": "Gymnopédie No.1", "artist": "Erik Satie",
         "cover": "https://picsum.photos/seed/music2/300/300",
         "url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", "duration": "3:45"},
        {"id": 3, "title": "Nocturne Op.9", "artist": "Frédéric Chopin",
         "cover": "https://picsum.photos/seed/music3/300/300",
         "url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", "duration": "4:33"},
        {"id": 4, "title": "Reverie", "artist": "Claude Debussy",
         "cover": "https://picsum.photos/seed/music4/300/300",
         "url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", "duration": "6:10"},
        {"id": 5, "title": "Liebestraum", "artist": "Franz Liszt",
         "cover": "https://picsum.photos/seed/music5/300/300",
         "url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", "duration": "4:55"}
    ],
    "videos": [
        {"id": 1, "title": "城市延时摄影", "desc": "24小时城市脉动记录",
         "cover": "https://picsum.photos/seed/vid1/640/360",
         "url": "https://www.w3schools.com/html/mov_bbb.mp4", "duration": "2:30"},
        {"id": 2, "title": "自然风光集锦", "desc": "四季山川美景",
         "cover": "https://picsum.photos/seed/vid2/640/360",
         "url": "https://www.w3schools.com/html/mov_bbb.mp4", "duration": "3:15"},
        {"id": 3, "title": "代码背后的故事", "desc": "一个项目诞生的历程",
         "cover": "https://picsum.photos/seed/vid3/640/360",
         "url": "https://www.w3schools.com/html/mov_bbb.mp4", "duration": "5:00"},
        {"id": 4, "title": "音乐创作 Vlog", "desc": "记录一首歌的诞生",
         "cover": "https://picsum.photos/seed/vid4/640/360",
         "url": "https://www.w3schools.com/html/mov_bbb.mp4", "duration": "4:20"},
        {"id": 5, "title": "旅行片段·京都", "desc": "漫步古都的一天",
         "cover": "https://picsum.photos/seed/vid5/640/360",
         "url": "https://www.w3schools.com/html/mov_bbb.mp4", "duration": "3:45"},
        {"id": 6, "title": "团队日常", "desc": "我们的工作与生活",
         "cover": "https://picsum.photos/seed/vid6/640/360",
         "url": "https://www.w3schools.com/html/mov_bbb.mp4", "duration": "2:00"}
    ]
}

def load_data():
    if DATA_FILE.exists():
        try:
            return json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    data = DEFAULT_DATA.copy()
    save_data(data)
    return data

def save_data(data):
    DATA_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print(f"  {self.address_string()} - {fmt % args}")

    # ── CORS + JSON 响应头 ──────────────────────────────────────
    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    # ── GET /api/<key> 读取数据 ─────────────────────────────────
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")

        if path == "/api/all":
            self.send_json(load_data())
            return

        if path.startswith("/api/"):
            key = path[5:]
            data = load_data()
            if key in data:
                self.send_json(data[key])
            else:
                self.send_json({"error": "not found"}, 404)
            return

        # 普通静态文件
        super().do_GET()

    # ── POST /api/<key> 保存数据 ────────────────────────────────
    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")

        if path.startswith("/api/"):
            key = path[5:]
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length)
            try:
                value = json.loads(body.decode("utf-8"))
            except Exception:
                self.send_json({"error": "invalid JSON"}, 400)
                return
            data = load_data()
            data[key] = value
            save_data(data)
            print(f"  ✅ 已保存: {key}")
            self.send_json({"ok": True})
            return

        self.send_json({"error": "not found"}, 404)


if __name__ == "__main__":
    import socketserver
    PORT = 8080
    print(f"\n{'='*45}")
    print(f"  🚀 Portfolio 服务器启动成功！")
    print(f"  🌐 主页:   http://localhost:{PORT}")
    print(f"  ⚙️  后台:   http://localhost:{PORT}/admin/")
    print(f"  💾 数据:   {DATA_FILE}")
    print(f"  按 Ctrl+C 停止服务器")
    print(f"{'='*45}\n")
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        httpd.allow_reuse_address = True
        httpd.serve_forever()
