const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const sharp = require("sharp");

const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 12 * 1024 * 1024,
    files: 1,
    fields: 4,
    fieldNestingDepth: 1,
    fieldArrayIndexLimit: 0,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error("Можно загружать только JPEG, PNG, WebP или GIF"));
    }
    cb(null, true);
  },
});

async function processAndSave(buffer) {
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.jpg`;
  const filepath = path.join(uploadDir, filename);

  await sharp(buffer, { failOn: "error", limitInputPixels: 40_000_000 })
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toFile(filepath);

  const stat = fs.statSync(filepath);
  return { filename, size: stat.size };
}

async function uploadSingle(req, res) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "Файл не получен" });
    }

    const { filename, size } = await processAndSave(req.file.buffer);
    const base =
      process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 4000}`;
    const url = `${base.replace(/\/$/, "")}/uploads/${filename}`;

    res.status(201).json({
      url,
      filename,
      size,
      originalSize: req.file.size,
    });
  } catch (e) {
    console.error("[upload]", e);
    res.status(400).json({ message: "Ошибка обработки изображения" });
  }
}

module.exports = { upload, uploadSingle };
