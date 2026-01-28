import express from 'express';
import {
  createColor,
  getColors,
  getColorById,
  updateColor,
  deleteColor,
} from '../controller/colorController.js';

const router = express.Router();

// Routes
router.post('/', createColor);           // Create color
router.get('/', getColors);              // Get all colors
router.get('/:id', getColorById);        // Get single color
router.put('/:id', updateColor);         // Update color
router.delete('/:id', deleteColor);      // Delete color

export default router;