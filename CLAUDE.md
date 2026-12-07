# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Commands

```bash
pnpm dev              # Start dev server at localhost:3030
pnpm build            # Build to dist/ for deployment
pnpm export           # Export slides to PDF
```

Package manager is **pnpm** (not npm/yarn). The `.npmrc` sets `shamefully-hoist=true` required by Slidev.

## Architecture

This is a **Slidev** presentation project for Docker curriculum. All slide files live at the root level.

### Entry Point
- `index.md` — Portal page (目錄頁) with chapter navigation cards. Imports all chapter decks via `src:`.

### Slide Decks
- `ch01-*.md`, `ch02-*.md`, … — Chapter slide files

### Vue Components
- `global-bottom.vue` — Footer rendered on every slide showing page X/Y

### Templates
- `_template/` — Blueprint for new chapters (slides.md, global-bottom.vue, package.json, style.css)

## Navigation

```yaml
# In slide frontmatter:
routeAlias: ch01
```

```html
<Link to="ch01">Go to Ch01</Link>
<Link to="home">← 返回目錄</Link>
```

## Adding a New Chapter

1. Copy `_template/slides.md` → `<chXX-name>.md` at root
2. Set `routeAlias: chXX` and `title:` in frontmatter
3. Add `src: ./<chXX-name>.md` block at end of `index.md`
4. Add `<Link to="chXX" class="chapter-card">` card to `index.md`'s `.chapter-grid`
5. Run `pnpm dev` — no additional installs needed

## Planned Chapters

| Ch | File | Topic |
| -- | ---- | ----- |
| 1 | ch01-intro.md | Docker 簡介 |
| 2 | ch02-images.md | 映像檔管理 |
| 3 | ch03-containers.md | 容器操作 |
| 4 | ch04-dockerfile.md | Dockerfile |
| 5 | ch05-compose.md | Docker Compose |
| 6 | ch06-network.md | 網路設定 |
| 7 | ch07-volume.md | Volume 資料持久化 |
| 8 | ch08-deploy.md | 部署實戰 |

## 貫穿專案：Dynamic Survey 動態問卷系統（所有範例 / 練習 / 實作的統一情境）

學生先修：Spring Boot (Gradle) / Angular / MySQL，並且在前一門課（Ch47 實戰演練）親手做過
這個動態問卷系統。八章的範例與練習一律套用同一個專案，章節之間有連續性 — Ch1 建立的東西
Ch8 還在用。**課程目標：上完 Ch8，學生能把前端、後端、資料庫全部容器化，用一行
`docker compose up -d` 跑起整套系統。**

學生在 Ch4 開頭新建 `dynamic-survey-docker/`，把原 `dynamic-survey/` 複製成 `survey-api/`、`frontend/` 複製成
`survey-web/`（與 `example/` 同結構）；Ch1～3 仍在原資料夾操作。

參考解答放在 repo 的 `example/`（已實際 build + 跑過驗證）：

```
example/
├── survey-api/             # 後端（原專案資料夾 dynamic-survey/）
│   ├── build.gradle        # Spring Boot 4.2 + Gradle 9.9 (Groovy DSL), Java 21
│   ├── gradlew / gradle/wrapper/
│   ├── src/main/java/com/example/dynamic_survey/
│   ├── Dockerfile          # JDK 編譯（./gradlew bootJar）→ JRE 執行 的 multi-stage
│   └── .dockerignore
├── survey-web/             # 前端（原專案資料夾 frontend/）Angular 19 + Material + Chart.js
│   ├── proxy.conf.json     # ng serve 開發時把 /api 轉給 localhost:8080
│   ├── nginx.conf          # 正式環境：靜態檔 + 反向代理 /api + SPA fallback
│   ├── Dockerfile          # node 打包 → nginx 服務 的 multi-stage
│   └── .dockerignore
├── compose.yaml            # 三個服務 + network + volume + healthcheck + 資源限制
└── .env.example            # 密碼、JWT 密鑰、image 版本（複製成 .env 使用，.env 不進版控）
```

### 為了容器化，對原專案做的程式修改（教材必須明確教學生改）

| # | 檔案 | 修改 | 原因 | 在哪章教 |
| - | ---- | ---- | ---- | -------- |
| 1 | `frontend/src/app/services/auth.service.ts`、`survey.service.ts` | `http://localhost:8080/api/...` → 相對路徑 `/api/...` | 瀏覽器裡的 `localhost` 是使用者自己的電腦，不是後端容器；改相對路徑後由 nginx 轉發，前後端同源 | Ch4（打包前端前） |
| 2 | `frontend/proxy.conf.json` + `angular.json` 的 `serve.options.proxyConfig` | 新增 | 改成相對路徑後，本機 `ng serve` 開發仍要能打到 8080 | Ch4 |
| 3 | `dynamic-survey/build.gradle` | 加 `spring-boot-starter-actuator` | 提供 `GET /actuator/health` 給 healthcheck 用 | Ch5（healthcheck） |
| 4 | `application.properties` | **不改**，改用環境變數覆蓋 | `SPRING_DATASOURCE_URL` / `_USERNAME` / `_PASSWORD`、`JWT_SECRET`（Spring Boot relaxed binding） | Ch3 介紹、Ch8 搬到 .env |

