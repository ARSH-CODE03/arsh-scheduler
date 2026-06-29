const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ["post_published", "post_scheduled", "account_connected", "account_disconnected", "post_created"],
            default: "post_created",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);
