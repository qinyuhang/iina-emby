# IINA-EMBY 开发说明

- 这是 IINA 的 Emby 插件。插件入口为 `src/pluginEntry.ts`，独立窗口为 `src/standalone/`，包入口和权限由 `Info.json` 声明。修改窗口与插件之间的消息时，同时检查两端以及 `src/constants.ts`。
- 根目录使用 `pnpm install --frozen-lockfile` 安装锁定依赖，使用 `pnpm run build` 构建。多个检出目录共用项目目录外的 pnpm store；尽量让 store 与工作区位于同一文件系统。播放、播放器事件和进度同步需要在 macOS 的 IINA 中使用 Emby 测试库验证。
- `playground/localemby.sh` 是现有的本地 Docker 启动脚本。可用 Docker 搭建开发用 Emby。提交前核对暂存文件，避免带入本地服务器配置、凭据、媒体、缓存和构建产物。
- 播放相关改动应覆盖从头播放、续播、中途停止、自然播完和切换媒体。进度应归属发起播放的服务器及媒体条目。
- 可以在自然播完后使用 mpv 缓存该次播放链接对应的媒体。验证缓存时使用测试媒体，并检查失败或中断后留下的临时文件。日志中应省略凭据和含令牌的播放链接。
