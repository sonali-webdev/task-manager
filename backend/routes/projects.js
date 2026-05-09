const express = require("express");
const router = express.Router();
const Project = require("../models/Project");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

router.get("/", async (req, res) => {
  try {
    let projects;

    if (req.user.role === "admin") {
      projects = await Project.find({ createdBy: req.user._id })
        .populate("createdBy", "name email")
        .populate("members.user", "name email role")
        .sort([["createdAt", -1]]);
    } else {
      projects = await Project.find({
        "members.user": req.user._id,
      })
        .populate("createdBy", "name email")
        .populate("members.user", "name email role")
        .sort([["createdAt", -1]]);
    }

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
      error: error.message,
    });
  }
});

router.post("/", adminOnly, async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: "admin" }],
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create project",
      error: error.message,
    });
  }
});

router.post("/:id/members", adminOnly, async (req, res) => {
  try {
    const { email, role } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      return res.status(404).json({
        success: false,
        message: "User not found with this email",
      });
    }

    const alreadyMember = project.members.find(
      (m) => m.user.toString() === userToAdd._id.toString(),
    );
    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: "User is already a member",
      });
    }

    project.members.push({
      user: userToAdd._id,
      role: role || "member",
    });

    await project.save();

    const updatedProject = await Project.findById(req.params.id).populate(
      "members.user",
      "name email",
    );

    res.status(200).json({
      success: true,
      message: "Member added successfully",
      data: updatedProject,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to add member",
      error: error.message,
    });
  }
});

router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete project",
      error: error.message,
    });
  }
});

module.exports = router;
