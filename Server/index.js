import express from "express";
import cors from "cors";
import todoRoutes from "./routes/todo.js";
import dotenv from "dotenv";
dotenv.config();

const port = process.env.PORT || 5000;
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/todos", todoRoutes);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});