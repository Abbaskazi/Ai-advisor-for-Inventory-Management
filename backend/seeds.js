require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
    {
        productId: "PRD-001",
        sku: "SKU-ELEC-001",
        name: "Wireless Earbuds Pro",
        category: "ELECTRONICS",
        currentPrice: 79.99,
        stockLevel: 45,
        reorderThreshold: 20,
        demandVelocity: 3,
        status: "ACTIVE"
    },
    {
        productId: "PRD-002",
        sku: "SKU-ELEC-002",
        name: "USB-C Hub 7-Port",
        category: "ELECTRONICS",
        currentPrice: 34.99,
        stockLevel: 120,
        reorderThreshold: 30,
        demandVelocity: 1,
        status: "ACTIVE"
    },
    {
        productId: "PRD-003",
        sku: "SKU-APP-001",
        name: "Organic Cotton T-Shirt",
        category: "APPAREL",
        currentPrice: 24.99,
        stockLevel: 8,
        reorderThreshold: 15,
        demandVelocity: 12,
        status: "PRICE_REVIEW_PENDING"
    },
    {
        productId: "PRD-004",
        sku: "SKU-APP-002",
        name: "Running Shorts — Navy",
        category: "APPAREL",
        currentPrice: 39.99,
        stockLevel: 55,
        reorderThreshold: 20,
        demandVelocity: 2,
        status: "ACTIVE"
    },
    {
        productId: "PRD-005",
        sku: "SKU-HOME-001",
        name: "Ceramic Pour-Over Set",
        category: "HOME",
        currentPrice: 49.99,
        stockLevel: 22,
        reorderThreshold: 10,
        demandVelocity: 4,
        status: "ACTIVE"
    },
    {
        productId: "PRD-006",
        sku: "SKU-HOME-002",
        name: "LED Desk Lamp — Dimmable",
        category: "HOME",
        currentPrice: 59.99,
        stockLevel: 0,
        reorderThreshold: 15,
        demandVelocity: 0,
        status: "OUT_OF_STOCK"
    },
    {
        productId: "PRD-007",
        sku: "SKU-ELEC-003",
        name: "Portable Charger 20K",
        category: "ELECTRONICS",
        currentPrice: 44.99,
        stockLevel: 18,
        reorderThreshold: 25,
        demandVelocity: 8,
        status: "ACTIVE"
    },
    {
        productId: "PRD-008",
        sku: "SKU-APP-003",
        name: "Hoodie — Heather Grey",
        category: "APPAREL",
        currentPrice: 54.99,
        stockLevel: 11,
        reorderThreshold: 12,
        demandVelocity: 15,
        status: "ACTIVE"
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected");

        await Product.deleteMany({});
        await Product.insertMany(products);

        console.log(`${products.length} products inserted successfully`);

        await mongoose.disconnect();

        console.log("Database connection closed");
    } catch (error) {
        console.error("Seed failed:", error.message);
        process.exit(1);
    }
}

seedDatabase();