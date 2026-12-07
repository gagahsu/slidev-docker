# syntax=docker/dockerfile:1
# ===== Stage 1：用 JDK + 專案自帶的 Gradle Wrapper 編譯出 jar =====
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /workspace

# 先只複製「建置設定」，讓下載 Gradle 與依賴套件這一層可以被快取
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon > /dev/null

# 原始碼最常變動，放在最後才複製
COPY src src
RUN ./gradlew bootJar -x test --no-daemon

# ===== Stage 2：只帶 JRE 與 jar，做成精簡的執行環境 =====
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
# 建立非 root 使用者，並先建好 log 目錄（第七章掛 Volume 時權限才會正確）
RUN addgroup -S app && adduser -S app -G app \
    && mkdir -p /app/logs && chown app:app /app/logs
COPY --from=build /workspace/build/libs/dynamic-survey-0.0.1-SNAPSHOT.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
