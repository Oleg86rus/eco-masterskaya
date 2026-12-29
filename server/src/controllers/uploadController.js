const path = require("path");
const fs = require("fs");
const multer = require("multer");
const sharp = require("sharp");

const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

/** Временное хранение в памяти — sharp обработает и запишет на диск */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Можно загружать только изображения"));
    }
    cb(null, true);
  },
});

async function processAndSave(buffer) {
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const filepath = path.join(uploadDir, filename);

  await sharp(buffer)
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
    const url = `${base}/uploads/${filename}`;

    res.status(201).json({
      url,
      filename,
      size,
      originalSize: req.file.size,
    });
  } catch (e) {
    console.error("[upload]", e);
    res.status(400).json({ message: e.message || "Ошибка обработки изображения" });
  }
}

module.exports = { upload, uploadSingle };
