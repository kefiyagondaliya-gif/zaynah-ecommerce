import { createCountry, deleteCountry,getCountryById, exportCountry, getCountry, updateCountry } from "../controller/countryController.js";
import express from 'express';

const router = express.Router();

router.post('/create', createCountry);
router.get('/get', getCountry);
router.get('/get/:id', getCountryById);
router.get('/export-country', exportCountry);
router.put('/update/:id', updateCountry);
router.delete('/delete/:id', deleteCountry);

export default router;