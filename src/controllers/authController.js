const User = require("../models/User");
const Staff = require("../models/Staff");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: "Please provide all required fields" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "REQUESTOR", 
    });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createStaffUser = async (req, res) => {
  try {
    const { email, password, name, role, campusId, serviceDeptId, designation, mobile } = req.body;

   
    if (!["ADMIN", "HOD", "TECHNICIAN"].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid role. Must be ADMIN, HOD, or TECHNICIAN" 
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: "Email, password, and name are required" });
    }

    if (!campusId || !serviceDeptId || !designation || !mobile) {
      return res.status(400).json({ 
        success: false, 
        message: "Campus, Department, Designation, and Mobile are required for staff users" 
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role,
    });

    await Staff.create({
      userId: user._id,
      campusId,
      serviceDeptId,
      designation,
      mobile,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: `${role} created successfully`,
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );  

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, createStaffUser };