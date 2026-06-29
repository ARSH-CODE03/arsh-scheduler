const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const User = require("../models/User");
const Activity = require("../models/Activity");

// GET /api/stats — public route, no auth needed
router.get("/", async (req, res) => {
    try {
        const [totalUsers, totalPublished, totalScheduled, recentActivities] = await Promise.all([
            User.countDocuments(),
            Post.countDocuments({ status: "published" }),
            Post.countDocuments({ status: "scheduled" }),
            Activity.find().sort({ createdAt: -1 }).limit(3).select("description createdAt"),
        ]);

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalPublished,
                totalScheduled,
                platforms: 4,
            },
            recentActivities,
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to fetch stats" });
    }
});

module.exports = router;