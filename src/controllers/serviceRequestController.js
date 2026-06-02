const ServiceRequest = require("../models/ServiceRequest");

const createServiceRequest = async (req, res) => {
  try {
    const { serviceRequestTypeId, description, priorityLevel, title, statusId } = req.body;

    if (!description || !statusId) {
      return res.status(400).json({ success: false, message: "Missing required fields: description and statusId are required" });
    }

    const request = await ServiceRequest.create({
      serviceRequestTypeId: serviceRequestTypeId || null,
      description,
      priorityLevel: priorityLevel || "Medium",
      title: title || "Service Request",
      statusId,
      userId: req.user.id,
      serviceRequestNo: `SR-${Date.now()}`,
      statusDateTime: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Service request created successfully",
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAllServiceRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find()
      .populate("serviceRequestTypeId")
      .populate("statusId")
      .populate({
        path: "userId",
        select: "name email staffId"
      })
      .populate({
        path: "requestorId",
        select: "name email"
      })
      .populate({
        path: "serviceDeptId",
        select: "name"
      })
      .populate({
        path: "approvedByUserId",
        select: "name email"
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getServiceRequestById = async (req, res) => {
  try {
    const request = await ServiceRequest.findById(req.params.id)
      .populate("serviceRequestTypeId")
      .populate("statusId")
      .populate({
        path: "userId",
        select: "name email staffId"
      })
      .populate({
        path: "requestorId",
        select: "name email"
      })
      .populate({
        path: "serviceDeptId",
        select: "name"
      })
      .populate({
        path: "assignedToUserId",
        select: "name email staffId"
      })
      .populate({
        path: "approvedByUserId",
        select: "name email"
      });

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    res.json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ userId: req.user.id })
      .populate("serviceRequestTypeId")
      .populate("statusId")
      .populate({
        path: "requestorId",
        select: "name email"
      })
      .populate({
        path: "serviceDeptId",
        select: "name"
      })
      .populate({
        path: "approvedByUserId",
        select: "name email"
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAssignedRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ assignedToUserId: req.user.id })
      .populate("serviceRequestTypeId")
      .populate("statusId")
      .populate({
        path: "userId",
        select: "name email"
      })
      .populate({
        path: "requestorId",
        select: "name email"
      })
      .populate({
        path: "serviceDeptId",
        select: "name"
      })
      .populate({
        path: "approvedByUserId",
        select: "name email"
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getDeptRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find()
      .populate({
        path: "serviceRequestTypeId",
        match: { serviceDeptId: req.params.deptId },
      })
      .populate({
        path: "userId",
        select: "name email staffId",
      })
      .populate({
        path: "assignedToUserId",
        select: "name email staffId",
      });

    const filteredRequests = requests.filter(r => r.serviceRequestTypeId);

    res.json({
      success: true,
      data: filteredRequests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const assignTechnician = async (req, res) => {
  try {
    const { technicianId } = req.body;

    if (!technicianId) {
      return res.status(400).json({ success: false, message: "Technician ID required" });
    }

    const request = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      {
        assignedToUserId: technicianId,
        assignedDateTime: new Date(),
      },
      { new: true }
    ).populate("statusId").populate("serviceRequestTypeId");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    res.json({
      success: true,
      message: "Technician assigned successfully",
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { statusId } = req.body;

    if (!statusId) {
      return res.status(400).json({ success: false, message: "Status ID required" });
    }

    const request = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      {
        statusId,
        statusDateTime: new Date(),
      },
      { new: true }
    ).populate("statusId").populate("serviceRequestTypeId");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    res.json({
      success: true,
      message: "Status updated successfully",
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateServiceRequest = async (req, res) => {
  try {
    const { title, description, priority, approval, approvalRemark, statusId } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (priority) updateData.priority = priority;
    if (statusId) updateData.statusId = statusId;

    // Handle approval/rejection
    if (approval) {
      if (approval.toLowerCase() === 'approved') {
        updateData.approvalStatus = 'Approved';
      } else if (approval.toLowerCase() === 'rejected') {
        updateData.approvalStatus = 'Rejected';
      }
      
      if (approvalRemark) {
        updateData.approvalRemark = approvalRemark;
      }
      
      updateData.approvedByUserId = req.user.id;
      updateData.approvalDateTime = new Date();
    }

    const request = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
      .populate("statusId")
      .populate("serviceRequestTypeId")
      .populate("userId")
      .populate("approvedByUserId")
      .populate("serviceDeptId")
      .populate("requestorId");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    res.json({
      success: true,
      message: "Service request updated successfully",
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteServiceRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    res.json({
      success: true,
      message: "Service request deleted successfully",
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createServiceRequest,
  getAllServiceRequests,
  getServiceRequestById,
  getMyRequests,
  getAssignedRequests,
  getDeptRequests,
  assignTechnician,
  updateStatus,
  updateServiceRequest,
  deleteServiceRequest
};