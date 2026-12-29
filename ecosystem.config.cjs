/**
 * PM2: два процесса на одном сервере без Docker.
 *
 *   eco-api  — Express, только localhost:4000
 *   eco-web  — Next.js, только localhost:3000
 *
 * Снаружи их закрывает nginx: deploy/nginx.host.conf
 * Запуск: ./deploy/pm2.sh
 * Инструкция: docs/DEPLOY.md
 */
const path = require("path");

const root = __dirname;

module.exports = {
  apps: [
    {
      name: "eco-api",
      cwd: path.join(root, "server"),
      script: "src/index.js",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      max_memory_restart: "400M",
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        TRUST_PROXY: "1",
        PORT: 4000,
        NODE_EXTRA_CA_CERTS: path.join(root, "server/certs/russian_trusted_ca_bundle.pem"),
      },
    },
    {
      name: "eco-web",
      cwd: root,
      script: "node_modules/next/dist/bin/next",
      args: "start --hostname 127.0.0.1 --port 3000",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      max_memory_restart: "600M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
