const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const Activity = require("../models/Activity");
const { protect } = require("../middleware/auth");

// GET /api/posts — get all posts for logged-in user
router.get("/", protect, async (req, res) => {
    try {
        const { status } = req.query;
        const filter = { user: req.user._id };
        if (status) filter.status = status;

        const posts = await Post.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, posts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST /api/posts — create a new post
router.post("/", protect, async (req, res) => {
    try {
        const { content, platforms, status, scheduledFor, mediaUrl, mediaType } = req.body;

        if (!content || !platforms || platforms.length === 0) {
            return res.status(400).json({ success: false, message: "Content and at least one platform are required" });
        }

        const post = await Post.create({
            user: req.user._id,
            content,
            platforms,
            status: status || "draft",
            scheduledFor: scheduledFor || null,
            mediaUrl: mediaUrl || null,
            mediaType: mediaType || null,
        });

        // Log activity
        await Activity.create({
            user: req.user._id,
            description: `New post created for ${platforms.join(", ")}`,
            type: "post_created",
        });

        res.status(201).json({ success: true, post });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// PUT /api/posts/:id — update a post
router.put("/:id", protect, async (req, res) => {
    try {
        const post = await Post.findOne({ _id: req.params.id, user: req.user._id });
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        const { content, platforms, status, scheduledFor } = req.body;
        if (content) post.content = content;
        if (platforms) post.platforms = platforms;
        if (status) post.status = status;
        if (scheduledFor) post.scheduledFor = scheduledFor;

        await post.save();

        if (status === "scheduled") {
            await Activity.create({
                user: req.user._id,
                description: `Post scheduled for ${new Date(scheduledFor).toLocaleString("en-IN")}`,
                type: "post_scheduled",
            });
        }

        res.json({ success: true, post });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE /api/posts/:id — delete a post
router.delete("/:id", protect, async (req, res) => {
    try {
        const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }
        res.json({ success: true, message: "Post deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET /api/posts/stats — dashboard stats
router.get("/stats/summary", protect, async (req, res) => {
    try {
        const userId = req.user._id;

        const [scheduled, published, draft] = await Promise.all([
            Post.countDocuments({ user: userId, status: "scheduled" }),
            Post.countDocuments({ user: userId, status: "published" }),
            Post.countDocuments({ user: userId, status: "draft" }),
        ]);

        res.json({ success: true, stats: { scheduled, published, draft, total: scheduled + published + draft } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
