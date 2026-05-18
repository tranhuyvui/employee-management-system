import { Router } from "express";
import { validateLogin } from '../middleware/validateAuth';
import { loginController, getCurrentUserController, refreshAccessTokenController, changeFirstPasswordController } from '../controller/auth';
import { validateRequest } from "../middleware/validateRequest";
import { authMiddleware } from "../middleware/auth";

const router = Router();

router.post('/login', validateLogin, validateRequest, loginController);
router.get('/me', authMiddleware, getCurrentUserController);
router.post('/refresh-token', refreshAccessTokenController)
router.post('/change-first-password', authMiddleware, changeFirstPasswordController)
export default router;