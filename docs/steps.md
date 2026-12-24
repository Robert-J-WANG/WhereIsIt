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

Pull Request 的 `Quality` 检查在 GitHub 的环境中重复同样的安装和检查。通过后合并到 `main`，并删除分支。

项目统一使用 squash merge：每个 Pull Request 在 `main` 上只留下一个提交，历史按 Step 排列，更容易查看。GitHub 默认提供三种合并方式，因此在仓库的 **Settings → General → Pull Requests** 中只保留一种：

```text
Allow merge commits     关闭
Allow squash merging    开启，默认提交信息使用 Pull Request 标题
Allow rebase merging    关闭
```

这样合并时只会出现 **Squash and merge**，不需要每次手动选择。

### Step 01 完成状态

```text
✅ 前端位于 web/，api/ 预留给后端
✅ 依赖没有已知漏洞
✅ Azure 部署任务和配置已移除
✅ 产品设计、技术规格和协作规则已写入仓库
✅ 本地检查通过
✅ Pull Request 的 Quality 检查通过
✅ 已合并到 main，分支已删除
✅ 仓库只允许 squash merge
```

---

## Step 02 · 建立手机外壳和路由

### 这一步做什么

项目基础已经完成，但页面仍是模板的占位内容，布局也是为宽屏设计的。WhereIsIt 的使用者拿着手机站在货架前，只做一件事：查找或更新商品位置。

这一步把模板界面换成手机外壳，并确定扫码、结果和编辑三个页面的路由。页面暂时只有标题、条码和跳转按钮，具体功能由后面的 Step 加入。

### 1. 创建开发分支

```bash
git switch -c feat/app-shell
```

### 2. 把宽屏外壳改为手机外壳

模板外壳最宽 72rem，带有导航和页脚。这里不需要它们：扫码页就是首页，其他页面都从它开始，点击标题就能返回。

产品只为手机设计，因此宽屏不做另一套布局，而是把同一个布局居中，并限制在 28rem（448px）：

```tsx
<div className="min-h-dvh bg-muted text-foreground">
  <div className="mx-auto flex min-h-dvh w-full max-w-(--app-max-width) flex-col bg-background sm:border-x">
    <header className="sticky top-0 z-10 ...">...</header>
    <main className="flex flex-1 flex-col p-4">{children}</main>
  </div>
</div>
```

`w-full` 让应用在手机上占满屏幕，`max-w` 只在宽屏上起作用。标题栏使用 `sticky` 固定在顶部，因为结果页以后会有地图和照片，向下滚动后仍要能一键返回扫码。

高度使用 `100dvh` 而不是 `100vh`。手机浏览器的地址栏会伸缩，`100vh` 按地址栏收起时计算，会让页面多出一段滚动；`100dvh` 跟随实际可见的高度。

在浏览器的 iPhone 16 尺寸（393 × 852）和宽屏下查看，手机上占满宽度，宽屏上居中显示。

### 3. 用条码确定路由

核心流程是「扫码 → 看位置 → 需要时更新」，对应三个页面：

```text
/                        → ScanPage
/products/:barcode       → ProductPage
/products/:barcode/edit  → EditLocationPage
*                        → NotFoundPage
```

条码放在 URL 中，而不是只保存在组件状态里。这样刷新页面不会丢失当前商品，链接也可以直接分享。页面用 `useParams` 读取条码：

```tsx
const { barcode } = useParams();
```

按钮高度统一为 44px（`h-11`），方便手指点击。模板的 `HomePage` 和 `SecondaryPage` 不再使用，因此删除。

### 4. 更新测试

旧测试检查的是已删除的页面。新的单元测试验证三个页面都能显示，并且条码来自 URL；浏览器测试验证用户能在结果页、编辑页和扫码页之间移动。

浏览器测试也从桌面尺寸改为手机尺寸：

```ts
...devices["Pixel 7"],
```

它仍然使用 Chromium，只模拟手机的屏幕和触摸，不能代替真实 iPhone 上的测试。

第一次运行检查时，浏览器测试没有启动：

```text
Error: Found another Vite dev process for this project at http://localhost:5173/
```

