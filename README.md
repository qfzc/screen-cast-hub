# Screen Cast Hub · Open-Source Digital Signage for Android TV

**English** | [简体中文](./README.zh.md)

> Self-hosted digital signage software for stores, showrooms and offices. Manage Android TV screens from a browser and publish playlists of images, videos and PDFs.

## 💡 Self-hosted vs Cloud Service

| Option | Description |
|--------|-------------|
| **Self-hosted** | Free & open source (MIT), full control over your data and infrastructure |
| **SaaS Cloud** | No server management required — get started instantly at [hdcase.tech](https://www.hdcase.tech/) |

**Don't want to manage servers?** Try our [cloud service](https://www.hdcase.tech/) for a hassle-free experience.

## Overview

Update a menu board in one store or send a product video to every showroom. Each Android TV downloads its playlist and plays it locally, so you can disconnect your phone or laptop after publishing.

### Key Features

- **Device pairing** · Enter the code shown on the TV, name the screen and check its connection status.
- **Media library** · Upload images, videos and PDFs. With Gotenberg configured, the server can also convert PowerPoint files to PDF.
- **Playlists** · Drag items into order and set their duration, transitions and loop settings.
- **Remote publishing** · Send content to multiple screens at once and check task status in the publishing history.
- **English and Simplified Chinese** · Switch languages in the console without losing work in progress.

[Quick start](#quick-start) · [Screenshots](#screenshots) · [Public site deployment](#public-site-deployment)

---

## Screenshots

### Device Management
<img src="./assets/deviceinfo.png" alt="Device Info" width="600" />

### Asset Management
<img src="./assets/material.png" alt="Material Management" width="600" />

### Content Publishing
<img src="./assets/upload.png" alt="Content Upload" width="600" />

### Sorting Feature
<img src="./assets/sort.png" alt="Sorting" width="600" />

### System Settings
<img src="./assets/setting.png" alt="System Settings" width="600" />

### TV
<img src="./assets/tv_bind.png" alt="Android TV player showing a device pairing code" width="600" />
<img src="./assets/tv_switch.png" alt="Android TV slideshow switching between mountain and city photos" width="600" />

---

## Project Structure

```
screen-cast-hub/
├── backend/           # Backend Service (Spring Boot Monolith)
├── frontend/
│   ├── android-tv/    # Android TV player (Java)
│   └── web-admin/     # Public site and web console (Vue 3 + Ant Design Vue)
└── README.md
```

---

## Tech Stack

### Backend Service (`backend/`)

| Technology | Version | Purpose |
|------------|---------|---------|
| Spring Boot | 3.2 | Core framework |
| Spring Security | - | Authentication & authorization |
| JWT | - | Token-based auth |
| MyBatis Plus | - | ORM framework |
| MySQL | 8.0 | Primary database |
| Redis | 7.0 | Caching layer |
| MinIO | - | Object storage |
| EMQX | - | MQTT messaging |
| Gotenberg | - | PPT to PDF conversion |

**Package Structure:**
```
com.opencast.screencast/
├── config/           # Configuration classes
├── constant/         # Constants
├── controller/       # REST controllers
├── dto/              # Data Transfer Objects
├── entity/           # Entity classes
├── enums/            # Enumerations
├── exception/        # Exception handling
├── mapper/           # MyBatis mappers
├── result/           # Response wrappers
├── service/          # Business logic
└── util/             # Utility classes
```

### Web Console (`frontend/web-admin/`)

| Technology | Version | Purpose |
|------------|---------|---------|
| Vue | 3.4 | Frontend framework |
| Ant Design Vue | 4.2 | UI component library |
| Pinia | 2.1 | State management |
| Vue Router | 4.2 | Routing |
| Vite | 6 | Build tooling |
| TypeScript | 5.6 | Type safety |
| Axios | 1.6 | HTTP client |

**Feature Modules:**
- Authentication & login
- Device management (bind, rename, unbind)
- Asset management (upload, preview, delete)
- Content publishing (create tasks, view history)
- Dashboard (statistics overview)

**Development Port:** `3000`

### Android TV Client (`frontend/android-tv/`)

| Technology | Version | Purpose |
|------------|---------|---------|
| Java | 17 | Primary language |
| ExoPlayer | - | Video playback |
| AndroidPdfViewer | - | PDF rendering |
| Glide | - | Image loading |
| Retrofit | - | Network requests |
| Room | - | Local database |

**Feature Modules:**
- Device binding (QR code display)
- Content reception (MQTT)
- Local playback (image slideshow, video, PDF)
- Heartbeat reporting

---

## Quick Start

Start each section from the repository root. Use JDK 17 and Node.js 20 or later.

### 1. Start the Backend

```bash
cd backend

# Initialize MySQL with sql/init.sql
# Configure the database, Redis and object storage in src/main/resources/application-local.yaml

# Run
mvn spring-boot:run
```

### 2. Start the Admin Dashboard

```bash
cd frontend/web-admin
npm install
npm run dev
```

Open the [English home page](http://localhost:3000/en/), [Chinese home page](http://localhost:3000/) or [console sign-in](http://localhost:3000/login).

### 3. Build Android TV App

```bash
cd frontend/android-tv
./gradlew assembleDebug
```

---

## Public Site Deployment

Set the public origin at build time. Replace the example with the scheme and host of the web frontend, without a path.

```bash
cd frontend/web-admin
VITE_SITE_URL=https://signage.example.com npm run build:check
npm run test:seo
```

For Docker builds, pass `--build-arg VITE_SITE_URL=https://signage.example.com`. The build creates two static pages at `/` (Simplified Chinese) and `/en/` (English), alternate language links, social previews, `robots.txt` and a `sitemap.xml` listing only the public pages. Without a configured origin, links are relative and the sitemap is omitted.

Serve `dist/` at the domain root. Follow the [Nginx configuration](./frontend/web-admin/docker/default.conf) to route sign-in and console URLs to `admin.html`, which carries a `noindex` directive. Unknown paths should return 404.

---

## Contact

📧 Email: liang.qfzc@gmail.com

WeChat:

<img src="./assets/wechat-contact.jpg" alt="WeChat Contact" width="200" />

---

## License

MIT

![Visitors](https://api.visitorbadge.io/api/visitors?path=qfzc/screen-cast-hub&label=VISITORS&labelColor=%23555555&countColor=%23263159&style=flat)
