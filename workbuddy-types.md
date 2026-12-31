# WorkBuddy 脚本类型检查复验

核对时间 2026-12-31T14:04:24.267164+00:00。这是 12 月 31 日复审记录的补充，针对当时额外检查报告的 6 处错误。

## 归因

没有一处仅在组合后出现。单独检出上游 main 和两条 PR，再用相同版本的编译器检查同一入口。

| 报错来源 | 数量 | 原因与处理 |
|---|---:|---|
| 上游 main 已有 | 2 | WebSocket 的 Event 不保证带 message，HTTP 服务端的 Error 不保证带 code。读取前检查字段，缺少字符串时提供稳定提示，只有 EADDRINUSE 才换端口。 |
| #185 新增 | 1 | 控制中心把媒体类型声明为任意字符串。与皮肤目录共用只接受 image、video 的查询类型。 |
| #185 新增 | 3 | JS 解构默认值没有声明 signal。给安装参数声明可选 AbortSignal，覆盖声明、控制中心调用及旧图库调用。 |
| 组合版原先未报出 | 1 | 上游 main 和 #185 还会报告扩展名检查类型过窄。#196 拆分时注入的 core 缺少类型，检查失效。补上实际模块类型后再次复现，再用既有视频判断和图片白名单修复。 |

因此 main 有 3 处，#185 有 7 处，#196 有 2 处，组合版有 6 处。main 仅作对照。两个 PR 仍可独立检查，保留分支各自的源码布局。

## Windows 本地回归及远端检查

| 分支 | 新提交 | checkJs 报错 | Node 24 通过 / 跳过 | Node 22 通过 / 跳过 | CI |
|---|---|---:|---:|---:|---:|
| #185 | `e5c06020d` | 7 → 0 | 148 / 6 | 148 / 6 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52977190502) |
| #196 | `147a842ab` | 2 → 0 | 142 / 6 | 142 / 6 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52977190945) |
| 组合版 | `62339eefe` | 6 → 0 | 165 / 6 | 165 / 6 | [5/5](https://github.com/cangen185-sudo/beautiCode/actions/runs/52977184292) |

Node 24.16.0、Node 22.24.0 均无测试失败。每组 6 个跳过项对应 POSIX 权限和 macOS 卸载场景。测试范围存在重叠。上表前两行的 CI 为上游 PR 作业，组合版为 fork 分支的作业。

工作区 typecheck 和 build 均通过。使用 TypeScript 5.9.3，现有 WorkBuddy typecheck 新增脚本检查，沿入口检查实际导入的模块。对消息字段、端口错误、扩展名、目录筛选和两个取消信号调用点进行内存故障注入，三个检出目录合计 15 次均被编译器拦截。运行时覆盖无消息事件、端口冲突及其他错误、扩展名大小写、无效筛选、取消和断连。

首次尝试切换 Node 22 时 Windows 仍解析到了 Node 24。该轮未计入 Node 22 结果，已使用 Node 22 可执行文件绝对路径复跑并记录实际版本。

## 首次失败与复查

[#185 首轮 Ubuntu Node 22 作业](https://github.com/starsstreaming/beautiCode/actions/runs/52977190502/job/164027253615) 通过类型检查和构建，在 npm test 阶段有两个控制中心用例等待浏览器页面超时。相同提交在 fork 的 Ubuntu Node 22 作业通过。本机 Windows Node 22 对这两个用例连续复测三轮，6 次均通过。表中展示最终作业状态，保留首次失败链接。

本地回归使用模拟 WebSocket、临时文件和模拟图库请求，验证脚本边界及打包，不代表真实宿主重新接入。

## 复跑

```sh
npm ci --ignore-scripts
npm run typecheck
npm run build
npm test -w @beauticode/adapter-workbuddy
```

从仓库根目录构建后，可用原检查命令核对单个入口。

```sh
node node_modules/typescript/bin/tsc --noEmit --allowJs --checkJs --skipLibCheck --module nodenext --target es2023 scripts/wb-cdp-runner.mjs
```

本轮未合并 PR，未发布 npm 包，未更换真实客户端安装。完整检查链接和各分支的原始编译器诊断见 [workbuddy-checks.json](workbuddy-checks.json)。
