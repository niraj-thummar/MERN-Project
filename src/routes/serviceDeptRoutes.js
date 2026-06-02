const express = require("express");
const {
  createServiceDept,
  getAllServiceDepts,
  getServiceDeptById,
  updateServiceDept,
  deleteServiceDept,
} = require("../controllers/serviceDeptController");
const auth = require("../middlewares/auth");
const { isAdmin, isHOD } = require("../middlewares/roles");

const router = express.Router();

router.post("/", auth, isHOD, createServiceDept);
router.get("/", auth, getAllServiceDepts);
router.get("/:id", auth, getServiceDeptById);
router.put("/:id", auth, isHOD, updateServiceDept);
router.delete("/:id", auth, isAdmin, deleteServiceDept);

module.exports = router;