当时开发服务器正在运行，Playwright 本应直接使用它。问题在于两边的地址不同：开发服务器只监听 `localhost` 对应的 IPv6 地址 `::1`，Playwright 检查的却是 IPv4 地址 `127.0.0.1`。它找不到服务器，就尝试启动第二个，被 Vite 拒绝。

因此让 Playwright 也使用 `localhost`：

```ts
const localBaseURL = "http://localhost:5173";
// ...
command: "npm run dev",
```

没有使用报错中建议的 `--bypass-lock`，因为它只跳过检查，不解决地址不一致的问题。

### 5. 验证并合并

```bash
npm --prefix web run check
```

```text
lint        通过
单元测试     9 个通过
生产构建     通过
浏览器测试   4 个通过
```

这证明页面、路由和跳转可以正常工作。条码目前只是显示出来，还没有检查格式，也没有对应的商品数据。

提交后创建 Pull Request，`Quality` 检查通过后 squash merge 到 `main`，并删除分支：

```bash
git add .
git commit -m "feat: add phone app shell and routes"
git push -u origin feat/app-shell
```

### Step 02 完成状态

```text
✅ 手机上占满宽度，宽屏上居中并限制宽度
✅ 扫码、结果和编辑页面的路由可用
✅ 条码从 URL 读取，刷新后仍然保留
✅ 模板页面和名称已移除
✅ 浏览器测试使用手机尺寸
✅ 本地检查通过
✅ Pull Request 的 Quality 检查通过
✅ 已 squash merge 到 main，分支已删除
```

---

## Step 03 · 定义数据结构与假数据

### 这一步做什么

页面和路由已经可用，但结果页只能显示 URL 里的条码，没有商品和位置。后端要到前端完成后才开始，所以前端需要一份可靠的假数据，并且以后换成 API 时不用重写页面。

这一步先确定需要哪些字段，再用 Zod 写成数据结构，编写虚构店铺和 20 个商品，最后提供 `getProduct(barcode)` 这样的数据函数。页面在后面的 Step 使用这些数据。

### 1. 创建开发分支

```bash
git switch -c feat/mock-data
```

### 2. 确定需要的字段

字段的标准是：页面要显示、地图要计算，或者更新时要保存。价格、库存和分类与「商品放在哪里」无关，所以不加。

原来的设计把位置精确到第几个 bay。实际找商品时，只要知道大概在货架的哪一段，再对照照片里的相邻商品，就能快速找到，要求用户数 bay 反而会让更新变慢。因此位置改为四项：

```text
aisle       通道名称，数字或文字，例如 "3"、"Freezer"
side        从入口往里走，左边或右边的货架
horizontal  面对整排货架，左段、中段或右段
vertical    上层、中层或下层
```

`side` 和 `horizontal` 都可能是 `left`，但含义不同：前者站在通道口判断是哪一排货架，后者面对货架判断是哪一段。

通道名称来自店铺的列表，用户只能点选。这样不会出现 `Freezer` 和 `freezers` 两种写法，地图也知道每条通道画在哪里。

每个商品只有一个正常货架位置。促销位是临时的，以后作为单独的功能处理。产品设计和技术规格先按这些决定更新，再编写代码。

### 3. 用 Zod 定义数据结构

TypeScript 类型只在编译时有效。以后数据来自 API，内容可能不符合预期，所以用 Zod 在运行时检查，并从 schema 推导类型，避免写两遍：

```ts
export const locationSchema = z.object({
  aisle: z.string().min(1),
  side: z.enum(["left", "right"]),
  horizontal: z.enum(["left", "centre", "right"]),
  vertical: z.enum(["top", "middle", "bottom"]),
});

export type Location = z.infer<typeof locationSchema>;
```

商品和位置记录分开保存。商品名称在哪家店都一样，位置只属于某一家店：

```ts
export const locationRecordSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  barcode: barcodeSchema,
  location: locationSchema,
  photoUrls: z.array(z.string().min(1)).max(3),
  updatedBy: z.string().min(1),
  updatedAt: z.iso.datetime(),
});
```

更新位置时新增一条记录，不覆盖旧记录，这样出错时能查到原来的位置。照片属于位置记录，所以位置改变后，旧照片自然不再显示。

条码用文本而不是数字保存，因为它可能以 0 开头，转成数字会丢失这个 0。

### 4. 编写虚构店铺和商品

