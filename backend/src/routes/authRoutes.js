import { Router } from 'express';
import { changePassword, login, me, updateProfile } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authenticate.js';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, me);
router.put('/me', authenticate, updateProfile);
router.put('/password', authenticate, changePassword);

export default router;
