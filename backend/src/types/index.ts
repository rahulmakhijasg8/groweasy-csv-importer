import { CrmRecord } from '../schemas/crm.schema';

export type RawRow = Record<string, unknown>;

export interface SkippedRecord {
  rowIndex: number;   // 1-based, excluding header
  reason: string;
  raw: RawRow;
}

export interface ImportResult {
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  records: CrmRecord[];
  skipped: SkippedRecord[];
}