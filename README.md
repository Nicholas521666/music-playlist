# 个人音乐歌单管理项目（Vue 3 + Pinia）

## 功能对照考试要求

1. 以卡片形式展示所有歌曲：歌名、歌手、专辑、时长、收藏状态、评分（1–5 星）
2. 修改歌曲各项信息（编辑弹窗）
3. 单个删除 + 勾选批量删除（含全选）
4. 歌曲收藏状态切换（♥ 收藏 / 已收藏），支持"只看收藏"筛选
5. 数据使用 Pinia 状态管理，并通过 localStorage 浏览器缓存实现持久化（刷新不丢）
6. 自行设计的深色音乐网站风格 UI，自适应布局

额外功能：关键词搜索（歌名/歌手/专辑）、星级点击评分、统计栏（总数/已收藏/当前筛选）、恢复默认歌单。

## 目录结构

```
my-vue
├─ index.html
├─ package.json
├─ vite.config.js
└─ src
   ├─ main.js            # 入口，注册 Pinia
   ├─ style.css          # 全局样式
   ├─ App.vue            # 页面：列表、搜索、批量选择、添加/编辑弹窗
   └─ stores
      └─ songs.js        # Pinia store：数据、计算属性、增删改方法、localStorage 持久化
```

## 本地运行

```bash
npm install
npm run dev      # 开发预览 http://localhost:5173
npm run build    # 打包到 dist
npm run preview  # 预览打包结果
```

## 部署（GitHub + Vercel）

在项目根目录打开 Git Bash：

```bash
git config --global user.name "你的github用户名"
git config --global user.email "你的github邮箱"
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

然后登录 vercel.com → Add New → Project → 导入该仓库 → Framework 选 Vite，Build Command `npm run build`，Output Directory `dist` → Deploy，得到在线域名。
