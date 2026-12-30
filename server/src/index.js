require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { connectDB } = require("./config/db");
const path = require("path");
const routes = require("./routes");
const { migrateCatalogDiscounts } = require("./lib/migrateDiscounts");
const { migrateProductStock } = require("./lib/migrateProductStock");
const { migrateCakeDescription } = require("./lib/migrateCakeDescription");

const PORT = process.env.PORT || 4000;
// По умолчанию только localhost. В Docker compose задаёт HOST=0.0.0.0 внутри контейнера.
const HOST = process.env.HOST || "127.0.0.1";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("❌ Укажите MONGODB_URI в .env");
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) {
    console.error("❌ Укажите JWT_SECRET в .env");
    process.exit(1);
  }

  await connectDB(process.env.MONGODB_URI);
  await migrateCatalogDiscounts();
  await migrateProductStock();
  await migrateCakeDescription();

  const app = express();
  // Доверять X-Forwarded-For только за nginx. Иначе клиент может подменить IP и обойти лимит.
  if (process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
  }
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
  app.use(
    cors({
      origin: CLIENT_URL.split(",").map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

  app.use("/api", routes);

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Server error" });
  });

  app.listen(PORT, HOST, () => {
    console.log(`🚀 API: http://${HOST}:${PORT}/api`);
    console.log(`   Health: http://${HOST}:${PORT}/api/health`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
