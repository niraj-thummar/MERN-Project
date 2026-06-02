const Campus = require("../models/Campus");

const createCampus = async (req, res) => {
  try {
    const campus = await Campus.create(req.body);
    res.status(201).json({
      success: true,
      data: campus,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllCampuses = async (req, res) => {
  try {
    const campuses = await Campus.find();
    res.json({
      success: true,
      data: campuses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCampusById = async (req, res) => {
  try {
    const campus = await Campus.findById(req.params.id);

    if (!campus) {
      return res.status(404).json({
        success: false,
        message: "Campus not found",
      });
    }

    res.json({
      success: true,
      data: campus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateCampus = async (req, res) => {
  try {
    const campus = await Campus.findByIdAndUpdate(
      req.params.id,
      {$set:req.body},
      { new: true }
    );

    if (!campus) {
      return res.status(404).json({
        success: false,
        message: "Campus not found",
      });
    }

    res.json({
      success: true,
      data: campus,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteCampus = async (req, res) => {
  try {
    const campus = await Campus.findByIdAndDelete(req.params.id);

    if (!campus) {
      return res.status(404).json({
        success: false,
        message: "Campus not found",
      });
    }

    res.json({
      success: true,
      message: "Campus deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = { createCampus, getAllCampuses, getCampusById, updateCampus, deleteCampus };