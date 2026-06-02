const ServiceDept = require("../models/ServiceDept");

const createServiceDept = async (req, res) => {
  try {
    const dept = await ServiceDept.create(req.body);
    res.status(201).json({
      success: true,
      data: dept,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllServiceDepts = async (req, res) => {
  try {
    const depts = await ServiceDept.find();
    res.json({
      success: true,
      data: depts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getServiceDeptById = async (req, res) => {
  try {
    const dept = await ServiceDept.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.json({ success: true, data: dept });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateServiceDept = async (req, res) => {
  try {
    const dept = await ServiceDept.findByIdAndUpdate(
      req.params.id,
      {$set:req.body},
      { new: true }
    );

    if (!dept) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.json({ success: true, data: dept });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteServiceDept = async (req, res) => {
  try {
    const dept = await ServiceDept.findByIdAndDelete(req.params.id);
    if (!dept) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.json({ success: true, message: "Department deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = { createServiceDept, getAllServiceDepts, getServiceDeptById, updateServiceDept, deleteServiceDept };