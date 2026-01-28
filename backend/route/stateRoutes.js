import { createState,getStateById, deleteState, exportState, getState, updateState } from "../controller/stateController.js";
import express from 'express';

const router = express.Router();

router.post('/createS', createState);
router.get('/getS', getState);
router.get('/getS/:id', getStateById);
router.get('/export-state', exportState);
router.put('/updateS/:id', updateState);
router.delete('/deleteS/:id', deleteState);

export default router;