const express = require("express");
const router = express.Router();
const Account = require("../models/Account");
const Activity = require("../models/Activity");
const { protect } = require("../middleware/auth");

// GET /api/accounts
router.get("/", protect, async (req, res) => {
    try {
        const accounts = await Account.find({ user: req.user._id });
        res.json({ success: true, accounts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST /api/accounts — connect a new account
router.post("/", protect, async (req, res) => {
    try {
        const { platform, handle } = req.body;

        if (!platform || !handle) {
            return res.status(400).json({ success: false, message: "Platform and handle are required" });
        }

        const existing = await Account.findOne({ user: req.user._id, platform });
        if (existing) {
            return res.status(400).json({ success: false, message: `${platform} account already connected` });
        }

        const account = await Account.create({
            user: req.user._id,
            platform,
            handle,
            status: "connected",
        });

        await Activity.create({
            user: req.user._id,
            description: `Connected ${platform} account @${handle}`,
            type: "account_connected",
        });

        res.status(201).json({ success: true, account });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE /api/accounts/:id — disconnect an account
router.delete("/:id", protect, async (req, res) => {
    try {
        const account = await Account.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!account) {
            return res.status(404).json({ success: false, message: "Account not found" });
        }

        await Activity.create({
            user: req.user._id,
            description: `Disconnected ${account.platform} account @${account.handle}`,
            type: "account_disconnected",
        });

        res.json({ success: true, message: "Account disconnected" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
