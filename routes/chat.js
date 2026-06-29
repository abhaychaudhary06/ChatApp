const express = require('express');
const router = express.Router();
const isAuthenticated = require('../middleware/authMiddleware');
const Room = require('../models/Room');
const Message = require('../models/Message');

router.get('/chat/:roomId', isAuthenticated, async (req, res) => {
  const room = await Room.findById(req.params.roomId);

  const messages = await Message.find({ room: room._id })
    .populate('sender', 'username')
    .sort({ createdAt: 1 });

  res.render('chat', {
    username: req.session.username,
    userId: req.session.userId,
    roomId: room._id,
    roomName: room.name,
    messages: messages
  });
});

module.exports = router;