const express = require("express");
const router = express.Router();

const {
  createDeptPerson,
  getAllDeptPersons,
  getDeptPersonById,
  updateDeptPerson,
  deleteDeptPerson
} = require("../controllers/serviceDeptPersonController");

const auth = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");

router.post("/", auth, isAdmin, createDeptPerson);
router.get("/", auth, getAllDeptPersons);
router.get("/:id", auth, getDeptPersonById);
router.put("/:id", auth, isAdmin, updateDeptPerson);
router.delete("/:id", auth, isAdmin, deleteDeptPerson);

module.exports = router;
