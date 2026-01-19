const express = require("express");
const router = express.Router();
const Announcement = require("../models/Announcement");

// 🟢 Get all announcements
router.get("/", async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ date: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
});

// 🟢 Post new announcement
router.post("/", async (req, res) => {
  try {
    const { message, postedBy } = req.body;
    const newAnnouncement = new Announcement({ message, postedBy });
    await newAnnouncement.save();
    res.json(newAnnouncement);
  } catch (err) {
    res.status(500).json({ error: "Failed to post announcement" });
  }
});

// 🟠 Update an announcement
router.put("/:id", async (req, res) => {
  try {
    const { message } = req.body;
    const updated = await Announcement.findByIdAndUpdate(
      req.params.id,
      { message },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Announcement not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update announcement" });
  }
});

// 🔴 Delete an announcement
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Announcement not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete announcement" });
  }
});

module.exports = router;
