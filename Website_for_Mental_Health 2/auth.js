const sqlite3 = require('sqlite3').verbose();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcrypt');
const app = express();
const port = 3001;


// app.use(cors({
//     origin: 'http://localhost:5500' 
// }));
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5000'],  // ✅ Allow both frontend origins
    methods: ['GET', 'POST'],  // ✅ Allow necessary HTTP methods
    allowedHeaders: ['Content-Type']  // ✅ Allow necessary headers
}));


app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json()); 
app.use(express.static(path.join(__dirname, 'frontend')));

const db = new sqlite3.Database('chat_for_change_db.db', (err) => {
    if (err) {
        console.error('Could not connect to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

db.configure('busyTimeout', 5000); 
db.run("PRAGMA journal_mode = WAL;"); 

function insertContactForm(data, callback) {
    const query = 'INSERT INTO contact (Name, Email, Phone, Reason, Message) VALUES (?, ?, ?, ?, ?)';
    const params = [data.name, data.email, data.phone || null, data.reason, data.message];

    let retries = 5; 

    function attempt() {
        db.run(query, params, function (err) {
            if (err && err.code === 'SQLITE_BUSY' && retries > 0) {
                retries--;
                console.warn('Database is busy, retrying...');
                setTimeout(attempt, 100); 
            } else if (err) {
                console.error('Failed to submit contact form:', err.message);
                callback(err);
            } else {
                callback(null);
            }
        });
    }

    attempt();
}

app.post('/submit-contact', (req, res) => {
    const { name, email, phone, reason, message } = req.body;

    console.log('Contact form submission:', { name, email, phone, reason, message });

    insertContactForm(req.body, (err) => {
        if (err) {
            return res.status(500).send('Failed to submit contact form. Please try again.');
        }
        return res.send('Thank you for your message! We will get back to you soon.');
    });
});

// app.post('/signup', async (req, res) => {
//     const { username, email, password } = req.body;
//     console.log('Contact form submission:', { username, email, password });

//     if (!username || !email || !password) {
//         return res.status(400).json({ message: "All fields are required!" });
//     }

//     try {
//         const hashedPassword = await bcrypt.hash(password, 10);

//         db.run(
//             'INSERT INTO Signup (Username, Email, Password) VALUES (?, ?, ?)',
//             [username, email, hashedPassword],
//             function (err) {
//                 if (err) {
//                     console.error("Error inserting user:", err.message);
//                     return res.status(500).json({ message: "Error creating account. Email may already be registered." });
//                 }
//                 res.json({ message: "Account created successfully!" });
//             }
//         );
//     } catch (error) {
//         console.error("Hashing error:", error);
//         res.status(500).json({ message: "Server error. Please try again." });
//     }
// });
app.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        console.log("Received signup request:", { username, email });

        // Hash the password before storing it
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert user into the database
        const query = "INSERT INTO Signup (Username, Email, Password) VALUES (?, ?, ?)";
        db.run(query, [username, email, hashedPassword], function (err) {
            if (err) {
                console.error("Database error:", err.message);
                return res.status(500).json({ message: "Failed to create account" });
            }
            res.status(201).json({ message: "Account created successfully!" });
        });

    } catch (error) {
        console.error("Signup error:", error.message);
        res.status(500).json({ message: "Server error, please try again later." });
    }
});

// app.post("/login", async (req, res) => {
//     const { username, password } = req.body;

//     if (!username || !password) {
//         return res.status(400).json({ message: "All fields are required!" });
//     }

//     // Query from the Signup table instead of Login
//     const query = "SELECT * FROM Signup WHERE Username = ?";
//     db.get(query, [username], async (err, user) => {
//         if (err) {
//             console.error("Database error:", err.message);
//             return res.status(500).json({ message: "Database error" });
//         } 
//         if (!user) {
//             console.log("User not found:", username);
//             return res.status(400).json({ message: "Invalid credentials" });
//         }

//         console.log("User found:", user);

//         // Compare the entered password with the hashed password
//         const isMatch = await bcrypt.compare(password, user.Password);
//         if (isMatch) {
//             console.log("Password matched! Redirecting...");
//             res.json({ message: "Login successful", redirect: "{{ url_for('home') }}" });
//         } else {
//             console.log("Incorrect password!");
//             res.status(400).json({ message: "Invalid credentials" });
//         }
//     });
// });

app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    // Query from the Signup table instead of Login
    const query = "SELECT * FROM Signup WHERE Username = ?";
    db.get(query, [username], async (err, user) => {
        if (err) {
            console.error("Database error:", err.message);
            return res.status(500).json({ message: "Database error" });
        } 
        if (!user) {
            console.log("User not found:", username);
            return res.status(400).json({ message: "Invalid credentials" });
        }

        console.log("User found:", user);

        // Compare the entered password with the hashed password
        const isMatch = await bcrypt.compare(password, user.Password);
        if (isMatch) {
            console.log("Password matched! Redirecting...");
            res.json({ 
                message: "Login successful", 
                redirect: "/home" // ✅ Use Flask's defined route 
            });
        } else {
            console.log("Incorrect password!");
            res.status(400).json({ message: "Invalid credentials" });
        }
    });
});


app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});
