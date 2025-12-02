const express = require('express');
const authRoutes = require('./auth');
const postRoutes = require('./posts');
const { User, Post } = require('../models');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const posts = await Post.findAll({
            include: [{
                model: User,
                attributes: ['id', 'username', 'avatar']
            }],
            order: [['createdAt', 'DESC']],
            where: { isPublished: true }
        });
        res.render('index', { posts, user: req.session.user });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка загрузки постов' });
    }
});

router.get('/create-post', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/api/auth');
    }
    res.render('create-post', { user: req.session.user });
});

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);

module.exports = router;