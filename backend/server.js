const express = require("express");
const cors = require("cors");

const mongoose = require("mongoose");
const productRoutes = require("./routes/productRoutes");
const app = express();

const suggestionRoutes = require("./routes/suggestionRoutes");

require("dotenv").config();
app.use(cors());
app.use(express.json());
app.use("/api/products", productRoutes);
app.use("/api/suggestions", suggestionRoutes);
app.get("/api/health", (req, res) => {
    res.json({
        status: "UP",
        message: "StockPulse backend is running"
    });
});
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
});