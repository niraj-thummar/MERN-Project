const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { isAdmin, isHOD } = require("../middlewares/roles");

const {
  createRequestType,
  getAllRequestTypes,
  getRequestTypeById,
  updateRequestType,
  deleteRequestType,
} = require("../controllers/serviceRequestTypeController");

router.post("/service-request-types", auth, isAdmin, createRequestType);
router.get("/service-request-types", auth, getAllRequestTypes);
router.get("/service-request-types/:id", auth, getRequestTypeById);
router.put("/service-request-types/:id", auth, isAdmin, updateRequestType);
router.delete("/service-request-types/:id", auth, isAdmin, deleteRequestType);

module.exports = router;
