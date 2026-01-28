import express from "express";
import upload from "../middleware/upload.js";
import {
  createUser,
  getUser,
  updateUser,
  deleteUser,
  getUserById,
  loginUser,
  exportUser,
  loginAdmin,
  getAuthById
} from "../controller/userController.js";
import  protect  from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/create', upload.single("photo"), createUser);
router.get('/get', getUser);
router.get('/auth', protect, getAuthById);
router.get('/get/:id', getUserById);
router.post('/admin-login', loginAdmin);
router.put('/update/:id', upload.single("photo"), updateUser);
router.delete('/delete/:id', deleteUser);
router.post('/login', loginUser);
router.get('/export-user', exportUser);

export default router;
