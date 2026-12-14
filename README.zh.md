# Screen Cast Hub · Android TV 开源数字标牌与多屏管理系统

[English](./README.md) | **简体中文**

> 自建数字标牌系统，用网页管理门店、展厅和办公区的 Android TV，远程发布图片、视频和 PDF 播放列表。

## 💡 自建 vs 云服务

| 方式 | 说明 |
|------|------|
| **自建部署** | 完全免费开源 (MIT)，自己掌控数据和服务 |
| **SaaS 云服务** | 无需运维，即开即用，适合快速上线 |

**不想折腾服务器？** 直接使用我们的 [云服务](https://www.hdcase.tech/)，省心省力。

## 产品简介

在门店更换电子菜单，或在多个展厅同步更新产品视频，都可以从同一个管理后台完成。电视将素材下载到本地播放，发布后即可断开电脑或手机。

### 核心特性

- **设备绑定** · 将电视显示的绑定码输入控制台，为每块屏幕命名并查看在线状态。
- **素材管理** · 上传图片、视频和 PDF。配置 Gotenberg 后，服务端可将 PowerPoint 文件转换为 PDF。
- **播放列表** · 拖动素材排序，设置播放时长、循环模式与转场效果。
- **多屏发布** · 一次选择多台设备下发内容，在发布记录中查看任务状态。
- **中英双语** · 公开首页和管理后台支持简体中文和英文，切换后台语言时保留当前编辑内容。

[快速开始](#快速开始) · [系统截图](#系统截图) · [公开站点部署](#公开站点部署)

---

## 系统截图

### 设备管理
<img src="./assets/deviceinfo.png" alt="设备信息" width="600" />

### 素材管理
<img src="./assets/material.png" alt="素材管理" width="600" />

### 内容发布
<img src="./assets/upload.png" alt="内容上传" width="600" />

### 排序功能
<img src="./assets/sort.png" alt="排序功能" width="600" />

### 系统设置
<img src="./assets/setting.png" alt="系统设置" width="600" />

### TV
<img src="./assets/tv_bind.png" alt="Android TV 播放器显示设备绑定码" width="600" />
<img src="./assets/tv_switch.png" alt="电视轮播山景与城市夜景图片" width="600" />

---

## 项目结构

```
screen-cast-hub/
├── backend/           # 后端服务 (Spring Boot 单体应用)
├── frontend/
│   ├── android-tv/    # Android TV 播放器 (Java)
│   └── web-admin/     # 双语产品页与管理后台 (Vue 3 + Ant Design Vue)
└── README.md
```

---

## 技术栈

### 后端服务 (backend/)

| 技术 | 版本 | 说明 |
|------|------|------|
| Spring Boot | 3.2 | 基础框架 |
| Spring Security | - | 认证授权 |
| JWT | - | Token 认证 |
| MyBatis Plus | - | ORM 框架 |
| MySQL | 8.0 | 主数据库 |
| Redis | 7.0 | 缓存 |
| MinIO | - | 文件存储 |
| EMQX | - | MQTT 消息 |
| Gotenberg | - | PPT 转 PDF |

**包结构：**
```
com.opencast.screencast/
├── config/           # 配置类
├── constant/         # 常量
├── controller/       # 控制器
├── dto/              # DTO 对象
├── entity/           # 实体类
├── enums/            # 枚举
├── exception/        # 异常处理
├── mapper/           # Mapper 接口
├── result/           # 结果封装
├── service/          # 业务服务
└── util/             # 工具类
```

### 网页管理后台 (frontend/web-admin/)

| 技术 | 版本 | 说明 |
|------|------|------|
| Vue | 3.4 | 前端框架 |
| Ant Design Vue | 4.2 | UI 组件库 |
| Pinia | 2.1 | 状态管理 |
| Vue Router | 4.2 | 路由 |
| Vite | 6 | 构建工具 |
| TypeScript | 5.6 | 类型支持 |
| Axios | 1.6 | HTTP 客户端 |

**功能模块：**
- 登录认证
- 设备管理（绑定、重命名、解绑）
- 素材管理（上传、预览、删除）
- 内容发布（创建任务、查看记录）
- 仪表盘（统计概览）

**开发端口：** `3000`

### Android TV 客户端 (frontend/android-tv/)

| 技术 | 版本 | 说明 |
|------|------|------|
| Java | 17 | 开发语言 |
| ExoPlayer | - | 视频播放 |
| AndroidPdfViewer | - | PDF 播放 |
| Glide | - | 图片加载 |
| Retrofit | - | 网络请求 |
| Room | - | 本地存储 |

**功能模块：**
- 设备绑定（显示二维码）
- 内容接收（MQTT）
- 本地播放（图片轮播、视频、PDF）
- 心跳上报

---

## 快速开始

以下各节均从仓库根目录开始。使用 JDK 17，网页端使用 Node.js 20 或更高版本。

### 1. 后端启动

```bash
cd backend

# 用 sql/init.sql 初始化 MySQL 数据库
# 在 src/main/resources/application-local.yaml 配置数据库、Redis 和对象存储

# 启动
mvn spring-boot:run
```

### 2. PC 管理后台启动

```bash
cd frontend/web-admin
npm install
npm run dev
```

本地入口为[中文首页](http://localhost:3000/)、[英文首页](http://localhost:3000/en/)和[管理登录](http://localhost:3000/login)。

### 3. Android TV 构建

```bash
cd frontend/android-tv
./gradlew assembleDebug
```

---

## 公开站点部署

在 `frontend/web-admin` 目录构建，把示例域名换成对外提供网页的实际域名，保留协议，省略路径。

```bash
cd frontend/web-admin
VITE_SITE_URL=https://signage.example.com npm run build:check
npm run test:seo
```

Docker 构建时可通过 `--build-arg VITE_SITE_URL=https://signage.example.com` 传入同一地址。构建会生成中文 `/`、英文 `/en/`、双语互链、分享信息、`robots.txt` 和仅含两个公开页面的 `sitemap.xml`。未设置域名时使用站内相对链接，并省略站点地图。

将 `dist/` 部署在站点根目录。请参照 [Nginx 配置](./frontend/web-admin/docker/default.conf)将登录和管理路由交给 `admin.html`，这些页面均带有 `noindex`。不存在的路径应返回 404。

---

## 联系我

📧 Email: liang.qfzc@gmail.com

微信：

<img src="./assets/wechat-contact.jpg" alt="微信联系方式" width="200" />

---

## 许可证

MIT

