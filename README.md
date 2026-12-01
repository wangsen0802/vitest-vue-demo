# vitest-vue-demo

Vite + Vue 3 + TypeScript + Vitest 的测试 demo，覆盖四类用例：

| 类型 | 文件 | 演示内容 |
|------|------|---------|
| 纯函数单测 | `src/utils/sum.test.ts` | `describe` / `test` / `expect`，正常值 + 边界值 |
| 定时器 | `src/utils/debounce.test.ts` | `vi.useFakeTimers` + `vi.advanceTimersByTime`，不真等 |
| 组件：渲染 / 插槽 / 事件 | `src/components/Header.test.ts`、`Counter.test.ts` | `render` + `screen` 查询、props、`emit`、`fireEvent`、`vi.fn()` |
| 组件：mock 接口 | `src/components/UserList.test.ts` | `vi.stubGlobal` 替换 `fetch`，加载态 / 成功 / 空数据 / 失败，`findBy*` 等待异步 |
| 集成测试 | `src/App.test.ts` | 渲染 `App.vue`，Header / Counter / UserList 三个真实组件一起跑；只 mock 外部的 `fetch`，不 stub 子组件 |

完整笔记见 [`docs/前端测试方案与实践.md`](docs/前端测试方案与实践.md)，文首有章节 → 代码文件的对照表。

## 环境要求

- **Node ≥ 22.12**（Vitest 5 的硬性要求；jsdom 31 还要求 ≥ 22.22）。Node 20 会在启动 worker 时报 `undici ... reading 'bind'`
- 项目根目录有 `.node-version`（内容 `22`），用 fnm 的话进目录执行 `fnm use` 即可切换

## 使用

```bash
pnpm install
pnpm dev             # 启动页面，看 App.vue 里三个组件的实际效果（/api/users 由 vite.config.ts 里的 mock 插件返回）
pnpm test            # 跑一次就退出（CI / 钩子里也用它），19 个用例
pnpm test:watch      # watch 模式，改代码自动重跑受影响的用例
pnpm test:coverage   # 跑一次并统计覆盖率，报告在 coverage/index.html
pnpm build           # vue-tsc 类型检查 + 构建
```

## 目录结构

```
├── vite.config.ts           # 开发 / 构建；含 dev 专用的 mock 接口 /api/users
├── vitest.config.ts         # 测试专用配置（注意它会覆盖 vite.config.ts）
├── test-setup.ts            # 每个测试文件运行前执行：引入 jest-dom、每个用例后 cleanup
├── tsconfig.json
└── src/
    ├── App.vue          / App.test.ts
    ├── utils/
    │   ├── sum.ts           / sum.test.ts
    │   └── debounce.ts      / debounce.test.ts
    └── components/
        ├── Header.vue       / Header.test.ts
        ├── Counter.vue      / Counter.test.ts
        └── UserList.vue     / UserList.test.ts
```

测试文件和源码就近放置（`sum.test.ts` 与 `sum.ts` 并列）。

## 配置要点

**`vitest.config.ts`**

```ts
plugins: [vue()]          // 必须加。Vitest 默认读 vite.config.ts，一旦单独建了 vitest.config.ts 就会覆盖它，
                          // 不重新加 vue 插件，.vue 文件就编译不了
globals: true             // describe / test / expect 全局可用（用例里仍然显式 import，更清晰）
environment: 'jsdom'      // DOM 宿主环境；没有它会报 document is not defined
setupFiles: ['./test-setup.ts']
```

**`test-setup.ts`**

```ts
import '@testing-library/jest-dom/vitest'   // /vitest 入口自带类型，tsconfig 不需要再额外加 types
afterEach(cleanup)                           // 自动卸载组件，避免 DOM 残留
```

## 覆盖率（`--coverage`）

`--coverage` 统计的是**测试运行期间，源码里哪些语句 / 分支 / 函数 / 行真正被执行过**，用来量化「测试写得到底怎么样」，并指出没被测到的地方。

| 指标 | 含义 |
|------|------|
| Stmts | 执行到的语句占比 |
| Branch | 分支占比：`if/else`、`?:`、`&&`、`\|\|`、默认参数、可选链……每条路径各算一个分支 |
| Funcs | 被调用过的函数占比 |
| Lines | 执行到的行占比 |

- 终端打印表格，同时在 `coverage/index.html` 生成可视化报告，逐行标出未执行的代码
- 本 demo 的结果：语句 96.55%、分支 86.66%——`UserList.vue` 第 16–19 行 `e instanceof Error ? e.message : '加载失败'` 里 `'加载失败'` 这个分支没有用例覆盖，这就是「覆盖率报告驱动补测」的例子
- 统计方式由 `coverage.provider` 决定：`v8`（本 demo，直接读 V8 引擎的覆盖数据，快）或 `istanbul`（往源码插桩计数，更精确但慢）
- 可以配 `coverage.thresholds` 设阈值（如 Lines ≥ 80%），不达标直接失败，用作 CI 卡口
- **覆盖率不是目的**：100% 覆盖不等于没有 bug（断言可以写得很弱），UI 胶水代码也不值得追 100%。它是找「没测到的逻辑」的工具，不是 KPI

## 写用例时的几个习惯

- **按角色 / 文本查元素**：`screen.getByRole('button', { name: '+1' })`、`screen.getByText('Alice')`，贴近用户感知，不依赖 class 名
- **同步用 `getBy*`，异步用 `findBy*`**：`findBy*` 底层是 `waitFor`，等接口返回、下一帧渲染完成再查
- **`data-*` 属性用 `toHaveAttribute`**，不是 `toHaveProperty`——后者检查的是 JS 对象属性，对 HTML 属性永远是 `undefined`（demo 第一版就是在这里挂的）
- **定时器用假定时器**：`vi.useFakeTimers()` + `vi.advanceTimersByTime(300)`，用完 `vi.useRealTimers()`
- **mock 全局 API 用 `vi.stubGlobal`**，`afterEach` 里 `vi.unstubAllGlobals()` 还原

## 踩坑记录

| 现象 | 原因 | 处理 |
|------|------|------|
| worker 启动失败，`undici ... decompress.js Cannot read properties of undefined (reading 'bind')` | Node 20 缺少 undici 8 依赖的 zlib 接口；Vitest 5 本身也不支持 Node 20 | 用 Node 22+ |
| `vue-tsc` 报 `ERR_PACKAGE_PATH_NOT_EXPORTED` | vue-tsc 3.3 尚未适配 TypeScript 7（原生版本） | `typescript` 固定 `^5.9` |
| `toHaveProperty('data-name', 'he1')` 失败 | `toHaveProperty` 检查 JS 属性 | 改用 `toHaveAttribute` |
| 页面上 UserList 显示 `Unexpected token '<', "<!doctype "... is not valid JSON` | `fetch('/api/users')` 打到的是 dev server 自己，它没有这个接口，做了 SPA 回退：返回 `index.html` 且状态码是 200，`res.ok` 拦不住，组件对 HTML 调了 `.json()` | `vite.config.ts` 加 `configureServer` mock 插件拦截 `/api/users`；只影响 `pnpm dev`，测试用的是 `vitest.config.ts` 且自己 stub 了 fetch |
