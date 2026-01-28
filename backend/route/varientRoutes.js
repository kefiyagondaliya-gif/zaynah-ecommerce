import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  createVariant,
  getVariants,
  getVariantById,
  getVariantsByProduct,
  updateVariant,
  deleteVariant,
  updateVariantStock,
} from '../controller/varientController.js';

const router = express.Router();

// Configure multer for variant images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/variants/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'variant-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Routes
// Routes
router.post('/', upload.array('images', 5), createVariant);             // Create variant
router.get('/', getVariants);                                           // Get all variants
router.get('/:id', getVariantById);                                     // Get single variant

router.get('/product/:productId', getVariantsByProduct);                // ✅ MOVE UP

router.put('/:id', upload.array('images', 5), updateVariant);           // Update variant
router.delete('/:id', deleteVariant);                                   // Delete variant
router.patch('/:id/stock', updateVariantStock);                         // Update stock only

export default router;