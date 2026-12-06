<p align="center">
  <img src="worddrop-bear.png" alt="WordDrop Logo" width="120" />
</p>
<h1 align="center">WordDrop · 词落</h1>
<p align="center">
  <em>用游戏的方式高效记单词 🎯</em>
</p>

<p align="center">
  <a href="https://lxy0071122-design.github.io/worddrop/"><img src="https://img.shields.io/badge/online-demo-6355ee?style=for-the-badge" alt="Online Demo" /></a>
  <img src="https://img.shields.io/badge/platform-web-blue?style=for-the-badge" alt="Platform" />
</p>

---

## ✨ 特色

- 🎮 **游戏化学习** — 边玩边记，告别枯燥背单词
- 📚 **内置多词库** — CET-4/6、雅思、托福、考研、高中、初中
- 📥 **自定义词库** — 支持导入 Excel/CSV
- 🌐 **全中文界面** — 零门槛上手
- 💾 **纯静态部署** — 无需后端，GitHub Pages 即开即用

## 🚀 在线体验

👉 https://lxy0071122-design.github.io/worddrop/

## 🗂️ 项目结构

```
worddrop/
├── index.html              # 入口页面
├── 404.html                # SPA 回退
├── favicon.svg             # 网站图标
├── worddrop-bear.png       # Logo
├── meadow-hop.wav          # 游戏音效
├── assets/                 # 构建产物
│   ├── index-*.js          # 主应用
│   ├── index-*.css         # 样式
│   └── xlsx-*.js           # Excel 导入库
└── dictionaries/           # 词库数据
    ├── index.json          # 词库索引
    ├── cet4.json           # 四级
    ├── cet6.json           # 六级
    ├── ielts.json          # 雅思
    ├── toefl.json          # 托福
    ├── postgraduate.json   # 考研
    ├── senior.json         # 高中
    ├── junior.json         # 初中
    ├── words.json          # 通用词库
    └── template.csv        # 自定义词库模板
```

## 🛠️ 本地运行

需要 **Node.js 18+**。

```bash
# 方式一：用任意 HTTP 服务器
npx http-server -p 8080

# 方式二：Python 内置
python -m http.server 8080
```

然后浏览器访问 `http://localhost:8080`

## 📦 部署

项目已配置为 GitHub Pages 静态部署：

1. Fork 本仓库
2. Settings → Pages → Source 选择 `Deploy from a branch` → `main` → `/root`
3. 保存后等待 1-2 分钟即可访问 `https://<你的用户名>.github.io/worddrop/`

## 📝 License

ECDICT 词库基于 [ECDICT](https://github.com/skywind3000/ECDICT) 项目，详见 `dictionaries/ECDICT-LICENSE.txt`。
