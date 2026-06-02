const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { isHOD, isTechnician, isRequestor } = require("../middlewares/roles");

const {
  createServiceRequest,
  getAllServiceRequests,
  getServiceRequestById,
  getMyRequests,
  getAssignedRequests,
  getDeptRequests,
  assignTechnician,
  updateStatus,
  updateServiceRequest,
  deleteServiceRequest,
} = require("../controllers/serviceRequestController");

router.post("/service-requests", auth, isRequestor, createServiceRequest);
router.get("/service-requests/my", auth, getMyRequests);
router.get("/service-requests/assigned", auth, isTechnician, getAssignedRequests);
router.get("/service-requests/department/:deptId", auth, getDeptRequests);
router.get("/service-requests", auth, getAllServiceRequests);
router.get("/service-requests/:id", auth, getServiceRequestById);
router.put("/service-requests/:id", auth, updateServiceRequest);
router.put("/service-requests/:id/assign", auth, isHOD, assignTechnician);
router.put("/service-requests/:id/status", auth, isTechnician, updateStatus);
router.delete("/service-requests/:id", auth, deleteServiceRequest);

module.exports = router;
