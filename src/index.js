import app from "./app.js";
import pool from "./config/pool.config.js";

const PORT = process.env.PORT || 3000;
const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        const result = await pool.query("SELECT current_database()");

        console.log("Database connected successfully");
        console.log("Connected Database:", result.rows[0].current_database);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();