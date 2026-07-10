import { Router } from 'express';
import { importCsv } from '../controllers/import.controller.js';
import { uploadCsv } from '../middleware/upload.js';

const router = Router();

router.post('/import', uploadCsv, importCsv);

export default router;
