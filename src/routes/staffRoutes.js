const express = require("express");
const router = express.Router();

const {
  createStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff
} = require("../controllers/staffController");

const auth = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");

router.post("/", auth, isAdmin, createStaff);
router.get("/", auth, getAllStaff);
router.get("/:id", auth, getStaffById);
router.put("/:id", auth, isAdmin, updateStaff);
router.delete("/:id", auth, isAdmin, deleteStaff);

module.exports = router;
