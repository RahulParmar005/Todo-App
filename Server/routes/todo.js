import { Router } from "express";
import pool from "../db.js";
import { all } from "axios";

const router = Router();

// create new todo
router.post("/", async (req, res) => {
    try {
        const { description, completed } = req.body;
        if(!description) {
            return res.status(400).send({ message: "Description is required" });
        }
        const newTodo = await pool.query(
            "INSERT INTO todo (description, completed) VALUES ($1, $2) RETURNING *;",
            [description, completed || false]
        );
        res.json(newTodo.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// Get all todos
router.get("/", async (req, res) => {
    try {
        const allTodos = await pool.query("SELECT * FROM todo;");
        res.json(allTodos.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send({ message: "Server error" });
    }
});

// Edit todo
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { description, completed } = req.body;
        if(!description) {
            return res.status(400).send({ message: "Description is required" });
        }
        const editData = await pool.query("UPDATE todo SET description = $1, completed = $2 WHERE id = $3 RETURNING *;",
            [description, completed, id]
        );
        if(editData.rows.length === 0) {
            return res.status(404).send({ message: "Todo not found" });
        }
        res.json({
            message: "Todo was updated",
            todo: editData.rows[0]
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send({ message: "Server error" });
    }
});

// Delete todo
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const deletedTodo = await pool.query("DELETE FROM todo WHERE id = $1 RETURNING *;",
            [id]
        );
        if(deletedTodo.rowCount === 0) {
            return res.status(404).send({ message: "Todo not found" });
        }
        res.json({
            message: "Todo was deleted",
            todo: deletedTodo.rows[0]
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send({ message: "Server error" });
    }
})

export default router;  