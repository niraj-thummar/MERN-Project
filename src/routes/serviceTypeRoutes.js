const express = require("express");
const {
  createServiceType,
  getAllServiceTypes,
  getServiceTypeById,
  updateServiceType,
  deleteServiceType
} = require("../controllers/serviceTypeController");
const auth = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");

const router = express.Router();

router.post("/", auth, isAdmin, createServiceType);
router.get("/", auth, getAllServiceTypes);
router.get("/:id", auth, getServiceTypeById);
router.put("/:id", auth, isAdmin, updateServiceType);
router.delete("/:id", auth, isAdmin, deleteServiceType);

module.exports = router;
