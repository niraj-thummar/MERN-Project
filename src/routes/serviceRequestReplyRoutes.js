const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { isTechnician } = require("../middlewares/roles");

const {
  addReply, getReplies, deleteReply, updateReply
} = require("../controllers/serviceRequestReplyController");

router.post("/service-requests/:id/reply", auth, addReply);
router.get("/service-requests/:id/replies", auth, getReplies);
router.delete("/service-requests/reply/:replyId", auth, isTechnician, deleteReply);
router.put("/service-requests/reply/:replyId", auth, isTechnician, updateReply);

module.exports = router;
