const express = require("express");
const {
  createUser,
  getProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const auth = require("../middlewares/auth");
const { isAdmin , isHOD} = require("../middlewares/roles");

const router = express.Router();

// Profile routes (for any authenticated user)
router.get("/profile/me", auth, getProfile);
router.put("/profile/update", auth, updateProfile);

// Admin routes
router.post("/", auth, isAdmin, createUser);
router.get("/", auth, getAllUsers);
router.get("/:id", auth, getUserById);
router.put("/:id", auth, isHOD, updateUser);
router.delete("/:id", auth, isAdmin, deleteUser);

module.exports = router;
