const Issue = require('../models/Issue');

// Add Issue
exports.addIssue = async (req, res) => {
    try {
        const { title, category, description, location, userId } = req.body;

        let status = 'Pending';
        let priority = 'Medium';
        if (title && title.toLowerCase().includes('spam')) status = 'Invalid';
        if (title && title.toLowerCase().includes('high')) priority = 'High';
        else if (title && title.toLowerCase().includes('low')) priority = 'Low';

        const issue = await Issue.create({
            title,
            category,
            description,
            location,
            image: req.file?.path,
            status,
            priority,
            userId: userId || null // null for anonymous
        });

        res.status(201).json(issue);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get All Issues (for authority dashboard)
exports.getIssues = async (req, res) => {
    try {
        const issues = await Issue.find().sort({ createdAt: -1 });
        res.json(issues);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get User Issues (for user dashboard)
exports.getUserIssues = async (req, res) => {
    try {
        const { userId } = req.query;
        if (!userId) return res.status(400).json({ message: "Missing userId" });
        const issues = await Issue.find({ userId }).sort({ createdAt: -1 });
        res.json(issues);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};