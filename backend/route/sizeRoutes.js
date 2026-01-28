import express from 'express';
import {
  createSize,
  getSizes,
  getSizeById,
  updateSize,
  deleteSize,
} from '../controller/sizeController.js';

const router = express.Router();

// Routes
router.post('/', createSize);           // Create size
router.get('/', getSizes);              // Get all sizes
router.get('/:id', getSizeById);        // Get single size
router.put('/:id', updateSize);         // Update size
router.delete('/:id', deleteSize);      // Delete size

export default router;