假数据需要覆盖页面会遇到的情况：

```text
有当前位置              大多数商品
搬过位置，有两条记录      Tomato paste
有商品，但没有位置        Lemon tea
没有品牌和规格           Paper towels
使用文字通道             Frozen peas、Vanilla ice cream
```

条码以 `2` 开头，这是保留给店内使用的号段，不会与真实零售商品冲突。校验位按 EAN-13 规则计算，之后可以用来测试扫码。

手写数据容易出错，例如使用店里没有的通道，而 TypeScript 只知道 `aisle` 是文本。因此用测试检查数据符合 schema、条码和记录编号不重复，并且每条记录都对应已知的店铺、商品和通道。

### 5. 通过数据函数读取

如果页面直接导入假数据，换成 API 时就要逐个修改页面。所以页面只调用数据函数：

```text
页面 → getProduct(barcode) → 假数据（以后换成 Express API）
```

```ts
export async function getProduct(
  barcode: string,
): Promise<ProductWithLocation | null> {
  const product = mockProducts.find((item) => item.barcode === barcode);

  if (!product) {
    return null;
  }

  return productWithLocationSchema.parse({
    ...product,
    currentLocation: findCurrentLocation(barcode),
  });
}
```

假数据可以立即返回，但函数仍然是 `async`，因为 API 请求需要等待。现在就返回 `Promise`，以后页面的调用方式不用改变。

`findCurrentLocation` 找出这家店、这个条码的全部记录，返回时间最新的一条。函数有三种结果，页面需要分别处理：

```text
商品 + 当前位置    已有位置，直接显示
商品 + null       认识这个商品，但还没有位置
null             不认识这个条码
```

### 6. 验证并合并

```bash
npm --prefix web run check
```

```text
lint        通过
单元测试     30 个通过
生产构建     通过
浏览器测试   4 个通过
```

这证明数据符合定义，并且三种查询结果都正确。页面还没有使用这些数据，所以浏览器中看不到变化。

提交后创建 Pull Request，`Quality` 检查通过后 squash merge 到 `main`，并删除分支：

```bash
git add .
git commit -m "feat: add data contracts and sample data"
git push -u origin feat/mock-data
```

### Step 03 完成状态

```text
✅ 位置字段已确定，设计文档已同步更新
✅ 商品、店铺和位置记录有 Zod 定义
✅ 虚构店铺有 20 个商品，覆盖主要情况
✅ getProduct 能区分有位置、没有位置和未知条码
✅ 本地检查通过
✅ Pull Request 的 Quality 检查通过
✅ 已 squash merge 到 main，分支已删除
```

---

## Step 04 · 实现扫码页

### 这一步做什么

数据函数已经可以按条码查找商品，但用户还没有办法输入条码。这一步确定应用的视觉风格，并完成扫码页的三种入口：摄像头扫码、手动输入和示例商品。

三种入口最后都打开 `/products/条码`，结果页不需要知道条码是怎么来的。

```text
web/src/styles/index.css                颜色和圆角
web/src/pages/ScanPage.tsx              扫码页
web/src/components/BarcodeScanner.tsx   控制摄像头
web/src/lib/detect-barcode.ts           识别画面中的条码
web/vite.config.ts                      手机测试用的 HTTPS
```

### 1. 创建开发分支

```bash
git switch -c feat/barcode-scan
```

### 2. 确定视觉风格

使用者站在货架前，需要一眼看到通道名称，所以结果页以一张紫色位置卡片为中心，其他内容保持简单。

颜色集中定义在 `web/src/styles/index.css` 的变量中，组件只使用 `bg-primary` 这样的名称。以后调整颜色时，只改这一个文件：

```css
:root {
  --background: #f5f3fc;
  --foreground: #26215c;
  --card: #ffffff;
  --primary: #534ab7;
  --primary-foreground: #ffffff;
  --muted-foreground: #5f5a8c;
  --border: #ddd8f3;
  --radius: 0.5rem;
  /* ... */
}

.dark {
  --background: #121212;
  --foreground: #f1f1f1;
  --card: #1e1e1e;
  --primary: #c9c3f7;
  --primary-foreground: #1e1846;
  --muted-foreground: #ababab;
  --border: #333333;
  /* ... */
}
```

