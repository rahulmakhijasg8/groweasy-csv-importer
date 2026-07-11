import { Router } from 'express';
import { importCsv } from '../controllers/import.controller';
import { uploadCsv } from '../middleware/upload.middleware';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.post('/import', uploadCsv, asyncHandler(importCsv));

export default router;