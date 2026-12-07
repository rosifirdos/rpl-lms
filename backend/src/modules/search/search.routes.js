import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware.js';
import { requireRole } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { ROLES } from '../../constants/roles.js';
import { SearchController } from './search.controller.js';
import { searchQuerySchema } from './search.validation.js';

/**
 * Pencarian global lintas data (semua peran).
 *
 * Pemfilteran per peran dilakukan di `SearchService` sehingga satu endpoint
 * dapat dipakai komponen pencarian header tanpa bercabang di klien.
 */
const searchRoutes = Router();

searchRoutes.use(authenticateToken);

searchRoutes.get(
  '/',
  requireRole(ROLES.MAHASISWA, ROLES.DOSEN, ROLES.ADMIN),
  validate(searchQuerySchema),
  SearchController.search
);

export default searchRoutes;