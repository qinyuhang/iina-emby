# IINA-EMBY 后续开发规格

状态：草案

## 目标与现状

用户可以在 IINA 的独立窗口登录 Emby、浏览媒体库并发起播放。下一阶段要让这条链路可以在本地复现，使观看进度能跨播放会话恢复，并允许用户在自然播完后通过 mpv 将本次播放链接对应的媒体保存为本地缓存。

现有播放消息只传递 URL，直播放链接的 `PlaySessionId` 为空。进度回传草稿缺少有效的条目 ID，将播放秒数直接传给 `PositionTicks`，并依赖窗口当前浏览的服务器。仓库已有 `playground/localemby.sh` 和根目录 `AGENTS.md`。构建及 IINA 实播仍需建立验证基线。

## 里程碑

| 里程碑 | 交付 | 前置依赖 |
| --- | --- | --- |
| [M1 本地验证环境](milestones/m1-local-environment.md) | pnpm 共享存储、Docker Emby、构建和 IINA 实播基线 | 无 |
| [M2 播放会话与续播](milestones/m2-playback-resume.md) | 会话归属、进度上报和续播 | M1 |
| [M3 mpv 缓存可行性](milestones/m3-mpv-feasibility.md) | 验证 IINA 环境中的调用和落盘 | M1 |
| [M4 播完后缓存](milestones/m4-post-playback-cache.md) | 缓存开关、任务管理和清理 | M2、M3 |
| [M5 浏览与发布](milestones/m5-browsing-release.md) | 登录、媒体浏览、CI 与发布包 | M1；发布回归依赖 M2、M4 |

## 验收记录

所有指标目前待验证。每项执行后记录指标编号、通过或失败、测试环境和证据位置。运行验证记录 macOS、IINA、Emby、相关 mpv 版本、测试媒体和构建提交。服务请求使用脱敏日志。里程碑下所有指标通过后才标记完成。

## 实施顺序

先建立本地验证环境，再完成播放生命周期和续播。缓存的 mpv 可行性验证可以在本地环境可用后开始，正式接入依赖可靠的自然结束事件。浏览和打包改进在核心播放流程验收后收尾。
