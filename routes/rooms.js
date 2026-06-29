const express = require("express");
const router = express.Router();
const Room = require("../models/Room");
const Message = require("../models/Message");
const isAuth = require("../middleware/authMiddleware");

router.get("/rooms", isAuth, async (req, res) => {
  const rooms = await Room.find().sort({ createdAt: -1 });
  res.render("rooms", {
    username: req.session.username,
    rooms: rooms
  });
});

router.post('/rooms', isAuth, async (req, res) => {
  const { roomName } = req.body;
  const existRoom = await Room.findOne({ name: roomName });
  if (existRoom) {
    return res.redirect('/rooms');
  }
  const room = await Room.create({
    name: roomName,
    createdBy: req.session.userId,
    members: [req.session.userId]
  });
  res.redirect("/chat/" + room._id);
});

router.post('/rooms/:roomId/delete', isAuth, async (req, res) => {
  const { roomId } = req.params;
  await Message.deleteMany({ room: roomId });
  await Room.findByIdAndDelete(roomId);
  res.redirect('/rooms');
});

module.exports = router;