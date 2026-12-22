const express = require("express");
const mongoose = require("mongoose");
const StudySession = require("../models/StudySession");
const requireAuth = require("../middleware/auth");

const router = express.Router();
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

function validDate(value) {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateSession(body, partial = false) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) return ["Request body must be a JSON object."];
  const required = (key) => !partial || Object.prototype.hasOwnProperty.call(body, key);
  if (required("subject") && (typeof body.subject !== "string" || body.subject.trim().length < 2 || body.subject.trim().length > 80)) errors.push("Subject must be between 2 and 80 characters.");
  if (required("topic") && body.topic !== undefined && (typeof body.topic !== "string" || body.topic.length > 120)) errors.push("Topic must be 120 characters or fewer.");
  if (required("studyDate") && !validDate(body.studyDate)) errors.push("Study date must be a valid date in YYYY-MM-DD format.");
  if (required("reminderTime") && (typeof body.reminderTime !== "string" || !timePattern.test(body.reminderTime))) errors.push("Reminder time must use HH:MM 24-hour format.");
  if (required("duration") && (!Number.isInteger(body.duration) || body.duration < 5 || body.duration > 720)) errors.push("Duration must be a whole number between 5 and 720 minutes.");
  if (Object.prototype.hasOwnProperty.call(body, "status") && !["Pending", "Completed"].includes(body.status)) errors.push("Status must be Pending or Completed.");
  return errors;
}

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const errors = validateSession(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const { subject, topic, studyDate, duration, reminderTime, status } = req.body;
    const session = await StudySession.create({ subject, topic, studyDate, duration, reminderTime, status, user: req.userId });
    return res.status(201).json({ session });
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.studyDate !== undefined) {
      if (!validDate(req.query.studyDate)) return res.status(400).json({ message: "Study date filter must be a valid YYYY-MM-DD date." });
      filter.studyDate = req.query.studyDate;
    }
    const sessions = await StudySession.find(filter).sort({ studyDate: 1, reminderTime: 1, createdAt: 1 });
    return res.json({ sessions });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid session ID." });
    const session = await StudySession.findOne({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ session });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid session ID." });
    const allowed = ["subject", "topic", "studyDate", "duration", "reminderTime", "status"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(updates).length) return res.status(400).json({ message: "Provide at least one session field to update." });
    const errors = validateSession(updates, true);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true, runValidators: true },
    );
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ session });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid session ID." });
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ message: "Study session deleted." });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
