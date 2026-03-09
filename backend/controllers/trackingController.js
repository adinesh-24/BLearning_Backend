const Analytics = require('../models/Analytics');
const Article = require('../models/Article');
const Highlight = require('../models/Highlight');

exports.trackView = async (req, res, next) => {
    try {
        const { articleId, duration } = req.body;
        const today = new Date().setHours(0, 0, 0, 0);

        let analytic = await Analytics.findOne({
            studentId: req.user.user.id,
            articleId,
            date: new Date(today)
        });

        if (analytic) {
            analytic.duration += Number(duration || 0);
            analytic.views += 1;
            await analytic.save();
        } else {
            analytic = new Analytics({
                studentId: req.user.user.id,
                articleId,
                duration: Number(duration || 0),
                views: 1,
                date: new Date(today)
            });
            await analytic.save();
        }

        res.json(analytic);
    } catch (err) {
        next(err);
    }
};

exports.saveHighlight = async (req, res, next) => {
    try {
        const { articleId, text } = req.body;
        const highlight = new Highlight({
            studentId: req.user.user.id,
            articleId,
            text
        });
        await highlight.save();
        res.status(201).json(highlight);
    } catch (err) {
        next(err);
    }
};

exports.getAnalytics = async (req, res, next) => {
    try {
        if (req.user.user.role === 'Teacher') {
            const articles = await Article.find({ createdBy: req.user.user.id });
            const articleIds = articles.map(a => a._id);

            const analytics = await Analytics.find({ articleId: { $in: articleIds } });

            const categoryData = {};
            articles.forEach(a => {
                if (!categoryData[a.category]) {
                    categoryData[a.category] = { articles: 0, views: 0 };
                }
                categoryData[a.category].articles += 1;
            });

            analytics.forEach(an => {
                const article = articles.find(a => a._id.toString() === an.articleId.toString());
                if (article) {
                    categoryData[article.category].views += an.views;
                }
            });

            const barChart = {
                labels: Object.keys(categoryData),
                articlesCount: Object.values(categoryData).map(d => d.articles),
                viewsCount: Object.values(categoryData).map(d => d.views)
            };

            // 2. Pie Chart: Category Distribution (Article count)
            const pieChart = {
                labels: Object.keys(categoryData),
                data: Object.values(categoryData).map(d => d.articles)
            };

            // 3. Line Chart: Daily Engagement Trends (Last 7 days)
            const last7Days = [];
            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setHours(0, 0, 0, 0);
                date.setDate(date.getDate() - i);
                last7Days.push(date.getTime());
            }

            const lineChart = {
                labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })),
                data: last7Days.map(d => {
                    return analytics
                        .filter(an => an.date && an.date.getTime() === d)
                        .reduce((sum, an) => sum + an.views, 0);
                })
            };

            res.json({
                barChart,
                pieChart,
                lineChart,
                totalArticles: articles.length,
                totalViews: analytics.reduce((sum, an) => sum + an.views, 0)
            });
        } else {
            // Student stats (unchanged logic, just ensuring consistency)
            const analytics = await Analytics.find({ studentId: req.user.user.id }).populate('articleId');
            const highlights = await Highlight.find({ studentId: req.user.user.id }).populate('articleId');

            const categoryTime = {};
            const categoryArticles = {};
            analytics.forEach(an => {
                if (an.articleId) {
                    const cat = an.articleId.category;
                    categoryTime[cat] = (categoryTime[cat] || 0) + an.duration;
                    // Count unique articles per category
                    if (!categoryArticles[cat]) categoryArticles[cat] = new Set();
                    categoryArticles[cat].add(an.articleId._id.toString());
                }
            });

            // Convert Sets to counts
            const categoryArticlesCount = {};
            for (const cat in categoryArticles) {
                categoryArticlesCount[cat] = categoryArticles[cat].size;
            }

            res.json({
                categoryTime,
                categoryArticles: categoryArticlesCount,
                readArticles: analytics.length,
                highlights
            });
        }
    } catch (err) {
        next(err);
    }
};
