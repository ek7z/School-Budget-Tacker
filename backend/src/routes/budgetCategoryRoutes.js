import { Router } from 'express';
import { destroy, index, store, update } from '../controllers/budgetCategoryController.js';

const router = Router();

router.get('/budget-years/:budgetYearId/categories', index);
router.post('/budget-years/:budgetYearId/categories', store);
router.put('/budget-categories/:id', update);
router.delete('/budget-categories/:id', destroy);

export default router;
