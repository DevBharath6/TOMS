import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const storage = multer.memoryStorage();

const excelFileFilter = (_req, file, cb) => {
  const name = file.originalname?.toLowerCase() || "";
  const allowed =
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    name.endsWith(".xlsx");

  if (!allowed) {
    return cb(new ApiError(400, "Only .xlsx files are supported"));
  }

  cb(null, true);
};

export const uploadRunbookExcel = multer({
  storage,
  fileFilter: excelFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
}).single("file");

const imageFileFilter = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
    file.mimetype
  );
  if (!allowed) {
    return cb(new ApiError(400, "Only JPEG, PNG, WebP, or GIF images are allowed"));
  }
  cb(null, true);
};

export const uploadAvatar = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).single("avatar");
