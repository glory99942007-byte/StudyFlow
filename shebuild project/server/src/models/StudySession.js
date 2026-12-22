const mongoose = require("mongoose");

const studySessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subject: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    topic: { type: String, trim: true, maxlength: 120, default: "" },
    studyDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    duration: { type: Number, required: true, min: 5, max: 720 },
    reminderTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
  },
  { timestamps: true },
);

studySessionSchema.index({ user: 1, studyDate: 1, reminderTime: 1 });

module.exports = mongoose.model("StudySession", studySessionSchema);
