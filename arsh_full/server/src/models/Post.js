const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: [true, "Content is required"],
            maxlength: 5000,
        },
        platforms: {
            type: [String],
            enum: ["twitter", "linkedin", "facebook", "instagram"],
            required: true,
        },
        status: {
            type: String,
            enum: ["draft", "scheduled", "published", "failed"],
            default: "draft",
        },
        scheduledFor: {
            type: Date,
        },
        mediaUrl: {
            type: String,
        },
        mediaType: {
            type: String,
            enum: ["image", "video", null],
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
