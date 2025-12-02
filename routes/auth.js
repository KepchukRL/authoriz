const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const router = express.Router();

router.get('/', (req, res) => {
    res.render('auth', { error: null, user: req.session.user });
});

router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.render('auth', { error: 'Пользователь с таким email уже существует', user: null });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ username, email, password: hashedPassword });
        req.session.user = { id: user.id, username: user.username, email: user.email };
        res.redirect('/api');
    } catch (error) {
        res.status(500).render('auth', { error: 'Ошибка регистрации', user: null });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.render('auth', { error: 'Неверный email или пароль', user: null });
        }
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.render('auth', { error: 'Неверный email или пароль', user: null });
        }
        req.session.user = { id: user.id, username: user.username, email: user.email };
        res.redirect('/api');
    } catch (error) {
        res.status(500).render('auth', { error: 'Ошибка входа', user: null });
    }
});

router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/api/auth');
});

module.exports = router;