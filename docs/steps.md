# WhereIsIt 开发记录

按时间顺序记录每个 Step 的问题、决定、关键代码和真实结果。模板配置、测试工具和 CI 的基础知识已记录在 RoostMap 的笔记中，这里不再重复。

---

## Step 01 · 建立项目基础

### 这一步做什么

仓库由 React 模板创建，起点是一个能运行的纯前端项目：所有文件都在根目录，CI 会部署到 Azure Static Web Apps。

这和 WhereIsIt 的需要有两点不同：

- 项目以后会有 Express 后端，根目录不能只属于前端。
- 项目不使用 Azure Static Web Apps，原有的部署任务没有密钥，一定会失败。

这一步把仓库整理成能同时容纳前后端的结构，只保留质量检查，并写下产品和技术设计。页面内容不在这一步修改。

### 1. 创建开发分支

`main` 只接收通过检查的 Pull Request，所以改动放在短期分支上。这一步是工程整理，不是产品功能，因此使用 `chore`：

```bash
git switch -c chore/project-foundation
```

项目由一个人开发，每个 Step 完成后直接合并，不需要长期存在的 `develop` 分支。

### 2. 把前端移入 `web/`

前端和后端放在同一个仓库，是因为一个功能常常同时修改接口和页面，这样只需要一个 Pull Request。两边的依赖不同，所以各自有独立的 `package.json`：

```text
WhereIsIt/
├── .github/workflows/
├── docs/
├── web/   # React 前端
└── api/   # 预留给 Express 后端
```

`.github/` 必须留在根目录，GitHub 才能识别 workflow。`.gitignore` 里的 `node_modules/`、`dist/` 等规则对子文件夹同样有效，也留在根目录。

其余前端文件用 `git mv` 一起移动，Git 会把它们记录为重命名：

```bash
mkdir web
git mv .env.example components.json eslint.config.js index.html package.json package-lock.json playwright.config.ts public src tests tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts web/
```

Vite、TypeScript、Playwright 和 shadcn/ui 的配置都使用相对路径，整组移动后不需要修改。32 个文件全部显示为 `R`。在 `web/` 中运行 `npm ci` 和 `npm run check`，检查全部通过，说明移动没有影响现有功能。

### 3. 修复依赖漏洞

`npm ci` 同时报告了 28 个漏洞，其中 2 个为 critical。`npm audit` 显示，它们来自模板锁定的旧版本，例如 `vite` 8.3.2 和间接依赖 `cross-spawn`。

这些问题等到移动后的检查通过才处理。如果同时移动文件和升级依赖，检查失败时就无法判断是哪一个造成的。

```bash
npm audit fix
```

这条命令只在 `package.json` 允许的版本范围内升级。没有使用 `--force`，因为它可能安装不兼容的大版本。

第一次运行后还剩 `undici` 一个漏洞。它由 `jsdom` 引入，只用于单元测试。再次运行后，`npm audit` 显示：

```text
found 0 vulnerabilities
```

升级后 `npm run check` 仍然全部通过。这只说明 npm 当前没有已知的漏洞公告，以后仍可能出现新的。

### 4. 只保留质量检查

前端移动后，原来的 workflow 会在根目录运行 `npm ci`，找不到 `package.json`。部署任务也不再需要，因此删除 `production.yml` 和 `staticwebapp.config.json`，并从 `pull-request.yml` 中移除部署、部署后测试和清理预览的任务。

`staticwebapp.config.json` 的移动已经暂存但还没有提交，所以删除时需要 `-f`：

```bash
git rm .github/workflows/production.yml
git rm -f web/public/staticwebapp.config.json
```

质量检查用 `working-directory` 指定目录：

```yaml
defaults:
  run:
    working-directory: web
```

它只对 `run` 步骤有效。`uses` 步骤的路径仍从仓库根目录计算，需要写完整：

```yaml
cache-dependency-path: web/package-lock.json
path: web/playwright-report
```

部署会在应用可以发布时重新加入。

### 5. 写下设计和项目说明

模板的技术文档描述的是模板本身，因此删除，换成三份职责不同的文档：

```text
AGENTS.md                → 怎么协作和工作
docs/PROJECT_DESIGN.md   → 做什么、给谁用、有哪些规则
docs/TECHNICAL_SPEC.md   → 用什么技术、数据怎么流动
```

写设计时需要先明确位置的方向，否则地图标记无法计算：左右侧按从入口往里走的方向判断，bay 从入口开始编号。

`README.md` 改为介绍 WhereIsIt。Git 不记录空文件夹，所以用 `api/README.md` 保留后端的位置，并说明后端还没有开始。最后把前端项目名从模板名改为 `whereisit-web`，并同步锁文件：

```bash
npm --prefix web pkg set name=whereisit-web
npm --prefix web install --package-lock-only
```

### 6. 验证并合并

锁文件有改动，所以先按 CI 的方式重新安装，再运行完整检查：

```bash
npm --prefix web ci
npm --prefix web run check
```

```text
lint        通过
单元测试     8 个通过
生产构建     通过
浏览器测试   4 个通过
```

这证明新的目录结构在本地可以安装、测试和构建。页面仍是模板的占位内容，由下一步替换。

随后提交并创建 Pull Request：

```bash
git add .
git commit -m "chore: set up project foundation"
git push -u origin chore/project-foundation
```

Pull Request 的 `Quality` 检查在 GitHub 的环境中重复同样的安装和检查。通过后 squash merge 到 `main`，并删除分支。

### Step 01 完成状态

```text
✅ 前端位于 web/，api/ 预留给后端
✅ 依赖没有已知漏洞
✅ Azure 部署任务和配置已移除
✅ 产品设计、技术规格和协作规则已写入仓库
✅ 本地检查通过
✅ Pull Request 的 Quality 检查通过
✅ 已 squash merge 到 main，分支已删除
```
