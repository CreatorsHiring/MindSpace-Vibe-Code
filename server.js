const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage (in production, use a database)
let chatSessions = {};
let moodEntries = {};
let journalEntries = {};

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Chat endpoints
app.post('/api/chat/message', (req, res) => {
    const { sessionId, message } = req.body;
    
    if (!sessionId || !message) {
        return res.status(400).json({ error: 'Session ID and message are required' });
    }

    // Initialize session if it doesn't exist
    if (!chatSessions[sessionId]) {
        chatSessions[sessionId] = {
            messages: [],
            context: [],
            created: new Date().toISOString()
        };
    }

    // Store user message
    chatSessions[sessionId].messages.push({
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
    });

    // Generate bot response (using the same logic as frontend)
    const botResponse = generateBotResponse(message, chatSessions[sessionId].context);
    
    chatSessions[sessionId].messages.push({
        role: 'bot',
        content: botResponse,
        timestamp: new Date().toISOString()
    });

    chatSessions[sessionId].context.push(message);

    res.json({
        success: true,
        response: botResponse,
        sessionId: sessionId
    });
});

app.get('/api/chat/history/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    
    if (!chatSessions[sessionId]) {
        return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
        success: true,
        messages: chatSessions[sessionId].messages
    });
});

app.delete('/api/chat/session/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    
    if (chatSessions[sessionId]) {
        delete chatSessions[sessionId];
        res.json({ success: true, message: 'Session cleared' });
    } else {
        res.status(404).json({ error: 'Session not found' });
    }
});

// Mood tracking endpoints
app.post('/api/mood/entry', (req, res) => {
    const { userId, mood, emoji, note } = req.body;
    
    if (!userId || !mood) {
        return res.status(400).json({ error: 'User ID and mood are required' });
    }

    if (!moodEntries[userId]) {
        moodEntries[userId] = [];
    }

    const entry = {
        id: Date.now(),
        mood,
        emoji,
        note: note || '',
        date: new Date().toISOString()
    };

    moodEntries[userId].push(entry);

    res.json({
        success: true,
        entry: entry
    });
});

app.get('/api/mood/history/:userId', (req, res) => {
    const { userId } = req.params;
    const { limit } = req.query;

    if (!moodEntries[userId]) {
        return res.json({ success: true, entries: [] });
    }

    const entriesForUser = moodEntries[userId] || [];
    const limitNumber = typeof limit !== 'undefined' ? Number(limit) : undefined;
    const safeLimit = Number.isFinite(limitNumber) && limitNumber > 0 ? limitNumber : undefined;
    const entries = safeLimit ? entriesForUser.slice(-safeLimit) : entriesForUser;

    return res.json({ success: true, entries });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});