深色背景使用中性的深灰色，紫色只留给卡片和按钮，这样重点更明显。

### 3. 手动输入条码

条码可能破损或反光，所以必须有手动输入。`web/src/pages/ScanPage.tsx` 保存输入内容和错误提示：

```tsx
const navigate = useNavigate();
const [barcode, setBarcode] = useState("");
const [error, setError] = useState("");
```

提交时先去掉空格，再用数据层已有的 `barcodeSchema` 检查，页面和数据层只有一套规则：

```tsx
function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault();

  const result = barcodeSchema.safeParse(barcode.replaceAll(" ", ""));

  if (!result.success) {
    setError("Enter 8, 12 or 13 digits.");
    return;
  }

  openProduct(result.data);
}
```

`openProduct` 是扫码和手动输入共用的出口：

```tsx
const openProduct = useCallback(
  (value: string) => {
    const fullBarcode = value.length === 12 ? "0" + value : value;

    navigate(`/products/${fullBarcode}`);
  },
  [navigate],
);
```

摄像头会把 12 位的 UPC 识别成前面带 0 的 13 位条码，所以手动输入 12 位时也补上 0，保证同一个商品只有一个编号。`useCallback` 的作用在第 6 节说明。

输入框放在 `<form>` 中，点击按钮和按回车都能提交：

```tsx
<form onSubmit={handleSubmit}>
  <label htmlFor="barcode">Barcode will not scan?</label>
  <input
    className="h-11 text-base ..."
    id="barcode"
    inputMode="numeric"
    onChange={(event) => {
      setBarcode(event.target.value);
      setError("");
    }}
    value={barcode}
  />
  <Button type="submit">Find</Button>
  {error && <p className="text-destructive ...">{error}</p>}
</form>
```

- `inputMode="numeric"` 打开数字键盘。不用 `type="number"`，因为条码是文本，开头的 0 不能丢失。
- `text-base` 是 16px。更小的字会让 iPhone 在点击输入框时自动放大页面。

### 4. 加入示例商品

没有商品在手的访客可以点击示例。三个商品分别对应搬过位置、文字通道和没有位置：

```tsx
const sampleProducts = [
  { name: "Tomato paste", barcode: "2000000000077" },
  { name: "Vanilla ice cream", barcode: "2000000000190" },
  { name: "Lemon tea", barcode: "2000000000206" },
];
```

```tsx
<div className="grid gap-2">
  {sampleProducts.map((product) => (
    <Button asChild key={product.barcode} variant="outline">
      <Link to={`/products/${product.barcode}`}>{product.name}</Link>
    </Button>
  ))}
</div>
```

### 5. 识别画面中的条码

浏览器有原生的条码识别 API，但 iPhone 默认没有开启。`barcode-detector` 使用同样的 API，识别功能由 WebAssembly 完成，因此 iPhone 也能使用：

```bash
npm --prefix web install barcode-detector
```

`web/src/lib/detect-barcode.ts` 识别视频的当前画面，没有找到时返回 `null`：

```ts
import { BarcodeDetector } from "barcode-detector/ponyfill";

const detector = new BarcodeDetector({ formats: ["ean_13", "ean_8"] });

export async function detectBarcode(
  video: HTMLVideoElement,
): Promise<string | null> {
  const barcodes = await detector.detect(video);

  return barcodes[0]?.rawValue ?? null;
}
```

`formats` 只包含零售商品使用的格式。识别引擎在第一次使用时从公共 CDN 下载，因此目前需要网络；实现离线功能时再改为由应用自己提供。

### 6. 控制摄像头

`web/src/components/BarcodeScanner.tsx` 只负责摄像头，识别成功后通过 `onDetected` 把条码交给页面：

```text
打开摄像头 → 每 300 毫秒识别一次画面 → 找到条码 → 关闭摄像头 → 打开结果页
```

整个过程写在一个 `useEffect` 中，由四个函数组成：

```tsx
export function BarcodeScanner({ onDetected }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isActive = true;
    let stream: MediaStream | null = null;
    let timer: number | undefined;

    async function startCamera() { ... }
    async function scanFrame() { ... }
    function showError() { ... }
    function stopCamera() { ... }

    startCamera();

    return stopCamera;
  }, [onDetected]);

  // ...
}
```

