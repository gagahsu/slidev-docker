# syntax=docker/dockerfile:1
# ===== Stage 1：用 Node 把 Angular 打包成靜態檔 =====
FROM node:22-alpine AS build
WORKDIR /app

# 先只複製套件清單，npm ci 這一層才能被快取
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

# ===== Stage 2：只把打包結果交給 nginx 服務 =====
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
