import express from "express";
import {
  createBrand,
  getBrands,
  updateBrand,
  deleteBrand,
} from "../controller/brandController.js";
import upload from "../middleware/upload.js";
const router = express.Router();

router.post("/create", upload.single("logo"), createBrand);
router.get("/", getBrands);
router.put("/update/:id", upload.single("logo"), updateBrand);
router.delete("/delete/:id", deleteBrand);

export default router;
