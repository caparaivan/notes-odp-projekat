import multer from "multer";
import path from "path";
import fs from "fs";

const uploadsRoot = path.join(__dirname, "../../uploads");
const notesUploadDir = path.join(uploadsRoot, "notes");


if (!fs.existsSync(notesUploadDir)) {
  fs.mkdirSync(notesUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, notesUploadDir);
  },
  filename: function (_req, file, cb) {
    const safeName = file.originalname.replace(/\s+/g, "_");
    const filename = `${Date.now()}-${safeName}`;
    cb(null, filename);
  },
});

function fileFilter(_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  const accepted = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (accepted.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Samo jpeg, jpg, png i webp su dozvoljeni."));
  }
}

export const uploadNoteImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});
