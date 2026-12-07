import express from "express";
import { createTask, deleteTask, toggleTask, updateTask } from "../controller/tasks.js";
import { requirePageAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/tasks", requirePageAuth, createTask);
router.post("/tasks/:id/update", requirePageAuth, updateTask);
router.post("/tasks/:id/toggle", requirePageAuth, toggleTask);
router.post("/tasks/:id/delete", requirePageAuth, deleteTask);

export default router;
