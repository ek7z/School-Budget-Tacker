import { Router } from 'express';
import { show, update } from '../controllers/settingsController.js';

const router = Router();

router.get('/settings', show);
router.put('/settings', update);

export default router;