**打开摄像头**：优先使用后置摄像头，把画面交给 `<video>` 播放，然后开始定时识别：

```tsx
async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });

    if (!isActive || !videoRef.current) {
      stopCamera();
      return;
    }

    videoRef.current.srcObject = stream;
    await videoRef.current.play();

    if (isActive) {
      timer = window.setInterval(scanFrame, 300);
    }
  } catch {
    showError();
  }
}
```

请求授权和播放视频都需要等待，用户可能在等待时离开。`isActive` 记录扫码是否仍在进行，每次等待之后都先检查它，避免离开后才打开摄像头或创建定时器。

**识别画面**：找到条码后先关闭摄像头，再通知页面：

```tsx
async function scanFrame() {
  if (!videoRef.current) {
    return;
  }

  try {
    const barcode = await detectBarcode(videoRef.current);

    if (barcode && isActive) {
      stopCamera();
      onDetected(barcode);
    }
  } catch {
    showError();
  }
}
```

**出错和关闭**：摄像头不会自己关闭，所以扫码成功、出错和离开页面时都调用 `stopCamera`：

```tsx
function showError() {
  if (isActive) {
    stopCamera();
    setHasError(true);
  }
}

function stopCamera() {
  isActive = false;
  window.clearInterval(timer);
  stream?.getTracks().forEach((track) => track.stop());
}
```

**显示画面**：用户拒绝授权或设备没有摄像头时，显示提示代替视频，手动输入和示例仍然可以使用：

```tsx
if (hasError) {
  return <p className="...">The camera is not available. ...</p>;
}

return <video className="..." muted playsInline ref={videoRef} />;
```

`playsInline` 让视频留在页面中，否则 iPhone 会全屏播放。

最后在扫码页使用它：

```tsx
<BarcodeScanner onDetected={openProduct} />
```

`useEffect` 依赖 `onDetected`。如果每次渲染都传入新函数，用户每输入一个数字，摄像头就会重启一次，所以 `openProduct` 使用 `useCallback` 保持不变。

### 7. 在真实手机上测试

手机通过局域网地址访问电脑，而浏览器只在 HTTPS 下允许网页使用摄像头。Vite 官方插件可以生成本地测试证书：

```bash
npm --prefix web install --save-dev @vitejs/plugin-basic-ssl
```

在 `web/vite.config.ts` 中，只有 `phone` 模式启用它，平时的开发和自动测试不受影响：

```ts
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), mode === "phone" && basicSsl()],
  // ...
}));
```

在 `web/package.json` 中加入启动命令，`--host` 允许同一 Wi-Fi 下的手机访问：

```json
"dev:phone": "vite --mode phone --host",
```

```bash
npm --prefix web run dev:phone
```

在手机上打开终端显示的 `Network` 地址，确认证书提示并允许使用摄像头。

在 iPhone 的 Safari 上，可以识别真实商品的条码，点击 **Scan next** 后可以继续扫下一件。

### 8. 编写测试

`ScanPage.test.tsx` 检查手动输入、补 0、错误提示和示例商品：

```tsx
it("adds the leading zero to a 12-digit barcode", async () => {
  const router = renderScanPage();

  submitBarcode("036000291452");

  await screen.findByRole("heading", { name: "Product location" });
  expect(router.state.location.pathname).toBe("/products/0036000291452");
});
```

自动测试环境没有摄像头，所以 `BarcodeScanner.test.tsx` 用固定的结果代替摄像头和识别函数：

```tsx
const getUserMedia = vi.fn();
const stopTrack = vi.fn();

vi.mock("@/lib/detect-barcode", () => ({
  detectBarcode: async () => "2000000000077",
}));
```

```tsx
it("reports the barcode and stops the camera", async () => {
  getUserMedia.mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  const onDetected = vi.fn();

  render(<BarcodeScanner onDetected={onDetected} />);

  await waitFor(() => {
    expect(onDetected).toHaveBeenCalledWith("2000000000077");
  });
  expect(stopTrack).toHaveBeenCalled();
});
```

另一个测试让 `getUserMedia` 失败，确认页面显示提示。真实的识别效果由手机测试确认。

### 9. 验证并合并

```bash
npm --prefix web run check
```

```text
lint        通过
单元测试     36 个通过
生产构建     通过
浏览器测试   4 个通过
```

