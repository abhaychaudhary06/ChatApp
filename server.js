const express = require("express");
const dotenv = require("dotenv");
const Room = require("./models/Room");
const Message = require('./models/Message');
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./db");
const session = require("express-session");
const MongoStore = require("connect-mongo");

dotenv.config();
connectDB();

async function createGeneralRoom() {
  let room = await Room.findOne({ name: 'General' });

  if (!room) {
    room = await Room.create({ name: 'General' });
    console.log('General room created:', room._id);
  } else {
    console.log('General room already exists:', room._id);
  }
}

createGeneralRoom();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24
    }
}));

app.get("/",(req,res,next)=>{
  if(req.session.userId){
    res.redirect("/rooms");
  }
  else{
    res.redirect("/login");
  }
})
const authRoutes = require("./routes/auth");
const chatRoutes = require("./routes/chat");
const roomRoutes = require("./routes/rooms");
app.use("/", authRoutes);
app.use("/", chatRoutes);
app.use("/",roomRoutes);

io.on('connection', (socket) => {
  console.log('Naya user connected:', socket.id);

  socket.on('joinRoom', async (roomId) => {
    socket.join(roomId);
  console.log(`User ${socket.id} joined room: ${roomId}`);
  });
  socket.on('chatMessage',async (data)=>{
    console.log('Message received', data);
  await Message.create({
    text: data.text,
    sender: data.userId,
    room: data.roomId
  });

  io.to(data.roomId).emit('chatMessage', data);
});

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server run at http://localhost:${PORT}`);
});