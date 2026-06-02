const express = require("express");
const router = express.Router();
const { register, login, createStaffUser } = require("../controllers/authController");
const verifyToken = require("../middlewares/auth");
const { isAdmin } = require("../middlewares/roles");


router.post("/register", register); 
router.post("/login", login);


router.post("/create-staff-user", verifyToken, isAdmin, createStaffUser);

module.exports = router;
