const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        platform: {
            type: String,
            enum: ["twitter", "linkedin", "facebook", "instagram"],
            required: true,
        },
        handle: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ["connected", "disconnected", "error"],
            default: "connected",
        },
        accessToken: {
            type: String,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Account", accountSchema);
