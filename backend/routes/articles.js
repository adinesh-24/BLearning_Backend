const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const verifyToken = require('../middleware/verifyToken');
const roleMiddleware = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');

// Media Upload Route
router.post('/upload', verifyToken, roleMiddleware('Teacher'), upload.single('file'), articleController.uploadMedia);

// Create Article (Teacher only)
router.post('/', verifyToken, roleMiddleware('Teacher'), articleController.createArticle);

// Get all articles (with filters)
router.get('/', verifyToken, articleController.getArticles);

// Get single article
router.get('/:id', verifyToken, articleController.getArticleById);

// Update Article (Teacher only)
router.put('/:id', verifyToken, roleMiddleware('Teacher'), articleController.updateArticle);

// Delete Article (Teacher only)
router.delete('/:id', verifyToken, roleMiddleware('Teacher'), articleController.deleteArticle);

module.exports = router;
