import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor: the web app (production build `web:build:mobile`) packaged as
 * native Android and iOS apps. Native projects live next to this file
 * (apps/web/android, apps/web/ios); run Capacitor through Nx targets
 * (`nx run web:cap-sync`, `nx run web:cap -- <args>`), see apps/web/MOBILE.md.
 *
 * appId is the store identifier: it cannot change after the first release.
 */
// Live reload on a device: CAP_SERVER_URL=http://<LAN IP>:4200 before
// `cap sync` / `cap run` loads the dev server instead of the bundled build.
const liveReloadUrl = process.env['CAP_SERVER_URL'];

const config: CapacitorConfig = {
  appId: 'pl.frtech.app',
  appName: 'FR-TECH',
  webDir: '../../dist/apps/web/browser',
  ...(liveReloadUrl ? { server: { url: liveReloadUrl, cleartext: true } } : {}),
  plugins: {
    // HTTP and cookies go through the native layer: no CORS from the
    // capacitor:// / https://localhost origin, and the HttpOnly session cookie
    // of the Gateway is kept by the native cookie store.
    CapacitorHttp: { enabled: true },
    CapacitorCookies: { enabled: true },
  },
};

export default config;
