import { createCity, deletecity, exportCity, getcity, getCityById, getCityByState, updatecity } from "../controller/cityController.js";
import express from 'express';

const router = express.Router();

router.post('/createC', createCity);
router.get('/getCityByState', getCityByState);
router.get('/getC/:id', getCityById);
router.get('/getC', getcity);
router.get('/export-city', exportCity);
router.put('/updateC/:id', updatecity);
router.delete('/deleteC/:id', deletecity);

export default router;