结果页目前只显示条码，商品和位置由下一步加入。

提交后创建 Pull Request，`Quality` 检查通过后 squash merge 到 `main`，并删除分支：

```bash
git add .
git commit -m "feat: add barcode scanning"
git push -u origin feat/barcode-scan
```

### Step 04 完成状态

```text
✅ 浅色和深色主题的视觉风格已确定
✅ 可以手动输入条码，格式错误时有提示
✅ 可以打开示例商品
✅ 摄像头可以识别条码，离开页面时关闭
✅ 摄像头不可用时有提示，仍可手动输入
✅ 在 iPhone Safari 上扫码成功
✅ 本地检查通过
✅ Pull Request 的 Quality 检查通过
✅ 已 squash merge 到 main，分支已删除
```

---

## Step 04 补充 · 增加首页和底部导航

### 这一步做什么

扫码功能已经可用，但一打开应用就会请求摄像头权限。第一次来的人还不知道应用的用途，很容易拒绝；只想手动输入的人也不需要摄像头。

这一步增加首页，把扫码移到单独的页面，用户选择扫码后才打开摄像头。同时加入底部导航，让每个页面都能回到首页或开始扫码。

```text
/        首页：扫码卡片、手动输入、示例商品
/scan    扫码页：进入后打开摄像头
```

```text
web/src/pages/HomePage.tsx                 首页
web/src/pages/ScanPage.tsx                 扫码页
web/src/components/BarcodeScanner.tsx      启动提示和扫描框
web/src/components/layout/BottomNav.tsx    底部导航
```

### 1. 创建分支并重命名页面

原来的扫码页大部分内容属于首页，所以先重命名，再新建扫码页：

```bash
git switch -c feat/home-page
git mv web/src/pages/ScanPage.tsx web/src/pages/HomePage.tsx
git mv web/src/pages/ScanPage.test.tsx web/src/pages/HomePage.test.tsx
```

### 2. 完成首页

首页保留手动输入和示例商品，摄像头换成一张打开扫码页的卡片。它的作用是打开另一个页面，所以使用 `Link`：

```tsx
const barWidths = [4, 2, 7, 2, 4, 8, 2, 5, 2, 8, 4, 2, 6, 2, 8, 3, 6, 2, 4, 8];
```

```tsx
<Link className="grid gap-4 rounded-lg bg-primary ..." to="/scan">
  <span aria-hidden="true" className="flex h-16 justify-center gap-1">
    {barWidths.map((width, index) => (
      <span className="bg-current" key={index} style={{ width }} />
    ))}
  </span>
  <span className="flex items-center justify-center gap-2 font-medium">
    Scan barcode
    <ArrowRight aria-hidden="true" className="size-4" />
  </span>
</Link>
```

条码图案由一组宽度画出，只是装饰，所以用 `aria-hidden` 让屏幕阅读器跳过。

补 0 只在手动输入时需要，因此直接写在 `handleSubmit` 的最后：

```tsx
const fullBarcode = result.data.length === 12 ? "0" + result.data : result.data;

navigate(`/products/${fullBarcode}`);
```

### 3. 新建扫码页

用户进入这一页就是已经选择扫码，所以直接打开摄像头，不再另外询问：

```tsx
export function ScanPage() {
  const navigate = useNavigate();

  const openProduct = useCallback(
    (barcode: string) => {
      navigate(`/products/${barcode}`);
    },
    [navigate],
  );

  return (
    <div className="grid gap-4">
      <h1>Scan a barcode</h1>
      <BarcodeScanner onDetected={openProduct} />
      <Button asChild variant="outline">
        <Link to="/">Type the number instead</Link>
      </Button>
    </div>
  );
}
```

在 `web/src/app/router/routes.tsx` 中加入两个页面：

```tsx
{
  index: true,
  Component: HomePage,
},
{
  path: "scan",
  Component: ScanPage,
},
```

结果页的 **Scan next** 直接链接到 `/scan`。这样只有第一件商品多点一次，连续扫码的速度不变：

```text
第一件    首页 → Scan barcode → 扫码 → 结果页
之后每件  结果页 → Scan next → 扫码 → 结果页
```

### 4. 显示启动提示和扫描框

