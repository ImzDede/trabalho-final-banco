import { Router } from "express";
import { UserController } from "./user.controller";
import { validate } from "../middlewares/validateMiddleware";
import { createUserSchema, getAvailableUsersSchema, loginUserSchema, updateProfileSchema, updateUserSchema, userIdSchema, userListSchema, UserTargetIdParamSchema } from "../user/user.schema";
import { authMiddleware, checkAdmin } from "../middlewares/authMiddleware";

const router = Router();
const userController = new UserController();

// Público
router.post('/login', validate(loginUserSchema, 'body'), userController.login);

// Autenticado
router.use(authMiddleware)
router.use(validate(userIdSchema, 'userId'));

router.get('/profile', userController.getProfile);
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);

// Admin
router.use(checkAdmin)

router.get('/available', validate(getAvailableUsersSchema, 'query'), userController.getAvailable);
router.post('/', validate(createUserSchema), userController.create);
router.get('/', validate(userListSchema, 'query'), userController.get);
router.get('/:targetId', validate(UserTargetIdParamSchema, 'params'), userController.getById);
router.put('/:targetId', validate(updateUserSchema), validate(UserTargetIdParamSchema, 'params'), userController.update);

export default router;