# Workshop 现场问卷

纯静态网页，托管在 GitHub Pages，答案存在 Supabase。

| 页面 | 用途 |
| --- | --- |
| `index.html` | 投屏用，显示二维码 |
| `survey.html` | 观众扫码后在手机上填写 |
| `results.html` | 投屏用，实时结果（每 3 秒刷新） |

## 1. 开通 Supabase（约 5 分钟）

1. 打开 <https://supabase.com>，用 GitHub 账号登录，新建一个 Project。
2. 左侧 **SQL Editor** → 把 `supabase.sql` 的内容整段粘贴进去 → Run。
3. 复制两个值（最快：项目首页顶部的 **Connect** 按钮，弹窗里两个都有）：
   - Project URL（形如 `https://xxxx.supabase.co`）：左下角齿轮 **Project Settings → Data API**
   - Publishable key（`sb_publishable_...`）：**Project Settings → API Keys**；旧项目用 "Legacy API Keys" 里的 `anon` key 也行
   - 不要用 secret key / `service_role` key，那个不能公开
4. 把这两个值填进 `config.js` 的 `supabaseUrl` 和 `supabaseKey`。

这个 key 本来就是设计成公开的，可以放心提交到 GitHub。

## 2. 改题目

编辑 `config.js` 里的 `questions`，支持 `single`（单选）、`multiple`（多选）、`text`（开放题）。

## 3. 本地试一下

```sh
python3 -m http.server 8000
```

打开 <http://localhost:8000/survey.html> 提交一份，再看 <http://localhost:8000/results.html>。

## 4. 发布到 GitHub Pages

1. 把仓库 push 到 GitHub。
2. 仓库 **Settings → Pages** → Source 选 **Deploy from a branch** → 选分支和 `/ (root)` → Save。
3. 一两分钟后访问 `https://<用户名>.github.io/<仓库名>/`，二维码会自动指向线上的 `survey.html`。

## 清空测试数据

正式开始前，二选一：

- 把 `config.js` 里的 `surveyId` 换个名字（旧数据不再显示）；或
- 在 Supabase SQL Editor 里运行 `delete from public.responses;`

## 注意

- 任何拿到网址的人都能提交、也能读到全部回答，不要用它收集敏感信息。
- 没有防重复提交，同一个人可以提交多次。