摄像头启动需要时间，这时只有一块黑色区域，用户分不清是在启动还是出错。`BarcodeScanner` 用 `isReady` 区分两种状态，视频开始播放后才设为 `true`：

```tsx
const [isReady, setIsReady] = useState(false);
```

```tsx
await videoRef.current.play();

if (isActive) {
  setIsReady(true);
  timer = window.setInterval(scanFrame, 300);
}
```

提示和扫描框用绝对定位叠在视频上。`<video>` 始终保留在页面上，因为启动时就需要通过 `videoRef` 使用它：

```tsx
const frameCorners = [
  "top-0 left-0 rounded-tl-lg border-t-4 border-l-4",
  "top-0 right-0 rounded-tr-lg border-t-4 border-r-4",
  "bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4",
  "right-0 bottom-0 rounded-br-lg border-r-4 border-b-4",
];
```

```tsx
<div className="relative aspect-4/3 overflow-hidden rounded-lg bg-black text-white">
  <video className="size-full object-cover" muted playsInline ref={videoRef} />

  {isReady ? (
    <div aria-hidden="true" className="absolute inset-x-10 inset-y-14">
      {frameCorners.map((corner) => (
        <span
          className={`absolute size-8 border-white ${corner}`}
          key={corner}
        />
      ))}
      <span className="absolute inset-x-4 top-1/2 h-0.5 animate-pulse bg-white motion-reduce:animate-none" />
    </div>
  ) : (
    <p className="absolute inset-0 grid place-content-center ...">
      <Camera aria-hidden="true" className="size-8" />
      Starting the camera…
    </p>
  )}
</div>
```

扫描框只帮助用户对准，实际识别的是整个画面。用户在系统中开启“减弱动态效果”时，`motion-reduce` 会停止细线的闪烁。

### 5. 加入底部导航

使用者常常单手拿着手机，所以把导航放在拇指容易点到的底部：

```tsx
const navItems = [
  { to: "/", label: "Home", Icon: House },
  { to: "/scan", label: "Scan", Icon: ScanBarcode },
];

export function BottomNav() {
  return (
    <nav aria-label="Main" className="sticky bottom-0 z-10 flex ...">
      {navItems.map(({ to, label, Icon }) => (
        <NavLink
          className="... aria-[current=page]:bg-secondary"
          key={to}
          to={to}
        >
          <Icon aria-hidden="true" className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
```

`NavLink` 会给当前页面的链接加上 `aria-current="page"`，样式直接根据它变化，不需要自己判断路径。

导航放在 `AppShell` 中，所有页面都会显示：

```tsx
<main className="flex flex-1 flex-col p-4">{children}</main>

<BottomNav />
```

### 6. 更新测试

- `HomePage.test.tsx`：沿用原来的输入测试，并检查扫码卡片会打开扫码页。
- `ScanPage.test.tsx`：用模拟的识别结果，检查扫码后打开对应的结果页。
- `BarcodeScanner.test.tsx`：摄像头启动时显示提示。
- `BottomNav.test.tsx`：从结果页回到首页，并标出当前页面。

摄像头启动后要过 300 毫秒才第一次识别，所以扫码页的测试把等待时间从默认的 1 秒延长到 3 秒，避免在较慢的机器上失败：

```tsx
await screen.findByRole(
  "heading",
  { name: "Product location" },
  { timeout: 3000 },
);
```

### 7. 验证并合并

```bash
npm --prefix web run check
```

```text
lint        通过
单元测试     41 个通过
生产构建     通过
浏览器测试   4 个通过
```

在 iPhone 的 Safari 上查看，首页、扫码页和底部导航显示正常。

提交后创建 Pull Request，`Quality` 检查通过后 squash merge 到 `main`，并删除分支：

```bash
git add .
git commit -m "feat: add home page and bottom navigation"
git push -u origin feat/home-page
```

### Step 04 补充完成状态

```text
✅ 首页说明用途，并提供三种入口
✅ 用户选择扫码后才请求摄像头权限
✅ 摄像头启动时有提示，打开后有扫描框
✅ 所有页面都有底部导航
✅ 在 iPhone Safari 上显示正常
✅ 本地检查通过
✅ Pull Request 的 Quality 检查通过
✅ 已 squash merge 到 main，分支已删除
```
