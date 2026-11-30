# Workshop 现场问卷

纯静态网页，托管在 GitHub Pages，题目和答案都存在 Supabase。每个 session 有自己的题目、二维码和结果。

| 页面 | 用途 |
| --- | --- |
| `index.html` | session 列表；`index.html?s=3` 是第 3 个 session 的投屏二维码 |
| `survey.html?s=3` | 观众扫码后在手机上填写 |
| `results.html?s=3` | 投屏用，实时结果（每 3 秒刷新） |
| `admin.html` | 输入口令后编辑每个 session 的标题和题目、清空回答 |

## 1. 开通 Supabase（约 5 分钟）

1. 打开 <https://supabase.com>，用 GitHub 账号登录，新建一个 Project。
2. 左侧 **SQL Editor** → 把 `supabase.sql` 的内容整段粘贴进去 → Run。
3. 再把 `supabase-2-sessions.sql` 粘贴进去，**先把最后一行的 `CHANGE-ME` 换成你自己的编辑口令**，再 Run。
4. 复制两个值（最快：项目首页顶部的 **Connect** 按钮，弹窗里两个都有）：
   - Project URL（形如 `https://xxxx.supabase.co`）：左下角齿轮 **Project Settings → Data API**
   - Publishable key（`sb_publishable_...`）：**Project Settings → API Keys**；旧项目用 "Legacy API Keys" 里的 `anon` key 也行
   - 不要用 secret key / `service_role` key，那个不能公开
5. 把这两个值填进 `config.js` 的 `supabaseUrl` 和 `supabaseKey`。

这个 key 本来就是设计成公开的，可以放心提交到 GitHub。编辑口令不要提交。

## 2. 改题目

打开 `admin.html`，输入口令，选 session，改完点 Save，立刻生效，不需要重新发布。

- 题型：Single choice（单选）、Multiple choice（多选）、Open text（开放题）。
- 已经有人作答之后再改选项文字或删题，之前的回答会对不上；需要的话先点 **Clear this session's responses**。
- 换口令：在 SQL Editor 里运行 `update public.admin_secret set passcode = '新口令';`
- 增加 session：`insert into public.sessions (id, title) values ('21', 'Session 21');`

## 3. 本地试一下

```sh
python3 -m http.server 8000
```

打开 <http://localhost:8000/>。

## 4. 发布到 GitHub Pages

1. 把仓库 push 到 GitHub。
2. 仓库 **Settings → Pages** → Source 选 **Deploy from a branch** → 选分支和 `/ (root)` → Save。
3. 一两分钟后访问 `https://<用户名>.github.io/<仓库名>/`。

## 改代码之后

HTML 里引用脚本和样式时带了版本号（`style.css?v=2`），用来让浏览器在更新后立刻取新文件。改了任何 `.js` 或 `.css` 之后，把所有页面里的版本号加一再提交：

```sh
sed -i '' 's/?v=[0-9]*"/?v=3"/' *.html
```

在编辑页里改题目不需要做这一步。

## 注意

- 任何拿到网址的人都能提交、也能读到全部回答，不要用它收集敏感信息。
- 没有防重复提交，同一个人可以提交多次。
- 编辑口令只是一道简单的门，够挡住现场观众乱改；请用长一点的口令。
