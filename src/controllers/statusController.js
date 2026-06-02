const ServiceRequestStatus = require("../models/ServiceRequestStatus");

const createStatus = async (req, res) => {
  try {
    const status = await ServiceRequestStatus.create({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json({ success: true, data: status });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAllStatus = async (req, res) => {
  try {
    const statusList = await ServiceRequestStatus.find();
    res.json({ success: true, data: statusList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getStatusById = async (req, res) => {
  try {
    const status = await ServiceRequestStatus.findById(req.params.id);
    if (!status) {
      return res.status(404).json({ success: false, message: "Status not found" });
    }
    res.json({ success: true, data: status });
  } catch (error) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
};

const updateStatus = async (req, res) => {
  try {
    const status = await ServiceRequestStatus.findByIdAndUpdate(
      req.params.id,
      {$set:req.body},
      { new: true }
    );
    if (!status) {
      return res.status(404).json({ success: false, message: "Status not found" });
    }
    res.json({ success: true, data: status });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteStatus = async (req, res) => {
  try {
    const status = await ServiceRequestStatus.findByIdAndDelete(req.params.id);
    if (!status) {
      return res.status(404).json({ success: false, message: "Status not found" });
    }
    res.json({ success: true, message: "Status deleted successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
};

module.exports = {createStatus,getAllStatus,getStatusById,updateStatus,deleteStatus}