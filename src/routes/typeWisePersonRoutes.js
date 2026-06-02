const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");

const {
  createMapping,
  getAllMappings,   
  getMappingById,
  updateMapping,
  deleteMapping   
} = require("../controllers/typeWisePersonController");

router.post("/type-wise-persons", auth, isAdmin, createMapping);
router.get("/type-wise-persons", auth, getAllMappings);
router.get("/type-wise-persons/:id", auth, getMappingById);
router.put("/type-wise-persons/:id", auth, isAdmin, updateMapping);
router.delete("/type-wise-persons/:id", auth, isAdmin, deleteMapping);

module.exports = router;
