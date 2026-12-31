# beautiCode 开放 PR 交叉审计

核对时间 2026-12-31T16:44:47+00:00。上游基线 [5f0bea8cf](https://github.com/starsstreaming/beautiCode/tree/5f0bea8cfa08a37cd3251eb5294e07bb81d8515a)。25 条原 PR 中，18 条涉及功能或回归测试，4 条只同步开发依赖，3 条未改。没有向上游分支写入，也没有合并 PR。

## 结果

- 上游 25 条 PR 的 GitHub Actions 共通过 125/125 项。[fork 组合验证](https://github.com/cangen185-sudo/beautiCode/actions/runs/53000443714) 通过 5/5 项。按最后一次作业结果统计，包含复跑。首次失败链接保留在 [audit.json](audit.json)。
- 当前有 6 条已批准，9 条仍显示要求修改，15 条保持草稿。#206 仍等待 #196 上游合入，#201 复用 #180 的守护交接，#194 复用 #184 的配置选择。
- [组合源码 bbf8aaef4](https://github.com/cangen185-sudo/beautiCode/tree/bbf8aaef4530d5d9ae827c0f884025fdd65e478e) 从前次已处理过冲突的组合树继续验证。本次 22 份分支补丁与 1 份组合补丁都在独立 Git 索引中正向、反向回放，两端文件树与记录一致。
- 按每个 PR 的变更路径计，66 处与组合树逐字节一致，12 处存在其他分支的叠加改动。另逐行比对新增内容并核对组合回归。没有将不同分支的测试次数累加为独立覆盖数。

## 单条分支

先在每个原始提交上独立安装、构建和运行专项，再验证新用例的失败与修复。表内本地结果按通过 / 跳过列出，均为单条 PR 最后一次专项。#202、#208、#210 展示额外独立用例，其余测试明细见 JSON。

| PR | 操作 | 评审 | 提交 | Node 22 | Node 24 | CI | 审计结论 |
|---|---|---|---|---:|---:|---:|---|
| [#180](https://github.com/starsstreaming/beautiCode/pull/180) | 修复 | Ready，待复审 | [226471084](https://github.com/cangen185-sudo/beautiCode/commit/226471084a76028484f59d4dd16eea35812a0ede) | 75 / 0 | 75 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/53000451843) | CIM 响应虽能解析，但命令行为纯空白、数组或对象时，旧逻辑可能将有效锁当成失效锁。现在拒绝不完整的进程记录，保留现有守护。 停止流程结束后再次检查 guardian.lock，遇到活跃、归属不明或尚在写入的锁时保留接线。Linux 枚举忽略路径明确且与守护无关的解释器的数据参数乱码，仍对 Node、sh、自定义解释器和不可核实的路径采取保守处理。 Linux 健康检查直接传递 argv，保留路径中的双引号。 |
| [#181](https://github.com/starsstreaming/beautiCode/pull/181) | 修复 | Ready，待复审 | [5212f970a](https://github.com/cangen185-sudo/beautiCode/commit/5212f970a0aafdba561776b65e9039964bc9b167) | 66 / 1 | 66 / 1 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997938809) | Windows CloseMainWindow 返回 false 时，旧逻辑仍将停止请求记为成功。现在以 API 返回值为准。使用隔离 PowerShell 替身验证拒绝和接受两条路径。 |
| [#184](https://github.com/starsstreaming/beautiCode/pull/184) | 修复 | Ready，待复审 | [a9260cc78](https://github.com/cangen185-sudo/beautiCode/commit/a9260cc788277473f452409d4bd2b4ec720e485b) | 34 / 0 | 34 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998438109) | Web 卸载或迁移会漏掉 Desktop 仍使用的旧名称链接或依赖。另一个插件的 config 也会妨碍修复失效桥接路径。现按实际引用保留目录，并在桥接条目内判定自定义配置。 |
| [#185](https://github.com/starsstreaming/beautiCode/pull/185) | 修复 | Ready，待复审 | [69467529f](https://github.com/cangen185-sudo/beautiCode/commit/69467529fa982fa1bde28274de2412b79544f543) | 110 / 0 | 110 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997938887) | 重新关联后的诊断可能覆盖用户新选的壁纸，诊断抛错也会中断已提交的关联。现在重新核验活动代次和更新时间，诊断失败仍能完成应用。另同步无头页面发现回归。 |
| [#190](https://github.com/starsstreaming/beautiCode/pull/190) | 修复 | Ready，已批准 | [0485da60a](https://github.com/cangen185-sudo/beautiCode/commit/0485da60a687fcf81386dbf80d8e3c1a0963c9c7) | 2 / 0 | 2 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998396899) | 原逻辑跨两次 PowerShell 调用读取和删除启动项，期间的外部替换可能被删除。现通过同一个注册表句柄再次核对类型和内容，发现变化立即停止。回归只使用随机测试注册表项。 同步 #210 的测试依赖。 |
| [#191](https://github.com/starsstreaming/beautiCode/pull/191) | 依赖 | Ready，已批准 | [3d0f5180a](https://github.com/cangen185-sudo/beautiCode/commit/3d0f5180aabb3ff77d02017f8647def0e75eebb1) | 14 / 0 | 14 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998976716) | 锁归属逻辑通过原有时序用例。另模拟监控初始化抛错，确认会话只释放一次。当前分支单独审计命中旧 ws 依赖，仅同步 #210 的开发依赖与锁文件。 |
| [#192](https://github.com/starsstreaming/beautiCode/pull/192) | 修复 | 草稿，待复审 | [3c36914d1](https://github.com/cangen185-sudo/beautiCode/commit/3c36914d1703ee459742b508c0ab3f9b31f06ab4) | 38 / 0 | 38 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997939508) | 缺失入口、无效或冲突的版本信息和伪装成可执行文件的目录曾获得自动修复许可。现在要求可核实的常规文件及安装元数据，继续允许只读诊断。 |
| [#193](https://github.com/starsstreaming/beautiCode/pull/193) | 修复 | 草稿，待复审 | [90173c2ca](https://github.com/cangen185-sudo/beautiCode/commit/90173c2cab6aa4789a9e2c303424d5f0e5cc2aeb) | 53 / 0 | 53 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/53000451742) | 进程查询结构不完整时，保留守护锁和卸载标记。补充残缺响应的卸载用例，同时让正常退出夹具提供系统查询实际返回的路径字段。 停止流程结束后再次检查 guardian.lock，遇到活跃、归属不明或尚在写入的锁时保留接线。Linux 枚举忽略路径明确且与守护无关的解释器的数据参数乱码，仍对 Node、sh、自定义解释器和不可核实的路径采取保守处理。 |
| [#194](https://github.com/starsstreaming/beautiCode/pull/194) | 修复 | 草稿，待复审 | [612252a70](https://github.com/cangen185-sudo/beautiCode/commit/612252a70dc455d661e170166a675296982fe6ae) | 57 / 0 | 57 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998438198) | 同步 DSH 共享目录引用和同层配置判定，覆盖旧版链接、旧版依赖、其他插件持有独立配置时的重装。保留仅检查选定目标及锁内复查。 |
| [#195](https://github.com/starsstreaming/beautiCode/pull/195) | 修复 | 草稿 | [04677455c](https://github.com/cangen185-sudo/beautiCode/commit/04677455cf47b2904f406ab8335a288899c78d4f) | 34 / 0 | 34 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997938507) | 初始化期间关闭，旧逻辑可能在 stop 返回后重新获得锁。显示设置也可能在解锁后继续写入。现等待启动与显示操作结束，关闭后不再派发新的摸鱼模式或监控恢复。 |
| [#196](https://github.com/starsstreaming/beautiCode/pull/196) | 修复 | 草稿 | [123acd7a7](https://github.com/cangen185-sudo/beautiCode/commit/123acd7a7237f426cd979e7fcfeac35dda3ae277) | 31 / 0 | 31 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997939461) | 连接建立前断开、探测完成时连接已关闭都会阻塞重连或进入失效页面。现在有界等待连接、拒绝断开的会话，并让健康检查与 Doctor 识别覆盖旧注入页面的启动遮罩。 |
| [#197](https://github.com/starsstreaming/beautiCode/pull/197) | 修复 | 草稿 | [85c2080b5](https://github.com/cangen185-sudo/beautiCode/commit/85c2080b54a4cc426a7379caa889908bf4160129) | 56 / 0 | 56 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/53001308156) | 移除拆分后的样式、入口或面板文件时仍可能报告就绪。通过打包清单限定各宿主的编译模块，在真实暂存包中逐个移除三项，验证仅三个共享桌面宿主受影响。 另同步 #212 的三个隔离浏览器测试文件，保留原断言。 |
| [#199](https://github.com/starsstreaming/beautiCode/pull/199) | 修复 | Ready，已批准 | [f29eeaee0](https://github.com/cangen185-sudo/beautiCode/commit/f29eeaee05404735de8298455e3162b92281c67c) | 22 / 0 | 22 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998395886) | 主进程的可执行路径短暂缺失时不再缓存这次不完整的查询。隔离执行 Windows 监控脚本，验证后续路径可读时只发送一次有效记录。 同步 #210 的测试依赖。 |
| [#200](https://github.com/starsstreaming/beautiCode/pull/200) | 依赖 | Ready，已批准 | [c0d612107](https://github.com/cangen185-sudo/beautiCode/commit/c0d612107d527a0b1acf3ad072913a311dfa3871) | 14 / 0 | 14 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998977999) | 辅助进程重试期间停机不会再拉起进程。独立审计命中旧 ws 依赖，仅同步 #210 的开发依赖和锁文件，未改变守护运行逻辑。 |
| [#201](https://github.com/starsstreaming/beautiCode/pull/201) | 修复 | 草稿 | [68cdbe9e9](https://github.com/cangen185-sudo/beautiCode/commit/68cdbe9e94e24a0b47a03672ede431a1e5fb53b4) | 82 / 0 | 82 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/53000454700) | 单独重装时也核对进程响应结构。拒绝将空白或非字符串命令行视作旧进程已退出，保留安装入口原有的正常重装和错版拒绝验证。 停止流程结束后再次检查 guardian.lock，遇到活跃、归属不明或尚在写入的锁时保留接线。Linux 枚举忽略路径明确且与守护无关的解释器的数据参数乱码，仍对 Node、sh、自定义解释器和不可核实的路径采取保守处理。 Linux 健康检查直接传递 argv，保留路径中的双引号。 |
| [#202](https://github.com/starsstreaming/beautiCode/pull/202) | 未改 | 草稿，待复审 | [205064617](https://github.com/cangen185-sudo/beautiCode/commit/205064617c24b53501a0315f107bb870ff2ae656) | 1 / 0 | 1 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52967176264) | 复验商店版短间隔重开和循环保护。另让预检跨过 10 秒边界，过期实例没有占用下一次修复机会。未改源码。 |
| [#203](https://github.com/starsstreaming/beautiCode/pull/203) | 依赖 | Ready，已批准 | [8009bd03a](https://github.com/cangen185-sudo/beautiCode/commit/8009bd03a5df487984a67bd4281f1336c647f6c2) | 14 / 0 | 14 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998980042) | 真实临时锁六路并发只有一方获得租约，释放后可重新获得。独立审计命中旧 ws 依赖，仅同步 #210 的开发依赖和锁文件。 |
| [#204](https://github.com/starsstreaming/beautiCode/pull/204) | 修复 | 草稿，待复审 | [86683f547](https://github.com/cangen185-sudo/beautiCode/commit/86683f5473812aee21531ad8ec390651e6d04b54) | 5 / 0 | 5 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997938010) | 含撇号的 YAML 地址加行尾注释后曾被误判为未安装，嵌套 config.name 也可能被误认为入口。现在只检查桥接条目的同层字段并正确还原带注释的引号标量。 |
| [#205](https://github.com/starsstreaming/beautiCode/pull/205) | 依赖 | Ready，已批准 | [be4586ad7](https://github.com/cangen185-sudo/beautiCode/commit/be4586ad7bd381288d8479e21fe6d9e1ac355f00) | 11 / 0 | 11 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998979664) | 三份独立暂存目录并发构建没有改写共享编译输出。独立审计命中旧 ws 依赖，仅同步 #210 的开发依赖和锁文件。 |
| [#206](https://github.com/starsstreaming/beautiCode/pull/206) | 修复 | 草稿 | [fe2805fb2](https://github.com/cangen185-sudo/beautiCode/commit/fe2805fb215e66376abf8b857fb819a946f5ef9a) | 5 / 0 | 5 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998394917) | 快捷方式现在等待 #196 报告的 host-starting 状态结束。即使旧背景和侧栏都可见，启动遮罩仍在时也不报告 connected。按原评审意见等待 #196 合入后再正式评审。 同步 #210 的测试依赖。 |
| [#207](https://github.com/starsstreaming/beautiCode/pull/207) | 修复 | 草稿 | [1a3258354](https://github.com/cangen185-sudo/beautiCode/commit/1a3258354f6e036146923b75e27d26c00ed019d1) | 31 / 0 | 31 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998437331) | 共用桌面渲染模块缺失时不再报告就绪。实际暂存包逐一移除样式、入口、面板模块，核对 Cursor、豆包和豆包工作的状态及其他宿主隔离。 |
| [#208](https://github.com/starsstreaming/beautiCode/pull/208) | 未改 | 草稿 | [18fdc01a8](https://github.com/cangen185-sudo/beautiCode/commit/18fdc01a8b55b393a71b187c5d3233547ff5e6d5) | 1 / 0 | 1 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52967180410) | 重新验证桌面和 Linux 帮助、暂存包入口，另在空白用户目录验证帮助命令未写入配置。未改源码。 |
| [#209](https://github.com/starsstreaming/beautiCode/pull/209) | 修复 | 草稿 | [ddb3cb1aa](https://github.com/cangen185-sudo/beautiCode/commit/ddb3cb1aa32a77301eaf0cce8e457c41e38303f2) | 41 / 0 | 41 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52998437818) | 路径为目录时不再满足运行文件要求。按受限的宿主目录匹配打包清单中的编译模块，覆盖静态列表遗漏的依赖，验证无关宿主和清单中的越界路径不受影响。 |
| [#210](https://github.com/starsstreaming/beautiCode/pull/210) | 未改 | 草稿 | [67a4a9fe6](https://github.com/cangen185-sudo/beautiCode/commit/67a4a9fe67921959f41c6132753d27fbf84a8302) | 1 / 0 | 1 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52966967293) | 独立验证 npm audit 门槛和 mock CDP 用例。已安装版本与锁文件一致，ws 保持为测试依赖。未改源码。 |
| [#212](https://github.com/starsstreaming/beautiCode/pull/212) | 修复 | 草稿 | [b95b5e5c7](https://github.com/cangen185-sudo/beautiCode/commit/b95b5e5c73b06aff517df5b9b6777e5e866312be) | 14 / 0 | 14 / 0 | [5/5](https://github.com/starsstreaming/beautiCode/actions/runs/52997939718) | 一个畸形页面记录曾让同一快照中后续有效页面无法被发现。现在逐行跳过无效目标和空页面 ID，保留当前浏览器端口及本机地址限制。 |

## 组合与独立复验

| 本地检查 | 通过 | 跳过 | 失败 |
|---|---:|---:|---:|
| 守护补测前 Node 22 全测 | 1233 | 100 | 0 |
| 守护补测前 Node 24 全测 | 1233 | 100 | 0 |
| 最终版 Node 22 全测 | 1236 | 100 | 0 |
| 最终版 Node 24 全测 | 1236 | 100 | 0 |
| 守护补测前严格 Edge | 154 | 0 | 0 |
| 最终守护专项 Node 22 | 90 | 0 | 0 |
| 最终守护专项 Node 24 | 90 | 0 | 0 |
| 最终版严格 Edge | 154 | 0 | 0 |

额外组合测试在两版 Node 上各通过 4 项，覆盖 WorkBuddy 启动遮罩到快捷启动与 Doctor、DSH 启动停止与锁回收、带撇号路径的双配置切换、9 个真实暂存模块逐个移除。另有 7 项独立检查，覆盖监控构造失败、待重启时停机、商店版预检过期、多路抢锁、并行暂存、帮助命令无副作用及 ws 开发依赖。

复审期间新增的 3 个守护用例均先在修改前复现。分别针对无关 Linux 解释器的不可读数据、真实参数边界以及进程扫描与锁状态不一致。最新版本再次运行了两版 Node 的守护专项和全测。组合源码用于复查共同效果，未把独立 PR 互相合入。

## 组合冲突与边界

对 25 个分支的全部 300 对执行 Git 文本合并检查，修复前后均有 22 对冲突。没有新增冲突组合。此检查不执行合并，也不等同于对每一对运行全量测试。复核过的组合树可作为后续人工处理的参考。

| 关联 PR | 冲突文件 |
|---|---|
| #180 和 #207 | `packages/beauticode-desktop/src/index.mjs` |
| #180 和 #208 | `packages/beauticode-desktop/src/index.mjs` |
| #180 和 #209 | `packages/beauticode-desktop/src/index.mjs` |
| #185 和 #196 | `packages/core/test/gallery-transaction.test.js`, `scripts/wb-cdp-runner.mjs` |
| #185 和 #197 | `packages/adapter-desktop-cdp/src/runtime.ts` |
| #185 和 #207 | `packages/adapter-desktop-cdp/src/runtime.ts` |
| #192 和 #207 | `packages/beauticode-desktop/src/index.mjs` |
| #192 和 #208 | `packages/beauticode-desktop/src/index.mjs` |
| #192 和 #209 | `packages/beauticode-desktop/src/index.mjs` |
| #193 和 #207 | `packages/beauticode-desktop/src/index.mjs` |
| #193 和 #208 | `packages/beauticode-desktop/src/index.mjs` |
| #193 和 #209 | `packages/beauticode-desktop/src/index.mjs` |
| #194 和 #204 | `packages/beauticode-desktop/src/dsh-installation.mjs` |
| #196 和 #207 | `packages/beauticode-desktop/src/index.mjs` |
| #196 和 #208 | `packages/beauticode-desktop/src/index.mjs` |
| #196 和 #209 | `packages/beauticode-desktop/src/index.mjs` |
| #201 和 #207 | `packages/beauticode-desktop/src/index.mjs` |
| #201 和 #208 | `packages/beauticode-desktop/src/index.mjs` |
| #201 和 #209 | `packages/beauticode-desktop/src/index.mjs` |
| #202 和 #207 | `packages/beauticode-desktop/src/index.mjs` |
| #202 和 #208 | `packages/beauticode-desktop/src/index.mjs` |
| #202 和 #209 | `packages/beauticode-desktop/src/index.mjs` |

## 失败记录与未覆盖项

- 原有测试没有覆盖全部边界。新测试先在原提交上复现。第一轮组合全测发现卸载夹具未提供系统应返回的路径字段，已拆开正常退出与残缺记录验证。
- #197 的旧无头页面测试先后遇到页面发现超时与 Page.getFrameTree 不可用，相同提交在不同作业的结果不一致。改用已在 #212 验证的隔离夹具，布局断言和 25 秒上限均未改变。
- Node 22 的隔离工具链首次缺失 npm 入口环境变量，后续显式指定并复测。并行时还遇到 Cursor 子进程探测和视频首帧超时，保留原失败，改为分阶段复跑。未放宽超时或跳过断言。
- 单独分支存在历史 ws 8.23.1 锁文件的，已与 #210 的测试依赖版本对齐。#211 记录的无头页面发现问题可能在仍采用旧测试夹具的独立分支出现，复跑的成功不能证明所有环境都不会再出现。
- Windows 测试使用临时目录、随机隔离注册表项、进程替身和无头浏览器。Linux 参数测试也使用隔离数据。未替换真实宿主、重启客户端、交付或发布 npm 包。DSH 多目录写入不承诺文件系统层面的原子回滚，外部非协作写入者仍可能在检查与文件操作间改变目标。
