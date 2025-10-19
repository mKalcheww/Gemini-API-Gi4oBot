const express = require('express');
const mysql2 = require('mysql2');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// MySQL connection
const db = mysql2.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'BHhb22++',
    database: 'gi4obot'
});

db.connect((err) => {
    if (err) throw err;
    console.log('Connected to MySQL Server!');
});

// Gemini API key (local use only)
const apiKey = 'AIzaSyCYbhGIYekfQQqGinBiNG-VzolukQCqZeY';

// Save chat message
app.post('/api/save-chat', (req, res) => {
    const { userId, role, message } = req.body;
    const query = 'INSERT INTO chat_history (user_id, role, message) VALUES (?, ?, ?)';
    db.query(query, [userId, role, message], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: result.insertId });
    });
});

// Get chat history
app.get('/api/chat-history/:userId', (req, res) => {
    const userId = req.params.userId;
    const query = 'SELECT * FROM chat_history WHERE user_id = ? ORDER BY timestamp ASC';
    db.query(query, [userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Delete chat history for a user
app.delete('/api/chat-history/:userId', (req, res) => {
    const userId = req.params.userId;
    const query = 'DELETE FROM chat_history WHERE user_id = ?';
    db.query(query, [userId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Chat history cleared successfully', affectedRows: result.affectedRows });
    });
});

// Proxy Gemini API request
app.post('/api/gemini', async (req, res) => {
    const { contents } = req.body;
    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify({ contents })
        });
        const data = await response.json();
        if (response.ok) {
            res.json(data);
        } else {
            res.status(response.status).json(data);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Serve frontend
app.use(express.static('.'));

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});