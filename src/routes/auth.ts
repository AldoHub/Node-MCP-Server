import { Router } from 'express';
import { authController } from '../controllers/authController';

const router = Router();

router.get('/login', authController.getLogin);
router.get('/callback', authController.getCallback);
router.get('/logout', authController.getLogout);

export default router;