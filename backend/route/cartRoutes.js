import express from "express";
import {
  getCart,
  syncCart,
  addToCart,
  removeFromCart,
  clearCart
} from "../controller/cartController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getCart);
router.post("/sync", authMiddleware, syncCart);
router.post("/add", authMiddleware, addToCart);
router.post("/remove", authMiddleware, removeFromCart);
router.delete("/clear", authMiddleware, clearCart);

export default router;
