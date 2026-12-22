# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Deploy (CI/CD → VPS)

Web ini disajikan nginx (image `ghcr.io/bauagg/middleware-skill-ai-fe`). Aplikasi memanggil `/api`, `/v1`, `/images`,
`/videos` di domainnya sendiri, dan nginx meneruskannya ke backend lewat network `proxy-net` (`BACKEND_URL`), sama seperti
proxy Vite saat development. Jadi satu image dipakai dev dan prod; tidak ada alamat backend yang ditanam saat build.

| | Dev — `.github/workflows/dev_fe.yml` | Prod — `.github/workflows/prod_fe.yml` |
|---|---|---|
| Pemicu deploy | push / merge ke `main` | tag `vX.Y.Z` yang commit-nya ada di branch `production` |
| Domain | https://middleware-ai-dev.athenastudio.my.id | https://middleware-ai.athenastudio.my.id |
| Backend | `http://middleware-skill-ai-dev:4000` | `http://middleware-skill-ai:4000` |
| Container | `middleware-skill-ai-fe-dev` | `middleware-skill-ai-fe` |
| Port di VPS (127.0.0.1, cek kesehatan) | `4110` | `4120` |
| Folder di VPS | secret `DEV_VPS_APP_DIR` | secret `PROD_VPS_APP_DIR` |

Secret GitHub: `DEV_VPS_HOST`, `DEV_VPS_USER`, `DEV_VPS_SSH_KEY` (`DEV_VPS_PORT` opsional), `DEV_VPS_APP_DIR`,
`PROD_VPS_APP_DIR`. Tidak ada rahasia di VPS: `.env` di folder itu ditulis workflow (nama project, tag image, container,
port, `BACKEND_URL`). Port hanya di 127.0.0.1 VPS untuk cek kesehatan saat deploy; Nginx Proxy Manager menjangkau
container lewat `proxy-net` (port 80 di dalam container). Prod memakai 4120 karena 4010 sudah dipakai aplikasi lain.

Nginx Proxy Manager → Proxy Host per domain: scheme `http`, Forward Hostname = nama container di atas, port `80`,
Websockets Support **ON** (layar login akun AI lewat noVNC), SSL Let's Encrypt + Force SSL. Tab Advanced:

```nginx
proxy_buffering off;
proxy_read_timeout 600s;
proxy_send_timeout 600s;
client_max_body_size 25m;
```

Rilis prod:

```bash
git checkout production && git merge main && git push   # atau lewat PR main -> production
git tag v1.0.0 && git push origin v1.0.0
```

Lokal dengan Docker: `docker network create proxy-net` sekali, lalu `docker compose up -d --build` (backend di
`http://middleware-skill-ai:4000` harus ada di `proxy-net`, atau isi `BACKEND_URL`).
