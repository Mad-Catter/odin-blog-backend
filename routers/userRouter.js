const { Router } = require('express');
const userRouter = Router();
const userController = require('../controllers/userController');
const { requireAuthor } = require('../controllers/helpers');

userRouter.get('/:id', requireAuthor, userController.getUser);
userRouter.patch('/:id', requireAuthor, userController.updateUser);

userRouter.post('/', userController.createUser);

module.exports = userRouter;
