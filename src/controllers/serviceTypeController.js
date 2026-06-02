const ServiceType = require("../models/ServiceType");

const createServiceType = async (req, res) => {
  try {
    const record = await ServiceType.create({
      ...req.body,
      userId: req.user.id
    });

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getAllServiceTypes = async (req, res) => {
  try {
    const list = await ServiceType.find().populate("userId", "name email");
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const updateServiceType = async (req, res) => {
  try {
    const updated = await ServiceType.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const deleteServiceType = async (req, res) => {
  try {
    await ServiceType.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getServiceTypeById = async (req, res) => {
  try {
    const record = await ServiceType.findById(req.params.id).populate("userId", "name email");

    if (!record) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }
    res.json({ success: true, data: record });
    } catch (error) {   
    res.status(500).json({ success: false, message: error.message });
  }
};
module.exports = {  createServiceType, getAllServiceTypes, getServiceTypeById, updateServiceType, deleteServiceType };