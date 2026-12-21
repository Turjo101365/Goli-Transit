# syntax=docker/dockerfile:1
# Goli Transit web app: Vite build served by an unprivileged nginx on port 8080. Build from the repository root:
#   docker build -f docker/frontend.Dockerfile --build-arg VITE_BACKEND_ENDPOINT=https://your-api -t goli-transit-frontend .

FROM node:22-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
# Public values compiled into the site at build time.
ARG VITE_BACKEND_ENDPOINT
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_BACKEND_ENDPOINT=$VITE_BACKEND_ENDPOINT \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1:8080/ || exit 1
