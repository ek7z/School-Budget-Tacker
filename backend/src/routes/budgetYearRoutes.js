import { Router } from 'express';
import { destroy, exportExcel, exportPdf, index, show, store, update, updateStatus } from '../controllers/budgetYearController.js';

const router = Router();

router.get('/', index);
router.post('/', store);
router.get('/:id/export/excel', exportExcel);
router.get('/:id/export/pdf', exportPdf);
router.get('/:id', show);
router.put('/:id', update);
router.patch('/:id/status', updateStatus);
router.delete('/:id', destroy);

export default router;
