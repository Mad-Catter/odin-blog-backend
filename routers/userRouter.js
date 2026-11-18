const { Router } = require('express');
const userRouter = Router();
const userController = require('../controllers/userController');
const { requireAdmin } = require('../controllers/helpers');

userRouter.get('/:identifier/:type', requireAdmin, userController.getUser);
userRouter.patch('/:id', requireAdmin, userController.updateUser);

userRouter.post('/', userController.createUser);
userRouter.delete('/:id', requireAdmin, userController.deleteUser);

module.exports = userRouter;
