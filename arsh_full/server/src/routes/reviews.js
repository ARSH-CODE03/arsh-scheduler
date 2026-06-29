const express = require("express");
const router = express.Router();
const Review = require("../models/Review");

// GET /api/reviews — public, get all approved reviews
router.get("/", async (req, res) => {
    try {
     const reviews = await Review.find({ approved: true, rating: { $gte: 4 } })
            .sort({ createdAt: -1 })
            .limit(6);
        res.json({ success: true, reviews });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to fetch reviews" });
    }
});

// POST /api/reviews — public, submit a new review
router.post("/", async (req, res) => {
    try {
        const { name, role, text, rating } = req.body;
        if (!name || !role || !text) {
            return res.status(400).json({ success: false, message: "Name, role and review are required" });
        }
        const review = await Review.create({ name, role, text, rating: rating || 5 });
        res.json({ success: true, review });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to submit review" });
    }
});

module.exports = router;