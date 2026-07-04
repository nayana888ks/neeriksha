// index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const Issue = require("./models/Issue");

const app = express();
app.use(cors());
app.use(express.json());

// Debug print env
console.log("MONGO_URI =", process.env.MONGO_URI);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch(err => console.error("MongoDB connection error:", err));

// Root route (so visiting / doesn't give "Cannot GET /")
app.get("/", (req, res) => {
  res.send("Backend is running. See /test and /issues");
});

// Simple test route
app.get("/test", (req, res) => {
  res.json({ message: "Backend is working!" });
});

// GET /issues -> return issues + stats
app.get("/issues", async (req, res) => {
  try {
    const issues = await Issue.find().lean().sort({ createdAt: -1 });
    const stats = {
      total: issues.length,
      resolved: issues.filter(i => i.status === "Resolved").length,
      processing: issues.filter(i => i.status === "Processing").length,
      invalid: issues.filter(i => i.status === "Invalid").length,
    };
    res.json({ issues, stats });
  } catch (err) {
    console.error("Error fetching issues:", err);
    res.status(500).json({ message: "Error fetching issues" });
  }
});

// PATCH /issues -> update an issue (id & fields in body)
app.patch("/issues", async (req, res) => {
  try {
    const { id, status, priority } = req.body;
    if (!id) return res.status(400).json({ message: "Missing id" });

    const update = {};
    if (status) update.status = status;
    if (priority) update.priority = priority;

    const updated = await Issue.findByIdAndUpdate(id, update, { new: true });
    if (!updated) return res.status(404).json({ message: "Issue not found" });

    res.json({ success: true, issue: updated });
  } catch (err) {
    console.error("Error updating issue:", err);
    res.status(500).json({ message: "Failed to update" });
  }
});

// POST /issues -> create a new issue (useful for testing)
app.post("/issues", async (req, res) => {
  try {
    const data = req.body;
    const newIssue = new Issue(data);
    await newIssue.save();
    res.json({ success: true, issue: newIssue });
  } catch (err) {
    console.error("Error creating issue:", err);
    res.status(500).json({ message: "Failed to create" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
