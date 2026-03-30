const fs = require("fs");
const path = require("path");

// Get current date in YYYY-MM-DD format
const date = new Date().toISOString().slice(0, 10);

// Ensure logs folder exists
const logDir = path.join(__dirname, "logs", date);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

module.exports = {
  apps: [
    {
      name: "oliva-dev",
      script: "build/src/server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      restart_delay: 3000,
      ignore_watch: ["node_modules", "public", "src", "test"],
      log_file: `${logDir}/oliva-dev-combined.log`,
      time: true,
      watch_options: {
        followSymlinks: false,
      },
      env: {
        NODE_ENV: "development",
        PORT: "8000",
        API_URL: "http://localhost:8000",
        FRONTEND_URL: "http://localhost:8000",
        JWT_SECRET: "your-jwt-secret",
        DATABASE_URL: `postgres://postgres:root@localhost:5432/development`,
        MAIL_USERNAME: "",
        MAIL_PASSWORD: "",
        MAIL_SECURE: "false",
        MAIL_SECURE_TLS: "false",
        MAIL_HOST: "smtp.freesmtpservers.com",
        MAIL_PORT: "25",
        MAIL_FROM: '"Oliva" <oliva@gmail.com',
        AWS_REGION: "",
        AWS_ACCESS_KEY_ID: "",
        AWS_SECRET_ACCESS_KEY: "",
        AWS_S3_BUCKET: "",
        AWS_S3_CDN_URL: "",
        RABBIT_MQ_URL: `amqp://guest:guest@192.168.1.180:5672/`,
        QUEUE_PREFIX: "local-oliva",
      },
    },
  ],
};
