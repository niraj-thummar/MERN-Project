const ServiceRequestReply = require("../models/ServiceRequestReply");
const ServiceRequest = require("../models/ServiceRequest");

const addReply = async (req, res) => {
  try {
    const reply = await ServiceRequestReply.create({
      serviceRequestId: req.params.id,
      ...req.body,
      statusDateTime: new Date(),
    });

  
    await ServiceRequest.findByIdAndUpdate(req.params.id, {
      statusId: req.body.statusId,
      statusDateTime: new Date(),
    });

    res.status(201).json(reply);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const getReplies = async (req, res) => {
  try {
    const replies = await ServiceRequestReply.find({
      serviceRequestId: req.params.id,
    })
      .populate("userId", "name role")
      .populate("staffId", "name")
      .populate("statusId", "name cssClass")
      .sort({ createdAt: 1 });

    res.json(replies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteReply = async (req, res) => {
  try {
    const reply = await ServiceRequestReply.findByIdAndDelete(req.params.replyId);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json({ message: "Reply deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid ID" });
  }
};

const updateReply = async (req, res) => {
  try {
    const reply = await ServiceRequestReply.findByIdAndUpdate(
      req.params.replyId,   
        { $set: req.body },
      { new: true }
    );      
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }   
    res.json(reply);
  }
    catch (error) { 
    res.status(400).json({ message: error.message });
  }     
};
module.exports = {addReply, getReplies, deleteReply, updateReply};