const TypeWisePerson = require("../models/ServiceRequestTypeWisePerson");
const Staff = require("../models/Staff");

const createMapping = async (req, res) => {
  try {
    // Get staff details to get the name
    const staff = await Staff.findById(req.body.staffId);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    const mapping = await TypeWisePerson.create({
      ...req.body,
      staffName: staff.name,
      userId: req.user.id
    });
    res.status(201).json({ success: true, data: mapping });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


const getAllMappings = async (req, res) => {
  try {
    const mappings = await TypeWisePerson.find()
      .populate("serviceRequestTypeId", "serviceRequestTypeName")
      .populate({ path: "staffId", select: "name email" })
      .populate({ path: "userId", select: "name" });

    // Ensure staffName is always populated
    const mappingsWithStaffName = mappings.map(mapping => {
      const mappingObj = mapping.toObject();
      // Prefer Staff name, then stored staffName
      if (!mappingObj.staffName) {
        if (mappingObj.staffId?.name && mappingObj.staffId.name.trim()) {
          mappingObj.staffName = mappingObj.staffId.name;
        }
      }
      return mappingObj;
    });

    res.json({ success: true, data: mappingsWithStaffName });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const deleteMapping = async (req, res) => {
  try {
    const mapping = await TypeWisePerson.findByIdAndDelete(req.params.id);
    if (!mapping) {
      return res.status(404).json({ success: false, message: "Mapping not found" });
    }
    res.json({ success: true, message: "Mapping deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateMapping = async (req, res) => {
  try {
    // If staffId is being updated, get the staff name
    if (req.body.staffId) {
      const staff = await Staff.findById(req.body.staffId);
      if (!staff) {
        return res.status(404).json({
          success: false,
          message: "Staff not found"
        });
      }
      req.body.staffName = staff.name;
    }

    const mapping = await TypeWisePerson.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate({ path: "staffId", select: "name email" });

    if (!mapping) {
      return res.status(404).json({ success: false, message: "Mapping not found" });
    }   
    res.json({ success: true, data: mapping });
  } catch (error) { 
    res.status(400).json({ success: false, message: error.message });
  }
};
const getMappingById = async (req, res) => {
  try {
    const mapping = await TypeWisePerson.findById(req.params.id)
      .populate("serviceRequestTypeId", "serviceRequestTypeName")
      .populate({ path: "staffId", select: "name email" })
      .populate({ path: "userId", select: "name" });
    if (!mapping) {
      return res.status(404).json({ success: false, message: "Mapping not found" });
    }
    
    // Ensure staffName is populated
    const mappingObj = mapping.toObject();
    if (!mappingObj.staffName && mappingObj.staffId?.name) {
      mappingObj.staffName = mappingObj.staffId.name;
    }
    
    res.json({ success: true, data: mappingObj });
  } catch (error) { 
    res.status(500).json({ success: false, message: error.message });
  } 
};
module.exports = {
  createMapping,
  getAllMappings,   
  getMappingById,
  updateMapping,
  deleteMapping
};  