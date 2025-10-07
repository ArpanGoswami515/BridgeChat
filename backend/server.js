require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const bcrypt = require('bcrypt');
const socketIo = require('socket.io');
const sequelize = require('./db');
const User = require('./models/User');
const Message = require('./models/Message');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*" }
});

// 🔐 Registration
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash });
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ error: "Username already taken." });
  }
});

// 🔐 Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  res.json({ success: true, user });
});

// 📄 Get all users except current
app.get('/users/:username', async (req, res) => {
  const users = await User.findAll({
    where: { username: { [require('sequelize').Op.ne]: req.params.username } }
  });
  res.json(users);
});

// 💬 Get chat history
app.get('/messages/:user1/:user2', async (req, res) => {
  const { user1, user2 } = req.params;
  const users = await User.findAll({ where: { username: [user1, user2] } });
  if (users.length !== 2) return res.status(400).json({ error: "Users not found" });

  const [u1, u2] = users;
  const messages = await Message.findAll({
    where: {
      senderId: [u1.id, u2.id],
      receiverId: [u1.id, u2.id]
    },
    include: ['sender'],
    order: [['createdAt', 'ASC']]
  });
  res.json(messages);
});

// 🧠 Socket.IO
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (room) => {
    socket.join(room);
  });

  socket.on('message', async ({ sender, receiver, content }) => {
    const [u1, u2] = await Promise.all([
      User.findOne({ where: { username: sender } }),
      User.findOne({ where: { username: receiver } })
    ]);

    await Message.create({ content, senderId: u1.id, receiverId: u2.id });
    const room = [sender, receiver].sort().join('-');
    io.to(room).emit('message', { sender, content });
  });
});

sequelize.sync().then(() => {
  server.listen(3000, () => console.log("Backend on port 3000"));
});
