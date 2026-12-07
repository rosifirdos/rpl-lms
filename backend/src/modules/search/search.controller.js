import { apiResponse } from '../../utils/apiResponse.js';
import { SearchService } from './search.service.js';

export class SearchController {
  /**
   * `GET /api/search?q=...&limit=...`
   *
   * Hasil dibatasi per peran di dalam `SearchService`; controller hanya
   * meneruskan query tervalidasi dan membungkus envelope standar.
   */
  static async search(req, res, next) {
    try {
      const { q, limit } = req.query;
      const data = await SearchService.search(req.user, { q, limit });
      return apiResponse.success(res, {
        message: 'Hasil pencarian berhasil diambil',
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
}