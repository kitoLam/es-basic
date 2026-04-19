import { Router } from 'express';
import userController from '../controllers/user.controller';
import { validateBody } from '../middlewares/validator.middleware';
import { CreateUserDtoSchema } from '../schema/user/user.request';


const router = Router();

// Endpoint to get list of users
router.get('/', userController.getUsers);
router.post('/', validateBody(CreateUserDtoSchema), userController.createUser);
export default router;