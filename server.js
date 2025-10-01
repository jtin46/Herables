const express = require('express');
const path = require('path');
const session = require('express-session');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// --- Middleware Setup ---

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Body-parser to read JSON from requests
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session management
app.use(session({
    secret: 'a-secret-key-for-herables-website', // Replace with a real secret key in production
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if you're using HTTPS
}));

// --- In-Memory User Storage (for demonstration purposes) ---
// In a real application, you would use a database like MongoDB or PostgreSQL.
const users = [];

// --- API Routes for Authentication ---

// POST /api/signup
app.post('/api/signup', (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    const userExists = users.find(user => user.email === email);
    if (userExists) {
        return res.status(409).json({ message: 'User with this email already exists.' });
    }

    const newUser = { id: Date.now(), username, email, password }; // Note: Storing plain text passwords is not secure!
    users.push(newUser);
    
    console.log('New user signed up:', newUser);
    res.status(201).json({ message: 'User created successfully!' });
});

// POST /api/login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Store user info in session, but not the password
        req.session.user = { id: user.id, username: user.username, email: user.email };
        return res.json({ message: 'Login successful!', user: req.session.user });
    } else {
        return res.status(401).json({ message: 'Invalid email or password.' });
    }
});

// GET /api/logout
app.get('/api/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Could not log out.' });
        }
        res.clearCookie('connect.sid'); // Clears the session cookie
        return res.json({ message: 'Logout successful.' });
    });
});

// GET /api/check-auth
// Frontend uses this to check if a user is logged in on page load
app.get('/api/check-auth', (req, res) => {
    if (req.session.user) {
        res.json({ loggedIn: true, user: req.session.user });
    } else {
        res.json({ loggedIn: false });
    }
});


app.listen(PORT, () => {
    console.log(`🚀 Herables server is running at http://localhost:${PORT}`);
});
