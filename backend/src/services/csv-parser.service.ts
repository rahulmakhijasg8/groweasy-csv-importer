import Papa from 'papaparse';
import { env } from '../config/env';
import { ImportResult, RawRow } from '../types';
import { logger } from '../utils/logger';
import { extractBatch } from './ai-extractor.service';

export async function parseCsvAndExtract(fileBuffer: Buffer): Promise<ImportResult> {
  // 1. Parse the CSV in memory
  const csvText = fileBuffer.toString('utf-8');

  const { data, errors, meta } = Papa.parse<RawRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (errors.length > 0) {
    logger.warn('CSV parse warnings', errors.slice(0, 5));
  }

  const headers = meta.fields ?? Object.keys(data[0] ?? {});
  const rows = data as RawRow[];

  logger.info(`CSV parsed: ${rows.length} rows, headers: [${headers.join(', ')}]`);

  // 2. Split into batches and call AI
  const batchSize = env.AI_BATCH_SIZE;
  const allRecords: ImportResult['records'] = [];
  const allSkipped: ImportResult['skipped'] = [];

  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const batchNumber = Math.floor(i / batchSize) + 1;
    const totalBatches = Math.ceil(rows.length / batchSize);

    logger.info(`Processing batch ${batchNumber}/${totalBatches} (${batch.length} rows)`);

    const { records, skipped } = await extractBatch(headers, batch, i);
    allRecords.push(...records);
    allSkipped.push(...skipped);
  }

  const result: ImportResult = {
    totalRows: rows.length,
    totalImported: allRecords.length,
    totalSkipped: allSkipped.length,
    records: allRecords,
    skipped: allSkipped,
  };

  logger.info(`Import complete`, {
    totalRows: result.totalRows,
    imported: result.totalImported,
    skipped: result.totalSkipped,
  });

  return result;
}