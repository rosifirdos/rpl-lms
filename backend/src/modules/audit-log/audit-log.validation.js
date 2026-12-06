import { z } from 'zod';
import { parseDateRangeBoundary, resolveDateRange } from '../../utils/dateRange.js';

/**
 * Penjaga rentang tanggal: tolak `awal > akhir` setelah alias `from`/`to`
 * diresolusi (nama kanonik `startDate`/`endDate` tetap diprioritaskan).
 *
 * @param {import('zod').ZodObject<any>} schema skema query audit
 * @returns {import('zod').ZodEffects<any>} skema dengan validasi rentang
 */
function withDateRangeValidation(schema) {
  return schema.superRefine((value, ctx) => {
    const { start, end } = resolveDateRange(value);
    if (!start || !end) return;

    const startAt = parseDateRangeBoundary(start);
    const endAt = parseDateRangeBoundary(end, { endOfDay: true });
    if (!startAt || !endAt) return;
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) return;

    if (startAt > endAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [value.startDate ? 'startDate' : 'from'],
        message: 'Rentang tanggal tidak valid: tanggal awal tidak boleh melewati tanggal akhir',
      });
    }
  });
}

export const auditLogQuerySchema = {
  query: withDateRangeValidation(z.object({
    page: z.coerce
      .number({ invalid_type_error: 'Halaman (page) harus berupa angka' })
      .int({ message: 'Halaman (page) harus bilangan bulat' })
      .positive({ message: 'Halaman (page) harus lebih besar dari 0' })
      .optional()
      .default(1),
    limit: z.coerce
      .number({ invalid_type_error: 'Limit harus berupa angka' })
      .int({ message: 'Limit harus bilangan bulat' })
      .min(1, { message: 'Limit harus bernilai antara 1 hingga 100' })
      .max(100, { message: 'Limit harus bernilai antara 1 hingga 100' })
      .optional()
      .default(20),
    action: z.string().trim().optional(),
    entity: z.string().trim().optional(),
    userId: z.string().uuid({ message: 'Format userId harus UUID valid' }).optional(),
    user_id: z.string().uuid({ message: 'Format user_id harus UUID valid' }).optional(),
    startDate: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format startDate harus tanggal yang valid',
      }),
    endDate: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format endDate harus tanggal yang valid',
      }),
    from: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format from harus tanggal yang valid',
      }),
    to: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format to harus tanggal yang valid',
      }),
    search: z.string().trim().optional(),
    sortBy: z.enum(['created_at', 'waktu', 'action', 'entity']).optional().default('created_at'),
    sortOrder: z.enum(['asc', 'desc', 'ASC', 'DESC']).optional().default('desc'),
  })),
};

export const auditLogIdParamSchema = {
  params: z.object({
    id: z.string().uuid({ message: 'Format ID jejak audit harus UUID valid' }),
  }),
};

/**
 * Filter ekspor audit (FR-058, MVP 5 Fase 4).
 *
 * Memakai filter yang sama dengan daftar audit; `page`/`limit` tetap diterima
 * agar klien dapat memakai kembali query daftar, tetapi ekspor selalu
 * mengambil maksimal `AUDIT_LOG_EXPORT_ROW_LIMIT` baris.
 */
export const auditLogExportQuerySchema = {
  query: withDateRangeValidation(z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    action: z.string().trim().optional(),
    entity: z.string().trim().optional(),
    userId: z.string().uuid({ message: 'Format userId harus UUID valid' }).optional(),
    user_id: z.string().uuid({ message: 'Format user_id harus UUID valid' }).optional(),
    startDate: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format startDate harus tanggal yang valid',
      }),
    endDate: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format endDate harus tanggal yang valid',
      }),
    from: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format from harus tanggal yang valid',
      }),
    to: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: 'Format to harus tanggal yang valid',
      }),
    search: z.string().trim().optional(),
    sortBy: z.enum(['created_at', 'waktu', 'action', 'entity']).optional().default('created_at'),
    sortOrder: z.enum(['asc', 'desc', 'ASC', 'DESC']).optional().default('desc'),
    format: z
      .enum(['csv'], { message: "Format ekspor audit harus 'csv'" })
      .optional()
      .default('csv'),
  })),
};
