import { Router } from 'express';
import { listRoles, recommendations, roleDetails } from '../controllers/careerController.js';

const router = Router();

router.get('/roles', listRoles);
router.get('/roles/:roleId', roleDetails);
router.get('/people/:personId/recommendations', recommendations);

export default router;
