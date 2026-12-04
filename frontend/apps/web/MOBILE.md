# Mobile apps (Capacitor)

The web app runs as native Android and iOS apps through [Capacitor](https://capacitorjs.com) 9. Native projects live in `apps/web/android` and `apps/web/ios`; config in `apps/web/capacitor.config.ts`.

## Requirements

- Node 24 (`.nvmrc`); the Capacitor CLI refuses older versions.
- Android: Android Studio (JDK 21 and the Android SDK come with it).
- iOS: a Mac with Xcode. The `ios` project can be generated and synced on Windows, but building and running needs macOS.

## First time: add the native projects

```bash
npm run build -- -c mobile         # nx run web:build:mobile
npx nx run web:cap -- add android
npx nx run web:cap -- add ios
```

Commit `apps/web/android` and `apps/web/ios`. Their own `.gitignore` files keep build output and the copied web build out of git.

## Every change

```bash
npm run mobile:sync      # build web:build:mobile + cap sync (copies dist/apps/web/browser and plugins)
npm run mobile:android   # sync + open Android Studio (run on an emulator or device from there)
npm run mobile:ios       # sync + open Xcode (macOS)
npx nx run web:cap -- run android   # or any other Capacitor CLI command
```

### Live reload on a device

Start the dev server on the network (`npx nx serve web --host 0.0.0.0`), then sync with the URL of your computer:

```bash
CAP_SERVER_URL=http://192.168.1.10:4200 npx nx run web:cap -- run android
```

Sync again without `CAP_SERVER_URL` before a release build, otherwise the app loads the dev server.

## How the app behaves natively

- **Build:** the `mobile` configuration of `web:build` is a production build without the service worker. The native apps carry the bundle and update through the stores; iOS WebViews do not run service workers anyway (`provideAppPwa` also skips registration when `Capacitor.isNativePlatform()`).
- **Backend URL:** in the browser the API is same origin (the dev server proxies `/Identity`). The native app's origin is `capacitor://localhost` (iOS) or `https://localhost` (Android), so it calls the Gateway at an absolute URL: `NG_NATIVE_API_BASE_URL` in the `mobile` configuration (`define` in `apps/web/project.json`), read in `src/app/native/native-platform.ts`. Set it to the real Gateway address before the first release.
- **HTTP and cookies:** `CapacitorHttp` and `CapacitorCookies` are on, so requests go through the native HTTP stack: no CORS, and the Gateway's HttpOnly `token` cookie lives in the native cookie store. The Gateway must be served over HTTPS (iOS App Transport Security, `Secure` cookies).
- **App id:** `pl.frtech.app` (store identifier, cannot change after the first release).
