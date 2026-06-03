const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Register
app.post("/register", async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.json({ success: false, message: "Please fill all fields" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
        "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
        [username, email, hashedPassword],
        function (err) {
            if (err) {
                return res.json({ success: false, message: "Email already exists" });
            }

            res.json({ success: true, message: "Registration successful" });
        }
    );
});

// Login
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
        if (err) {
            return res.json({ success: false, message: "Database error" });
        }

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({ success: false, message: "Wrong password" });
        }

        res.json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    });
});

// Get all products
app.get("/products", (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) {
            return res.json({ success: false, message: "Database error" });
        }

        res.json(rows);
    });
});

// Get single product
app.get("/products/:id", (req, res) => {
    const id = req.params.id;

    db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
        if (err) {
            return res.json({ success: false, message: "Database error" });
        }

        res.json(row);
    });
});

// Add product
app.post("/products", (req, res) => {
    const {
        name,
        brand,
        condition,
        original_price,
        second_hand_price,
        description,
        seller_id
    } = req.body;

    db.run(
        `INSERT INTO products 
        (name, brand, condition, original_price, second_hand_price, description, seller_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, brand, condition, original_price, second_hand_price, description, seller_id],
        function (err) {
            if (err) {
                return res.json({ success: false, message: "Product could not be added" });
            }

            res.json({ success: true, message: "Product added successfully" });
        }
    );
});

// Update product
app.put("/products/:id", (req, res) => {
    const id = req.params.id;

    const {
        name,
        brand,
        condition,
        original_price,
        second_hand_price,
        description
    } = req.body;

    db.run(
        `UPDATE products 
         SET name = ?, brand = ?, condition = ?, original_price = ?, second_hand_price = ?, description = ?
         WHERE id = ?`,
        [name, brand, condition, original_price, second_hand_price, description, id],
        function (err) {
            if (err) {
                return res.json({ success: false, message: "Product could not be updated" });
            }

            res.json({ success: true, message: "Product updated successfully" });
        }
    );
});

// Delete product
app.delete("/products/:id", (req, res) => {
    const id = req.params.id;

    db.run("DELETE FROM products WHERE id = ?", [id], function (err) {
        if (err) {
            return res.json({ success: false, message: "Product could not be deleted" });
        }

        res.json({ success: true, message: "Product deleted successfully" });
    });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});