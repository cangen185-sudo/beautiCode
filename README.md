# beautiCode 维护者复审与组合验证

核对时间 2026-12-31T13:05:10.906556+00:00。上游基线 `5f0bea8cf`。这是贡献者的隔离验证记录，不代表上游已合并或发布。

本轮核对 23 条原 PR，另有两条测试相关草稿。每条分支的提交、维护者评审链接、专项命令和 GitHub 作业见 [checks.json](checks.json)。Ready 表示已开放评审，是否获批请查对应 PR。历史测试数据和本轮结果分开记录。

| PR | 评审状态 | 提交 | 本地通过 / 跳过 | 上游 CI | 本轮处理 |
|---|---|---|---:|---|---|
| [#180](https://github.com/starsstreaming/beautiCode/pull/180) | Ready | a1331a0dc | 44 / 0 | 5/5 | CIM 空白、截断和无效 JSON 均中止交接，显式 null 才表示查无此进程。自定义 Node 文件名支持中文、空格和引号。 |
| [#181](https://github.com/starsstreaming/beautiCode/pull/181) | Ready | edde37620 | 65 / 1 | 4/5 有失败 | 停止请求失败就中止本轮，先前代次的成功不授权关闭新窗口。补测立即和延时换代，并拆分进程替换测试。 |
| [#184](https://github.com/starsstreaming/beautiCode/pull/184) | Ready | 3c1e3dd88 | 31 / 0 | 5/5 | 默认只管理 Web。新增 --profile desktop 和 --profile all，按选择预检、安装、重装及卸载，保留自定义配置和仍在使用的插件目录。 |
| [#185](https://github.com/starsstreaming/beautiCode/pull/185) | Ready | 6f24f5346 | 27 / 0 | 5/5 | Codex 和 DSH 重新关联当前主题后等待实际应用结果，失败后可从主题库重试。非当前主题不切换画面。 |
| [#190](https://github.com/starsstreaming/beautiCode/pull/190) | Ready | 0b796e1dc | 2 / 0 | 5/5 | 按维护者建议独立转为 Ready。临时注册表测试项覆盖安装、重装和移除，未改真实 Run 值。 |
| [#191](https://github.com/starsstreaming/beautiCode/pull/191) | Ready | c7bb5da4e | 4 / 0 | 5/5 | 按维护者建议独立转为 Ready。复测获取锁、启动中退出和释放顺序。 |
| [#192](https://github.com/starsstreaming/beautiCode/pull/192) | 草稿 | be899e0b3 | 25 / 0 | 5/5 | 并存 Cursor 时允许监控受支持的安装，按实际进程路径判断是否可修复。WorkBuddy 端口读取迁出启动模块。 |
| [#193](https://github.com/starsstreaming/beautiCode/pull/193) | 草稿 | fcb7cba28 | 29 / 0 | 5/5 | 创建硬链接后立即记下文件身份，清理临时文件失败仍可回滚，外部替换受保护。同步 #180 的不确定查询处理。 |
| [#194](https://github.com/starsstreaming/beautiCode/pull/194) | 草稿 | 803ec5098 | 46 / 0 | 5/5 | 复用 #184 的目标列表，在锁内外均只校验选中配置。多目标预检失败时不写补丁、依赖和链接。 |
| [#195](https://github.com/starsstreaming/beautiCode/pull/195) | 草稿 | fa1c30806 | 30 / 0 | 5/5 | 将并行读取与恢复判断、媒体恢复、保存回调和显示控制拆开。会话保留锁与关闭顺序，原有三个时序回归保留。 |
| [#196](https://github.com/starsstreaming/beautiCode/pull/196) | 草稿 | a05da82bd | 24 / 0 | 5/5 | 连接模块负责工作区探测及异常关闭，拆出图库、画面恢复和切换回执。覆盖超时、探测抛错和挂载失败，并核对打包清单。 |
| [#197](https://github.com/starsstreaming/beautiCode/pull/197) | 草稿 | 935a3fb26 | 14 / 0 | 5/5 | 独立拆出样式与已安装状态检查、入口挂载和面板交互。与 #207 共用同一拆分提交，保留问候语遮罩回归。 |
| [#199](https://github.com/starsstreaming/beautiCode/pull/199) | Ready | a08ffe361 | 21 / 0 | 5/5 | 按维护者建议独立转为 Ready。复测 PID 复用及辅助进程信息延迟可见。 |
| [#200](https://github.com/starsstreaming/beautiCode/pull/200) | Ready | 0f134295d | 4 / 0 | 5/5 | 按维护者建议独立转为 Ready。复测创建子进程失败、日志异常和重复退出。 |
| [#201](https://github.com/starsstreaming/beautiCode/pull/201) | 草稿 | 83b9623be | 56 / 0 | 5/5 | 同步 #180，使用 Windows 安装入口连续重装。覆盖旧实例身份不明、新版明确拒绝、旧路径误报和正常换代。 |
| [#202](https://github.com/starsstreaming/beautiCode/pull/202) | 草稿 | 205064617 | 25 / 0 | 5/5 | 商店版冷却按本次启动回执释放，保留未确认时的循环保护。跳过返回 deferred，可在有效窗口内重试。 |
| [#203](https://github.com/starsstreaming/beautiCode/pull/203) | Ready | f68203c18 | 4 / 0 | 5/5 | 按维护者建议独立转为 Ready。复测 DSH 异常退出后的锁恢复和无法核实的持锁记录。 |
| [#204](https://github.com/starsstreaming/beautiCode/pull/204) | 草稿 | 3edfcf2c5 | 1 / 0 | 5/5 | 读取 YAML 单引号标量时还原成对单引号，复测含撇号路径的安装、重装和移除状态。 |
| [#205](https://github.com/starsstreaming/beautiCode/pull/205) | Ready | bec1413ff | 1 / 0 | 5/5 | 按维护者建议独立转为 Ready。检查打包前置构建和 Web、Desktop 两种入口的一致性。 |
| [#206](https://github.com/starsstreaming/beautiCode/pull/206) | 草稿 | e6acfed32 | 4 / 0 | 5/5 | 依赖 #196 的启动错误识别，按维护者意见保持草稿。等 #196 合入后再同步 main，已复测组合及错误页覆盖注入页面的场景。 |
| [#207](https://github.com/starsstreaming/beautiCode/pull/207) | 草稿 | d4e9edfc1 | 3 / 0 | 4/5 运行中 | 复用 #197 的入口拆分和 #209 的清单拆分，定位与健康检查共用判断。缺少“更多”时使用唯一可用的原生按钮。 |
| [#208](https://github.com/starsstreaming/beautiCode/pull/208) | 草稿 | 18fdc01a8 | 3 / 0 | 5/5 | 复用 #209 的清单拆分，帮助和首次安装说明迁至独立模块，隔离暂存目录中运行 CLI 验证。 |
| [#209](https://github.com/starsstreaming/beautiCode/pull/209) | 草稿 | a2116363c | 15 / 0 | 5/5 | 运行清单迁入 host-runtime.mjs，保留公共导出。在暂存目录逐个移走 11 个文件，校验仅受影响宿主报告缺失。 |
| [#210](https://github.com/starsstreaming/beautiCode/pull/210) | 草稿 | 67a4a9fe6 | 48 / 0 | 4/5 有失败 | 仅升级 Codex 模拟 CDP 的开发依赖 ws 到 8.23.4。重新安装后 npm audit 从 1 high 降至 0。 |
| [#212](https://github.com/starsstreaming/beautiCode/pull/212) | 草稿 | 136426626 | 13 / 0 | 4/5 运行中 | 针对 #211 让浏览器分配端口，仅连接本次临时配置目录报告的本机页面。保留 25 秒预算和布局断言。 |

## 本地组合

- Windows 运行 npm run typecheck、npm run build。Node 24.16.0 全测通过 1197，跳过 100，失败 0。严格 Edge 浏览器测试通过 154，跳过 0。两套测试有重叠。完整回归对应 `e726c610`，与纳入 #194、#196 最后两笔测试改动后的 `9bcd1bba` 内容树一致。浏览器套件运行后只调整了非浏览器用例。
- [组合源码](https://github.com/cangen185-sudo/beautiCode/tree/f310a477b8a31ad5b30b939e5d5ae91de1296fa0) 在此基础上加入 #212 的测试夹具。额外验证发现页面、提前退出和实际侧栏布局，13 项全过。该分支只用于对照，包含跨分支冲突的本地处理，不能据此判断所有 PR 能无冲突地顺序合入。
- 组合时统一处理 DSH YAML、各宿主运行清单、控制中心和共享渲染代码、WorkBuddy 图库及其持久化状态。特别注意 #185 的控制中心和 #196 拆分后的图库须共用已校验的状态读取实现。#206 等待 #196 上游合入。#201 包含 #180 的交接，#194 包含 #184 的目标选择。
- 本轮使用临时目录、模拟进程与浏览器夹具。未更换日常安装、未启动真实宿主验收、未制作交付用 npm 包。既有打包测试会临时暂存运行目录。

## 失败与复验

- 上游 main 和首批 8 个分支命中同一 ws 开发依赖审计问题。[原始作业](https://github.com/starsstreaming/beautiCode/actions/runs/52965761153/job/163989324721) 和 #210 保存了复现与修复。更新后重新安装并核验依赖，保留原审计门槛。
- #180 空响应、#181 代次停止失败、#184 未选中配置、#185 重新关联、#192 混装、#193 清理异常、#194 无关预检、#202 假成功、#204 路径状态均在修复前触发回归。首次探针中的锁目录与媒体根目录设置错误已纠正。#181 首次改动改变超预算返回值，已恢复原语义。
- 首轮组合的旧状态读取路径与图库测试失败，随后适配拆分后的模块。#194 原有双配置测试改为显式选择 all。#196 修正 Windows 换行与旧文件路径。原失败记录保存在本地。
- [#211](https://github.com/starsstreaming/beautiCode/issues/211) 记录多个 Ubuntu 作业在布局测试开始前未找到页面。#207 另一次 Windows 视频首帧超时，本地同用例文件连续三轮均通过。#208 曾遇到并行写入产物的 EBUSY，#205 覆盖该路径。表格按最近一次读取记录，未将复跑计为首次通过。

## 历史验收对照

上一轮组合 d364d7b6 的本地报告记录 Windows Node 22、24 各通过 1159 项，另有 154 项严格浏览器测试。旧记录只用于回归对照。真实客户端资料、回滚文件、截图、原始日志和本机配置均保留在本地。
