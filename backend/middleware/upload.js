import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = "uploads/common"; // default

    // Use req.originalUrl to determine folder
    if (req.originalUrl.includes("/brand")) {
      folder = "uploads/brands";
    } else if (req.originalUrl.includes("/users")) {
      folder = "uploads/users";
    } else if (req.originalUrl.includes("/product")) {
      folder = "uploads/product";
    } else if (req.originalUrl.includes("/variant") ||
      req.originalUrl.includes("/varient")) {
      folder = "uploads/variants";
    }
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    cb(null, folder);
  },
  filename: function (req, file, cb) {
    cb(
      null,
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)
    );
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files allowed"), false);
  }
};

export default multer({ storage, fileFilter });
