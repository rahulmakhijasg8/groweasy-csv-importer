import { CRM_STATUS_VALUES, CrmRecord, DATA_SOURCE_VALUES, crmRecordSchema } from '../schemas/crm.schema';
import { RawRow } from '../types';
import { logger } from '../utils/logger';
import { callGemini } from './gemini.service';

// ─── Prompt ──────────────────────────────────────────────────────────────────

function buildPrompt(headers: string[], rows: RawRow[]): string {
  return `
You are a CRM data extraction assistant. Your job is to map arbitrary CSV data into a fixed CRM schema.

## Target CRM Schema
Extract these fields from each record:
- created_at: Lead creation date. Must be parseable by JavaScript new Date(). Convert any date format you find.
- name: Full name of the lead
- email: Primary email address only
- country_code: Country dial code (e.g. +91, +1)
- mobile_without_country_code: Mobile number WITHOUT the country code
- company: Company or organisation name
- city: City
- state: State or province
- country: Country name
- lead_owner: The person/email responsible for this lead
- crm_status: Lead status — MUST be one of: ${CRM_STATUS_VALUES.join(', ')}. If unclear or not present, leave blank.
- crm_note: Notes, remarks, follow-up info, extra emails, extra phone numbers, anything that doesn't fit another field
- data_source: Source of the lead — MUST be one of: ${DATA_SOURCE_VALUES.join(', ')}. If nothing matches confidently, leave blank.
- possession_time: Property possession time (real estate context)
- description: Any additional description

## Strict Rules
1. crm_status must be exactly one of [${CRM_STATUS_VALUES.join(', ')}] or empty string "".
2. data_source must be exactly one of [${DATA_SOURCE_VALUES.join(', ')}] or empty string "".
3. If a record has MULTIPLE emails: put the first in email field, append the rest to crm_note.
4. If a record has MULTIPLE phone numbers: put the first in mobile_without_country_code, append the rest to crm_note.
5. Strip the country code from mobile numbers. E.g. if you see +919876543210, country_code="+91", mobile_without_country_code="9876543210".
6. If a record has NO email AND NO mobile number, set skip=true.
7. Do NOT add line breaks inside field values. If you must, escape them as \\n.
8. Map column names intelligently — columns may have different names across CSV sources. Use context clues.

## Input CSV Headers
${headers.join(', ')}

## Records to Process
${JSON.stringify(rows, null, 2)}

## Output Format
Return ONLY a valid JSON array. No explanation, no markdown, no code fences. Each element must have all 15 CRM fields plus a "skip" boolean:

[
  {
    "skip": false,
    "created_at": "",
    "name": "",
    "email": "",
    "country_code": "",
    "mobile_without_country_code": "",
    "company": "",
    "city": "",
    "state": "",
    "country": "",
    "lead_owner": "",
    "crm_status": "",
    "crm_note": "",
    "data_source": "",
    "possession_time": "",
    "description": ""
  }
]

Return exactly ${rows.length} objects in the array, one per input record, in the same order.
`.trim();
}

// ─── Post-AI validation ───────────────────────────────────────────────────────

/**
 * After the LLM responds we enforce the hard rules in code.
 * We never trust the model to stay inside enum whitelists on its own.
 */
function validateAndClean(raw: unknown): { record: CrmRecord; skip: boolean; reason?: string } {
  if (typeof raw !== 'object' || raw === null) {
    return { record: crmRecordSchema.parse({}), skip: true, reason: 'AI returned non-object' };
  }

  const obj = raw as Record<string, unknown>;
  const shouldSkip = obj['skip'] === true;

  // Strip the skip field before parsing through Zod
  const { skip: _skip, ...rest } = obj;
  void _skip;

  const parsed = crmRecordSchema.safeParse(rest);
  if (!parsed.success) {
    // Zod failed — try with empty defaults rather than skipping
    const fallback = crmRecordSchema.parse({});
    return { record: fallback, skip: true, reason: 'Schema validation failed' };
  }

  const record = parsed.data;

  // Hard rule: skip if no email AND no mobile
  if (!record.email && !record.mobile_without_country_code) {
    return { record, skip: true, reason: 'No email and no mobile number' };
  }

  // Hard rule: crm_status must be whitelisted or blank
  if (record.crm_status && !(CRM_STATUS_VALUES as readonly string[]).includes(record.crm_status)) {
    record.crm_status = '';
  }

  // Hard rule: data_source must be whitelisted or blank
  if (record.data_source && !(DATA_SOURCE_VALUES as readonly string[]).includes(record.data_source)) {
    record.data_source = '';
  }

  // Hard rule: created_at must be a valid date
  if (record.created_at && isNaN(new Date(record.created_at).getTime())) {
    record.created_at = '';
  }

  return { record, skip: shouldSkip && !record.email && !record.mobile_without_country_code };
}

// ─── Retry helper ─────────────────────────────────────────────────────────────

async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 2000,
): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) throw err;
      logger.warn(`Attempt ${attempt} failed, retrying in ${delayMs}ms...`, err);
      await new Promise((r) => setTimeout(r, delayMs * attempt)); // exponential backoff
    }
  }
  throw new Error('Unreachable');
}

// ─── Batch processor ──────────────────────────────────────────────────────────

export interface BatchResult {
  records: CrmRecord[];
  skipped: Array<{ rowIndex: number; reason: string; raw: RawRow }>;
}

export async function extractBatch(
  headers: string[],
  rows: RawRow[],
  startIndex: number,
): Promise<BatchResult> {
  const prompt = buildPrompt(headers, rows);

  const rawText = await withRetry(() => callGemini(prompt));

  // Strip markdown fences if model ignores the instruction
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/, '')
    .trim();

  let parsed: unknown[];
  try {
    parsed = JSON.parse(cleaned) as unknown[];
  } catch {
    logger.error('Failed to parse Gemini JSON response', cleaned.slice(0, 300));
    throw new Error('AI returned invalid JSON');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('AI response was not a JSON array');
  }

  const records: CrmRecord[] = [];
  const skipped: BatchResult['skipped'] = [];

  parsed.forEach((item, i) => {
    const rowIndex = startIndex + i + 1;
    const { record, skip, reason } = validateAndClean(item);

    if (skip) {
      skipped.push({ rowIndex, reason: reason ?? 'Marked skip by AI', raw: rows[i] ?? {} });
    } else {
      records.push(record);
    }
  });

  return { records, skipped };
}