# Web Middleware AI: build Vite, lalu disajikan nginx. Satu image untuk dev dan prod: alamat backend tidak ditanam saat
# build, tapi diteruskan nginx (BACKEND_URL saat container jalan), sama seperti proxy Vite saat development.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
# image nginx resmi mengisi ${BACKEND_URL} di template ini saat start, hasilnya /etc/nginx/conf.d/default.conf
COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1
