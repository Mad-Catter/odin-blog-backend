const prisma = require('../lib/prisma');
const { getJWT } = require('./helpers');
const { body, validationResult, matchedData } = require('express-validator');
const bcrypt = require('bcryptjs');

// Currently I do not know if I want users to be able to be retrieved.
const getUser = async (req, res) => {
	// Prisma will ignore the one that is not used.
	const id = req.params.type === 'id' ? Number(req.params.identifier) : undefined;
	const username = req.params.type === 'username' ? req.params.identifier : undefined;
	const user = await prisma.user.findUnique({
		where: { id, username },
	});
	if (!user) {
		return res.status(404).json({ message: 'Could not find user.' });
	}
	res.status(200).json(user);
};

// Currently there is not a client facing view to update a user and make them an author.  I think that might be okay though if I am imagining this as a company site.

const updateUserValidation = [
	body('username')
		.trim()
		.optional()
		.custom(async (username) => {
			const match = await prisma.user.findUnique({
				where: {
					username,
				},
			});
			if (match && match.username !== username) {
				throw new Error('Username already taken.');
			}
		})
		.withMessage('Username already taken'),
	body('password').trim().isLength({ min: 1 }).optional().withMessage('Invalid password.'),
	body('admin').isBoolean().toBoolean(true).optional().withMessage('Post Author status must be a boolean'),
];
const updateUser = [
	updateUserValidation,
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ message: 'Failed to update user', errors });
		}
		const { username, password, admin } = matchedData(req);
		const hashedPassword = password !== undefined ? await bcrypt.hash(password, 10) : undefined;
		const user = await prisma.user.update({
			where: { id: Number(req.params.id) },
			data: {
				username,
				password: hashedPassword,
				admin,
			},
		});
		res.status(200).json(user);
	},
];

const newUserValidation = [
	body('username')
		.trim()
		.custom(async (username) => {
			const match = await prisma.user.findUnique({
				where: {
					username,
				},
			});
			if (match) {
				throw new Error('Username already taken.');
			}
		})
		.withMessage('Username already taken.'),
	body('password').trim().isLength({ min: 1 }).withMessage('Invalid password.'),
	body('confirmPassword')
		.trim()
		.custom((confirmPassword, { req }) => confirmPassword === req.body.password.trim())
		.withMessage('Password and confirm password do not match.'),
];
const createUser = [
	newUserValidation,
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ message: 'Failed to create user', errors });
		}
		const { username, password } = matchedData(req);
		const hashedPassword = await bcrypt.hash(password, 10);
		const user = await prisma.user.create({
			data: {
				username,
				password: hashedPassword,
			},
		});
		const token = getJWT(user);
		res.status(200).json({ token });
	},
];
const deleteUser = async (req, res) => {
	await prisma.user.delete({
		where: { id: Number(req.params.id) },
	});
	return res.status(204).end();
};

module.exports = {
	getUser,
	updateUser,
	createUser,
	deleteUser,
};
