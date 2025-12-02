const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Post, User } = require('../models');
const router = express.Router();


const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, 
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            cb(null, true);
        } else {
            console.error(`Недопустимый тип файла: ${file.originalname}, MIME: ${file.mimetype}`);
            cb(new Error('Недопустимый тип файла. Поддерживаемые типы: jpeg, jpg, png, gif, pdf, doc, docx, txt.'));
        }
    }
});

router.post('/', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'file', maxCount: 1 }]), async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = req.session.user.id;
        let imagePath = null, filePath = null, fileType = 'other';

        if (req.files) {
            if (req.files.image) {
                console.log('Загруженное изображение:', req.files.image[0]);
                imagePath = '/uploads/' + req.files.image[0].filename;
            }
            if (req.files.file) {
                console.log('Загруженный файл:', req.files.file[0]);
                filePath = '/uploads/' + req.files.file[0].filename;
                const fileExt = path.extname(req.files.file[0].originalname).toLowerCase();
                fileType = ['.jpg', '.jpeg', '.png', '.gif'].includes(fileExt) ? 'image' :
                    ['.pdf', '.doc', '.docx', '.txt'].includes(fileExt) ? 'document' : 'other';
            }
        }

        const post = await Post.create({ title, content, image: imagePath, file: filePath, fileType, userId });
        res.redirect('/api');
    } catch (error) {
        console.error('Ошибка создания поста:', error);
        res.status(500).send('Ошибка создания поста. Поддерживаемые типы файлов: jpeg, jpg, png, gif, pdf, doc, docx, txt.');
    }
});

module.exports = router;