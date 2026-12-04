# LunaTV 构建与版本约定

## 版本号规则（重要）

- **只有发布到 GitHub Release 时才递增版本号**（`versionCode` / `versionName`）。
- **本地调试构建不修改版本号**，直接用上一次的版本号构建即可，避免"调试一次升一次"的版本膨胀。
- 例外：需要与已发布版区分时，用构建开关（`-PremoteTest` 的 `-luna` 后缀或 `-Pdiag` 的 `-diag` 后缀）标识，而不要改版本号本身。
- 发布流程：递增版本号 → 构建 `:app:assembleStandardRelease -PlunaBrand -PversionName=X -PversionCode=Y` → 上传 APK 与更新清单到 GitHub Release。

## 构建

```bash
JAVA_HOME=/home/user/jdk17 ./gradlew :app:assembleStandardRelease -PlunaBrand \
  -PversionName=<版本> -PversionCode=<版本码> --console=plain
```

- 需要 JDK 17（AGP 要求），不能用 JDK 11。
- 仅做编译检查用 `:app:compileStandardDebugKotlin`。
- `-PlunaBrand` 时 `applicationId = app.luna.tv`，签名走 `local/luna-release.jks`。
