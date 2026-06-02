const ServiceDeptPerson = require("../models/ServiceDeptPerson");
const Staff = require("../models/Staff");

const createDeptPerson = async (req, res) => {
  try {
    // Get staff details to get the name
    const staff = await Staff.findById(req.body.staffId);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    const record = await ServiceDeptPerson.create({
      ...req.body,
      staffName: staff.name,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      data: record
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getAllDeptPersons = async (req, res) => {
  try {
    const records = await ServiceDeptPerson.find()
      .populate("serviceDeptId", "serviceDeptName")
      .populate({
        path: "staffId",
        select: "designation mobile name isActive userId",
        populate: { 
          path: "userId", 
          select: "name email role"
        }
      })
      .sort({ createdAt: -1 });

    // Ensure staffName is always populated
    const recordsWithStaffName = records.map(record => {
      const recordObj = record.toObject();
      // Prefer Staff name, then User name, then stored staffName
      if (!recordObj.staffName) {
        if (recordObj.staffId?.name && recordObj.staffId.name.trim()) {
          recordObj.staffName = recordObj.staffId.name;
        } else if (recordObj.staffId?.userId?.name && recordObj.staffId.userId.name.trim()) {
          recordObj.staffName = recordObj.staffId.userId.name;
        }
      }
      return recordObj;
    });

    res.json({
      success: true,
      data: recordsWithStaffName
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getDeptPersonById = async (req, res) => {
  try {
    const record = await ServiceDeptPerson.findById(req.params.id)
      .populate("serviceDeptId", "serviceDeptName")
      .populate({
        path: "staffId",
        select: "designation mobile name isActive userId",
        populate: { 
          path: "userId", 
          select: "name email role"
        }
      });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Record not found"
      });
    }

    const recordObj = record.toObject();
    // Prefer Staff name, then User name, then stored staffName
    if (!recordObj.staffName) {
      if (recordObj.staffId?.name && recordObj.staffId.name.trim()) {
        recordObj.staffName = recordObj.staffId.name;
      } else if (recordObj.staffId?.userId?.name && recordObj.staffId.userId.name.trim()) {
        recordObj.staffName = recordObj.staffId.userId.name;
      }
    }

    res.json({
      success: true,
      data: recordObj
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const updateDeptPerson = async (req, res) => {
  try {
    // If staffId is being changed, update the staffName too
    if (req.body.staffId) {
      const staff = await Staff.findById(req.body.staffId);
      if (staff) {
        req.body.staffName = staff.name;
      }
    }

    const updated = await ServiceDeptPerson.findByIdAndUpdate(
      req.params.id,
      {$set:req.body},
      { new: true }
    ).populate("serviceDeptId", "serviceDeptName")
    .populate({
      path: "staffId",
      select: "designation mobile name isActive userId",
      populate: { 
        path: "userId", 
        select: "name email role"
      }
    });

    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const deleteDeptPerson = async (req, res) => {
  try {
    await ServiceDeptPerson.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Record deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
module.exports = {  createDeptPerson, getAllDeptPersons, getDeptPersonById, updateDeptPerson, deleteDeptPerson };           