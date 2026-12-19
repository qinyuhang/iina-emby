# M3 mpv 缓存可行性

使用本地 Emby 授权直播放链接和短样片，验证目标 IINA 环境能够调用 mpv 并产出可独立播放的文件。

| 指标 | 验证操作 | 通过标准 | 证据 |
| --- | --- | --- | --- |
| M3.1 调用 | 在目标 macOS 和 IINA 环境执行候选方案 | 记录可复现的调用路径、依赖和权限，获取明确的成功或失败状态 | 版本、脱敏命令与退出状态 |
| M3.2 文件完整性 | 保存含音视频的短样片，停止 Emby 后从本地打开文件 | 可离线播放至结尾，音视频均可用，时长与源相差不超过 1 秒 | 源文件与缓存文件的媒体信息、离线播放结果 |

任一指标未通过时记录阻塞原因，M4 保持待启动。

## 本机初步检查（2026-12-19）

- `ffmpeg` 9.0.2 可用；已在 `/tmp/m3-feasibility.mp4` 生成 3 秒 H.264/AAC 测试片，`ffprobe` 确认包含视频和音频流。文件位于临时目录，不纳入仓库。
- `/usr/local/bin/mpv` 存在，但启动失败：链接依赖 `libavutil.57.dylib` 不存在（当前安装的 FFmpeg 为 9.0.2）。因此 M3.1 调用未通过，当前 mpv 二进制不能用于缓存验证。
- IINA CLI 位于 `/Applications/IINA.app/Contents/MacOS/iina-cli`。尚未验证 IINA 插件内嵌 mpv 的调用方式，也未用本地 Emby 授权链接测试。
- 未通过 M3.2：未产生缓存文件，也未执行停止服务后的离线播放检查。需先修复/确认 mpv 运行时依赖，再用测试媒体和有效本地 Emby 登录重复验证；M4 暂不启动。

## 后续替代路径检查

- `/Applications/IINA.app/Contents/Frameworks/libmpv.2.dylib` 存在，`otool -L` 显示其依赖均随 IINA bundle 提供（包含 `libavutil.61.dylib` 与 `libplacebo.360.dylib`）。`iina-cli --help` 确认可传递 mpv 参数，但它是 GUI 应用的启动器，不提供独立 mpv 命令行可执行文件。
- 因没有可直接调用的 mpv 程序，且尚未验证 IINA 接受的录制参数和独立文件输出行为，不能将内嵌 `libmpv` 视为通过 M3.1。需要在 IINA 中以本地 Emby 的授权直播放链接和短片执行录制验证。
- 本轮 `docker ps` 返回 OrbStack Docker socket permission denied，因此未能从本会话确认 Emby 容器状态或取得授权媒体链接。没有改动 Docker 状态，也没有安装或覆盖系统软件。
