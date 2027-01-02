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
const { assertJwtSecret, mongoUriProblem } = require("./lib/secrets");
const { checkMutationOrigin, allowedOrigins } = require("./lib/session");

const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || "127.0.0.1";

function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  next();
}

async function main() {
  const mongoProblem = mongoUriProblem(process.env.MONGODB_URI);
  if (mongoProblem) {
    console.error(`❌ ${mongoProblem}`);
    process.exit(1);
  }
  try {
    assertJwtSecret(process.env.JWT_SECRET);
  } catch (e) {
    console.error(`❌ ${e.message}`);
    process.exit(1);
  }
  if (String(process.env.MONGODB_URI).startsWith("mongodb+srv://")) {
    let driverVersion = "0.0.0";
    try {
      const driverPkg = path.join(__dirname, "../node_modules/mongodb/package.json");
      driverVersion = JSON.parse(require("fs").readFileSync(driverPkg, "utf8")).version;
    } catch {
      driverVersion = "0.0.0";
    }
    const [major, minor] = driverVersion.split(".").map((n) => Number(n) || 0);
    if (major < 7 || (major === 7 && minor < 8)) {
      console.error("❌ mongodb+srv:// нельзя использовать на драйвере MongoDB старше 7.8.0");
      process.exit(1);
    }
  }

  await connectDB(process.env.MONGODB_URI);
  await migrateCatalogDiscounts();
  await migrateProductStock();
  await migrateCakeDescription();

  const app = express();
  if (process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
  }
  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
  app.use(
    cors({
      origin: allowedOrigins(),
      credentials: true,
    })
  );
  app.set("query parser", "simple");
  app.use(express.json({ limit: "2mb" }));
  app.use(checkMutationOrigin);
  app.use(
    "/uploads",
    express.static(path.join(__dirname, "../uploads"), {
      fallthrough: false,
      index: false,
      dotfiles: "deny",
      setHeaders(res) {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Disposition", "inline");
      },
    })
  );

  app.use("/api", routes);

  app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 400 : 500);
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Файл слишком большой"
        : status < 500 && err.message
          ? err.message
          : "Ошибка сервера";
    res.status(status).json({ message });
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
