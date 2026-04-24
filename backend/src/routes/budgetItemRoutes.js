import { Router } from 'express';
import { destroy, distribute, index, store, update } from '../controllers/budgetItemController.js';

const router = Router();

router.get('/budget-years/:budgetYearId/items', index);
router.post('/budget-years/:budgetYearId/items/distribute-monthly', distribute);
router.post('/budget-categories/:categoryId/items', store);
router.put('/budget-items/:id', update);
router.delete('/budget-items/:id', destroy);

export default router;
