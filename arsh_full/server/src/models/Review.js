const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        role: { type: String, required: true, trim: true },
        text: { type: String, required: true, maxlength: 500 },
        rating: { type: Number, default: 5, min: 1, max: 5 },
        approved: { type: Boolean, default: true }, // auto approve for now
    },
    { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);