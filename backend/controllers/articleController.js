const Article = require('../models/Article');
const AppError = require('../utils/AppError');

exports.uploadMedia = (req, res, next) => {
    if (!req.file) return next(new AppError('No file uploaded', 400));
    res.json({ url: `http://localhost:5000/uploads/${req.file.filename}` });
};

exports.createArticle = async (req, res, next) => {
    try {
        const { title, category, contentBlocks } = req.body;
        const article = new Article({
            title,
            category,
            contentBlocks,
            createdBy: req.user.user.id
        });
        await article.save();
        res.status(201).json(article);
    } catch (err) {
        next(err);
    }
};

exports.getArticles = async (req, res, next) => {
    try {
        const { category, search, teacherId } = req.query;
        let query = {};
        if (category) query.category = category;
        if (search) query.title = { $regex: search, $options: 'i' };
        if (teacherId) query.createdBy = teacherId;

        const articles = await Article.find(query).populate('createdBy', 'name');
        res.json(articles);
    } catch (err) {
        next(err);
    }
};

exports.getArticleById = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id).populate('createdBy', 'name');
        if (!article) return next(new AppError('Article not found', 404));
        res.json(article);
    } catch (err) {
        next(err);
    }
};

exports.updateArticle = async (req, res, next) => {
    try {
        const { title, category, contentBlocks } = req.body;
        const article = await Article.findById(req.params.id);

        if (!article) return next(new AppError('Article not found', 404));

        // Check if the user is the creator of the article
        if (article.createdBy.toString() !== req.user.user.id) {
            return next(new AppError('You are not authorized to update this article', 403));
        }

        article.title = title || article.title;
        article.category = category || article.category;
        article.contentBlocks = contentBlocks || article.contentBlocks;
        article.updatedAt = Date.now();

        await article.save();
        res.json(article);
    } catch (err) {
        next(err);
    }
};

exports.deleteArticle = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) return next(new AppError('Article not found', 404));

        // Check if the user is the creator of the article
        if (article.createdBy.toString() !== req.user.user.id) {
            return next(new AppError('You are not authorized to delete this article', 403));
        }

        await article.deleteOne();
        res.json({ message: 'Article deleted successfully' });
    } catch (err) {
        next(err);
    }
};
