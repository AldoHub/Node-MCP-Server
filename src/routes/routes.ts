import { Router } from 'express';
import { appController } from '../controllers/appController';

const router = Router();

router.get('/', appController.getHome);

export default router;