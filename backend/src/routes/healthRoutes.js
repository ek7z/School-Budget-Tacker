import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
    data: {
      service: 'school-canteen-budget-api'
    }
  });
});

export default router;
