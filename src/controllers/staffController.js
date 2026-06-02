const Staff = require("../models/Staff");


const createStaff = async (req, res) => {
  try {
    const staff = await Staff.create(req.body);
    res.status(201).json({
      success: true,
      data: staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getAllStaff = async (req, res) => {
  try {
    const staff = await Staff.find()
      .populate("userId", "name email role")
      .populate("campusId", "name location")
      .populate("serviceDeptId", "name description");

    res.json({
      success: true,
      data: staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id)
      .populate("userId", "name email role")
      .populate("campusId", "name location")
      .populate("serviceDeptId", "name description");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    res.json({
      success: true,
      data: staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(
      req.params.id,
      {$set:req.body},
      { new: true }
    )
      .populate("userId", "name email role")
      .populate("campusId", "name location")
      .populate("serviceDeptId", "name description");

    res.json({
      success: true,
      data: staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }
    res.json({
      success: true,
      message: "Staff deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,   
        message: error.message
    });
    }
};

module.exports = { createStaff, getAllStaff, getStaffById, updateStaff, deleteStaff };