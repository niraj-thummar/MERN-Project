const express = require("express");
const {
  createCampus,
  getAllCampuses,
  getCampusById,
  updateCampus,
  deleteCampus,
} = require("../controllers/campusController");
const auth = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");

const router = express.Router();

router.post("/", auth, isAdmin, createCampus);
router.get("/", auth, getAllCampuses);
router.get("/:id", auth, getCampusById);
router.put("/:id", auth, isAdmin, updateCampus);
router.delete("/:id", auth, isAdmin, deleteCampus);

module.exports = router;
