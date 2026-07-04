const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  title: { type: String },
  description: { type: String },
  category: { type: String },
  priority: { type: String },
  status: { type: String, default: "Pending" },
  image: { type: String },
  location: { type: String },
  userId: { type: String, default: null }, // null for anonymous
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Issue", issueSchema);