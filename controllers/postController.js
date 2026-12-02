const { body, matchedData, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
// Posts should maybe include a few comments to get started
const getMultiplePosts = async (req, res) => {
	const start = req.query.page || 0;
	const take = req.query.take === 'max' ? undefined : 10;
	const posts = await prisma.post.findMany({
		where: {
			published: true,
		},
		orderBy: {
			publishedDate: 'desc',
		},

		skip: Number(start) * 10,
		take,
	});
	if (posts) {
		return res.status(200).json(posts);
	} else {
		return res.status(404);
	}
};

const getPost = async (req, res) => {
	const post = await prisma.post.findUnique({
		where: { id: Number(req.params.postId) },
		include: {
			comments: {
				include: {
					author: {
						select: { username: true },
					},
				},
				orderBy: {
					uploadDate: 'desc',
				},
			},
		},
	});
	if (post) {
		return res.status(200).json(post);
	} else {
		return res.status(404);
	}
};
const getMultiplePostsAdmin = async (req, res) => {
	const publishedStatus = req.query.published === 'true' ? true : req.query.published === 'false' ? false : undefined;
	const start = req.query.page || 0;
	const take = req.query.take === 'max' ? undefined : 10;

	const userId = req.query.usedId;
	const posts = await prisma.post.findMany({
		where: {
			published: publishedStatus,
			userId,
		},
		include: {
			author: true,
		},
		skip: Number(start) * 10,
		take,
	});
	if (posts) {
		return res.status(200).json(posts);
	} else {
		return res.status(404);
	}
};

// I might be able to get rid of this as getMultiplPostsAdmin is going to be taking over its function
const getMultiplePostsByUser = async (req, res) => {
	const publishedStatus = req.query.published === 'true' ? true : req.query.published === 'false' ? false : undefined;
	const start = req.query.page || 0;
	const take = req.query.take === 'max' ? undefined : 10;

	const userId = req.params.usedId;
	const posts = await prisma.post.findMany({
		where: {
			published: publishedStatus,
			userId,
		},
		skip: Number(start) * 10,
		take,
	});
	if (posts) {
		return res.status(200).json(posts);
	} else {
		return res.status(404);
	}
};

const createPostValidation = [
	body('title').trim().isLength({ min: 1 }).withMessage('Invalid title length.'),
	body('content').trim().isLength({ min: 1 }).withMessage('Invalid content length.'),
	body('published').toBoolean().optional(),
];

const createPost = [
	createPostValidation,
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ message: 'Failed to create post', errors });
		}
		const { title, content, published } = matchedData(req);
		const post = await prisma.post.create({
			data: {
				title,
				content,
				published,
				publishedDate: published ? new Date() : null,
				authorId: Number(req.user.id),
			},
		});
		res.status(200).json(post);
	},
];
const updatePostValidation = [
	body('title').trim().isLength({ min: 1 }).optional().withMessage('Invalid title length.'),
	body('content').trim().isLength({ min: 1 }).optional().withMessage('Invalid content length.'),
	body('published').toBoolean().optional(),
	body('publicUpdate').toBoolean().optional(),
];
const updatePost = [
	updatePostValidation,
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ message: 'Failed to update post', errors });
		}
		const originalPost = await prisma.post.findUnique({
			where: { id: Number(req.params.postId) },
		});
		const { title, content, published, publicUpdate } = matchedData(req);
		const post = await prisma.post.update({
			where: { id: Number(req.params.postId) },
			data: {
				title,
				content,
				published,
				publishedDate: published && !originalPost.publishedDate ? new Date() : undefined,
				lastPublicUpdate: publicUpdate ? new Date() : undefined,
			},
		});
		res.status(200).json(post);
	},
];

const deletePost = async (req, res) => {
	try {
		await prisma.post.delete({
			where: { id: Number(req.params.postId) },
		});
		res.status(204).end();
	} catch (err) {
		res.status(400).json({ message: err });
	}
};

module.exports = {
	getMultiplePosts,
	getPost,
	getMultiplePostsByUser,
	getMultiplePostsAdmin,
	createPost,
	updatePost,
	deletePost,
};
