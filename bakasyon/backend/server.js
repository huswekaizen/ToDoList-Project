const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const User = require('./models/User');
const taskRoutes = require('./routes/taskRoutes');
console.log("✅ taskRoutes loaded");

dotenv.config();

process.on('uncaughtException', (err) => {
    console.error('💥 Uncaught Exception:', err);
});

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/tasks', taskRoutes);

app.get('/api/tasks/direct-test', (req, res) => {
  res.send('🔥 Direct route hit!');
});


mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.log('❌ MongoDB Error:', err));

// Register Route
app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;

    console.log("Registering user:", { username, email, password });

    try {
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });

        if (existingUser) {
            return res.status(400).json({ error: "Username or email already exists" });
        }

        const newUser = new User({ username, email, password });
        await newUser.save();

        res.json({ message: 'User registered successfully' });
    } catch (err) {
        console.error("❌ Registration error:", err.stack);
        res.status(500).json({ error: 'Failed to register user' });
    }
});



// Login Route
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    console.log("Login attempt:", req.body);

    try {
        const user = await User.findOne({ username });
        console.log("User found in DB:", user);
        console.log("Stored password:", user.password);
        console.log("Entered password:", password);

        if (!user || user.password !== password) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        res.json({ message: 'Login successful', user });
    } catch (err) {
        res.status(500).json({ error: 'Login failed' });
        console.log(req.body); // <-- See exactly what you're receiving
    }
});
console.log("✅ Mounted /api/tasks route");

const PORT = 4000;

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