補充說明：
- `SecurityConfig` 的 CORS 只允許 `http://localhost:4200`，**不用改** — 走 nginx 反向代理後是同源請求，不會觸發 CORS（Ch6 解釋）。
- nginx 轉發要用 `proxy_set_header Host $http_host;`（帶 port），否則 Spring 會把同源 POST 誤判成跨域而回 403（Ch6 注意事項）。
- nginx 用 `resolver 127.0.0.11` + 變數寫 `proxy_pass`，web 容器在 API 還沒起來時也能啟動（Ch6）。
- `ddl-auto=update`：資料表由 JPA 自動建立，不需要 init.sql。表名（實測）：`users`、`surveys`、`questions`、`options`、`survey_responses`、`response_answers`、`answer_selected_options`。
- `docker exec -it survey-db mysql -usurvey -p --default-character-set=utf8mb4 dynamic_survey` — 不加 `--default-character-set` 中文會顯示成 `????`（資料本身沒壞）。
- 實測 image 大小：`survey-api` 約 416MB、`survey-web` 約 76MB、`mysql:8.4` 約 1.1GB（Docker Desktop 顯示值）。
- 註冊即為 ADMIN（教學版設定），所以註冊完就能進後台建問卷。
- 後端有用 Session 暫存作答（JSESSIONID cookie），同源後 cookie 自然帶得上。

### 固定命名（章節間務必一致）

| 項目 | 值 |
| ---- | -- |
| Image | `survey-api:1.0.0`、`survey-web:1.0.0`、`mysql:8.4`；推 Docker Hub 時 `myaccount/survey-api:1.0.0` |
| Container | `survey-api`、`survey-web`、`survey-db` |
| Compose service | 與 container 同名：`survey-api`、`survey-web`、`survey-db`（一個名字走天下，DNS 名稱也是它） |
| Compose project | `name: dynamic-survey` |
| Network | `survey-net`（custom bridge） |
| Volume | `survey-db-data`（MySQL 資料）、`survey-api-logs`（Ch7 log 掛載示範，掛到 `/app/logs`） |
| Port 映射 | web `8080:80`、api `8081:8080`、db `3307:3306`（db 建議 `127.0.0.1:3307:3306`） |
| DB | database `dynamic_survey` / user `survey` / password `surveypw` / root password `rootpw` |
| 連線字串 | `jdbc:mysql://survey-db:3306/dynamic_survey?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true` |
| 環境變數 | `SPRING_DATASOURCE_URL`、`SPRING_DATASOURCE_USERNAME`、`SPRING_DATASOURCE_PASSWORD`、`JWT_SECRET` |
| Jar | `build/libs/dynamic-survey-0.0.1-SNAPSHOT.jar`（容器內改名 `app.jar`） |
| Angular 輸出 | `dist/frontend/browser` |
| Health | API `GET /actuator/health`、web `GET /` |
| 驗證 API | `GET /api/surveys/active`（公開，不需登入） |
| Registry | Docker Hub 帳號示範用 `myaccount` |

基礎 Image：build 用 `eclipse-temurin:21-jdk-alpine`（**搭配專案自帶的 `./gradlew`，不用 gradle image**）、
`node:22-alpine`；runtime 用 `eclipse-temurin:21-jre-alpine`、`nginx:1.27-alpine`；資料庫 `mysql:8.4`。

### 各章在專案中的切入點

| Ch | 專案情境 |
| -- | ------- |
| 1 | 介紹問卷系統三層架構與「上完課的終點」；用 `docker run` 跑起 `survey-db`，讓本機原本的 Spring Boot 直接連（取代自己裝 MySQL） |
| 2 | pull 四個基礎 image + mysql、看 layer；對 `survey-api` 打 tag、push 到 `myaccount` |
| 3 | 三個容器的生命週期；為何 `localhost:3306` 在容器裡連不到 → 用 `-e SPRING_DATASOURCE_URL` 覆蓋；`exec` 進 MySQL 看 JPA 建好的表、查 users；`logs` 看 Spring Boot 啟動與 SQL |
| 4 | **程式修改 #1 #2**（前端相對路徑 + proxy.conf.json）；API 的 `./gradlew` multi-stage Dockerfile、web 的 node→nginx multi-stage；layer cache；.dockerignore |
| 5 | **程式修改 #3**（actuator）；compose.yaml 一次拉起三個服務，`depends_on` + `condition: service_healthy` |
| 6 | custom bridge `survey-net` + DNS 服務名；nginx 反向代理 `/api`、SPA fallback；為什麼同源後不用改 CORS；`$http_host` 陷阱 |
| 7 | `survey-db-data` 持久化（刪容器問卷還在）、mysqldump 備份還原 `dynamic_survey`、`survey-api-logs` 掛載、BuildKit Gradle cache（補充） |
| 8 | `.env` 管理 DB 密碼與 `JWT_SECRET`、image tag 策略、push 到 Docker Hub、healthcheck / 資源限制 / restart、CI/CD 概念；**課程終點驗收：一鍵起整套系統，瀏覽器註冊 → 建問卷 → 填問卷 → 看統計** |

## Slidev Conventions

- Theme: `penguin` for all decks
- Color accent: `#5eada0` (teal)
- Per-slide layouts: `layout:` in slide front-matter (`section`, `two-cols`, `cover`, `default`)
- Progressive reveal: `v-click` / `v-clicks`
- Custom styles: inline in frontmatter `style:` block
- Tailwind utility classes work directly in slide markdown
