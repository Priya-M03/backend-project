const express = require("express");
const Project = require("../models/Projects");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// @route   POST /api/projects
// @desc    Assign a project to a user (Admin only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, description, deadline, assignedTo } = req.body;

    const user = await User.findById(assignedTo);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const project = new Project({
      title,
      description,
      deadline,
      assignedTo
    });

    await project.save();
    res.status(201).json({ message: "Project assigned successfully", project });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/projects
// @desc    Get all projects (Admin) or user's own projects
router.get("/", authMiddleware, async (req, res) => {
  try {
    let projects;
    if (req.user.role === "admin") {
      projects = await Project.find().populate("assignedTo", "name email");
    } else {
      projects = await Project.find({ assignedTo: req.user.id });
    }
    res.json(projects);

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
