import { z } from 'zod';

export const CRM_STATUS_VALUES = [
  'GOOD_LEAD_FOLLOW_UP',
  'DID_NOT_CONNECT',
  'BAD_LEAD',
  'SALE_DONE',
] as const;

export const DATA_SOURCE_VALUES = [
  'leads_on_demand',
  'meridian_tower',
  'eden_park',
  'varah_swamy',
  'sarjapur_plots',
] as const;

export type CrmStatus = (typeof CRM_STATUS_VALUES)[number];
export type DataSource = (typeof DATA_SOURCE_VALUES)[number];

const crmStatusSchema = z
  .union([z.enum(CRM_STATUS_VALUES), z.literal('')])
  .default('');

const dataSourceSchema = z
  .union([z.enum(DATA_SOURCE_VALUES), z.literal('')])
  .default('');

const text = () => z.string().trim().default('');

export const crmRecordSchema = z.object({
  created_at:                   text(),
  name:                         text(),
  email:                        text(),
  country_code:                 text(),
  mobile_without_country_code:  text(),
  company:                      text(),
  city:                         text(),
  state:                        text(),
  country:                      text(),
  lead_owner:                   text(),
  crm_status:                   crmStatusSchema,
  crm_note:                     text(),
  data_source:                  dataSourceSchema,
  possession_time:              text(),
  description:                  text(),
});

export type CrmRecord = z.infer<typeof crmRecordSchema>;

export const CRM_FIELD_ORDER: (keyof CrmRecord)[] = [
  'created_at', 'name', 'email', 'country_code',
  'mobile_without_country_code', 'company', 'city', 'state',
  'country', 'lead_owner', 'crm_status', 'crm_note',
  'data_source', 'possession_time', 'description',
];