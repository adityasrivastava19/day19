const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const crypto = require('crypto');
const { users, sessions, notes } = require('./store');
const { createSession, requireAuth, SESSION_DURATION_MS } = require('./auth');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../public')));

app.post('/api/signup', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    if (users.find(u => u.username === username)) {
        return res.status(409).json({ error: 'Username already exists' });
    }

    const newUser = {
        id: crypto.randomUUID(),
        username,
        password
    };

    users.push(newUser);

    const { token, maxAge } = createSession(newUser.id);

    res.cookie('session_id', token, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: maxAge
    });

    res.status(201).json({ message: 'User created and logged in', username: newUser.username });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ error: 'Invalid username or password' });
    }

    const { token, maxAge } = createSession(user.id);

    res.cookie('session_id', token, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: maxAge
    });

    res.json({ message: 'Login successful', username: user.username });
});

app.post('/api/logout', (req, res) => {
    const token = req.cookies.session_id;
    if (token) {
        sessions.delete(token);
    }
    res.clearCookie('session_id');
    res.json({ message: 'Logged out successfully' });
});

app.get('/api/me', requireAuth, (req, res) => {
    const user = users.find(u => u.id === req.userId);
    res.json({ username: user.username });
});

app.get('/api/notes', requireAuth, (req, res) => {
    const userNotes = notes.get(req.userId) || [];
    res.json(userNotes);
});

app.post('/api/note', requireAuth, (req, res) => {
    const { content } = req.body;

    if (!content || typeof content !== 'string' || content.trim() === '') {
        return res.status(400).json({ error: 'Note content is required' });
    }

    if (!notes.has(req.userId)) {
        notes.set(req.userId, []);
    }

    const newNote = {
        id: crypto.randomUUID(),
        content: content.trim(),
        createdAt: new Date()
    };

    notes.get(req.userId).push(newNote);

    res.status(201).json(newNote);
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/login.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Secure Notes App Available.`);
});
