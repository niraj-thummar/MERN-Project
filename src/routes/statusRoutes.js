const express = require("express");
const {
  createStatus,
  getAllStatus,
  getStatusById,
  updateStatus,
  deleteStatus
} = require("../controllers/statusController");
const auth = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");

const router = express.Router();

router.post("/", auth, isAdmin, createStatus);        
router.get("/", auth, getAllStatus);         
router.get("/:id", auth, getStatusById);     
router.put("/:id", auth, isAdmin, updateStatus);      
router.delete("/:id", auth, isAdmin, deleteStatus);   

module.exports = router;
