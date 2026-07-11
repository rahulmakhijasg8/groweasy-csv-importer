import { Request, Response } from 'express';
import { AppError } from '../middleware/error.middleware';
import { parseCsvAndExtract } from '../services/csv-parser.service';

export async function importCsv(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new AppError(400, 'No CSV file uploaded. Expected multipart field "file"');
  }

  const result = await parseCsvAndExtract(req.file.buffer);
  res.status(200).json(result);
}