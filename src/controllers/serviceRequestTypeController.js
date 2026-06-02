const ServiceRequestType = require("../models/ServiceRequestType");


const createRequestType = async (req, res) => {
  try {
    const requestType = await ServiceRequestType.create({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json({ success: true, data: requestType });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


const getAllRequestTypes = async (req, res) => {
  try {
    const requestTypes = await ServiceRequestType.find()
      .populate("serviceTypeId", "serviceTypeName")
      .populate("serviceDeptId", "serviceDeptName")
      .populate({ path: "userId", select: "name email" });

    res.json({ success: true, data: requestTypes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getRequestTypeById = async (req, res) => {
  try {
    const requestType = await ServiceRequestType.findById(req.params.id)
      .populate("serviceTypeId", "serviceTypeName")
      .populate("serviceDeptId", "serviceDeptName")
      .populate({ path: "userId", select: "name email" });
    if (!requestType) {
      return res.status(404).json({ success: false, message: "Request Type not found" });
    }
    res.json({ success: true, data: requestType });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateRequestType = async (req, res) => {
  try {
    const requestType = await ServiceRequestType.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!requestType) {
      return res.status(404).json({ success: false, message: "Request Type not found" });
    }

    res.json({ success: true, data: requestType });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


const deleteRequestType = async (req, res) => {
  try {
    const requestType = await ServiceRequestType.findByIdAndDelete(req.params.id);
    if (!requestType) {
      return res.status(404).json({ success: false, message: "Request Type not found" });
    }
    res.json({ success: true, message: "Request Type deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
module.exports = {
  createRequestType,
  getAllRequestTypes,
  getRequestTypeById,
  updateRequestType,
  deleteRequestType
};