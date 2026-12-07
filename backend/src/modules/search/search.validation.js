import { z } from 'zod';

/**
 * Validasi query `GET /api/search`.
 *
 * `q` wajib minimal 2 karakter agar pencarian tidak memicu kueri liar pada
 * setiap ketukan tombol. `limit` membatasi jumlah hasil per kategori agar
 * dropdown header tetap ringkas (maksimum 10).
 */
export const searchQuerySchema = {
  query: z.object({
    q: z
      .string({ message: 'Kata kunci pencarian wajib diisi' })
      .trim()
      .min(2, 'Kata kunci pencarian minimal 2 karakter')
      .max(100, 'Kata kunci pencarian maksimal 100 karakter'),
    limit: z.coerce
      .number()
      .int()
      .min(1, 'Batas hasil minimal 1')
      .max(10, 'Batas hasil maksimal 10')
      .optional(),
  }),
};