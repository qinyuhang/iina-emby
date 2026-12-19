# 本地 Emby 开发环境

项目根目录的 `compose.yaml` 使用固定版本的 LinuxServer Emby 镜像。配置保存在 `playground/library`，示例媒体只读挂载自 `playground/tvshows` 和 `playground/movies`。这些目录是本地状态；不要清空它们，也不要将配置、数据库或媒体提交到 Git。

## 启动

需要已安装并运行 Docker Desktop。默认服务只绑定本机环回地址：

```sh
docker compose up -d
docker compose ps
```

首次启动后打开 <http://127.0.0.1:8096>，按 Emby 首次运行向导创建测试账户，并将 `/data/movies` 添加为电影库；有电视节目时再添加 `/data/tvshows`。初始化完成后，用 IINA 插件连接 `http://127.0.0.1:8096`。端口可通过 `EMBY_PORT` 修改；仅在确需局域网访问时设置 `EMBY_BIND_ADDRESS=0.0.0.0`。

## 停止与更新

停止服务但保留配置和媒体：

```sh
docker compose down
```

重建容器以验证数据持久化：

```sh
docker compose up -d --force-recreate
```

账号、媒体库和观看进度保存在 `playground/library`，不受容器重建影响。更新镜像版本时，先备份该目录，再修改 `compose.yaml` 中的镜像标签。不要使用 `docker compose down -v`，也不要删除 `playground/library`。

默认地址只允许本机访问。若更改绑定地址，服务可能被同一网络的其他设备访问；不要在此开发实例中使用真实账号或敏感媒体。
