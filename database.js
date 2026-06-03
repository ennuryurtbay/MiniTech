const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./minitech.db", (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log("MiniTech Database Connected");
    }
});

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            brand TEXT NOT NULL,
            condition TEXT NOT NULL,
            original_price REAL NOT NULL,
            second_hand_price REAL NOT NULL,
            description TEXT,
            seller_id INTEGER,
            FOREIGN KEY(seller_id) REFERENCES users(id)
        )
    `);

    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
        if (err) {
            console.error(err.message);
            return;
        }

        if (row.count === 0) {
            const products = [
                ["iPhone 15", "Apple", "Çok İyi", 65000, 50000, "Kutulu temiz cihaz", 0],
                ["iPhone 14 Pro", "Apple", "İyi", 55000, 42000, "Pil sağlığı %92", 0],
                ["Galaxy S24", "Samsung", "Çok İyi", 45000, 35000, "Garantili cihaz", 0],
                ["MacBook Air M2", "Apple", "İyi", 48000, 37000, "13 inç, hafif kullanım", 0],
                ["MacBook Pro M3", "Apple", "Çok İyi", 78000, 65000, "16 GB RAM, temiz cihaz", 0],
                ["PlayStation 5", "Sony", "Çok İyi", 32000, 26000, "2 kol ile birlikte", 0],
                ["Xbox Series X", "Microsoft", "İyi", 29000, 23000, "Kutulu oyun konsolu", 0],
                ["RTX 4070", "MSI", "Çok İyi", 31000, 25000, "Gaming ekran kartı", 0],
                ["RTX 3080", "ASUS", "İyi", 24000, 19000, "Temiz kullanılmış ekran kartı", 0],
                ["iPad Air", "Apple", "Çok İyi", 28000, 22000, "64 GB tablet", 0]
            ];

            products.forEach(product => {
                db.run(
                    `INSERT INTO products
                    (name, brand, condition, original_price, second_hand_price, description, seller_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    product
                );
            });

            console.log("Sample products added.");
        }
    });
});

module.exports = db;