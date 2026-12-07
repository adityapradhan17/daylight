import mongoose from "mongoose";
import Task from "../models/task.js";

const priorities = ["Low", "Medium", "High"];
const dashboardUrl = (message) => `/dashboard?message=${encodeURIComponent(message)}`;
const parseDueDate = (value) => {
  if (typeof value !== "string" || !value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date;
};

export const showDashboard = async (req, res, next) => {
  try {
    const filter = ["all", "active", "completed"].includes(req.query.filter) ? req.query.filter : "all";
    const taskFilter = { user: req.user._id };
    if (filter === "active") taskFilter.completed = false;
    if (filter === "completed") taskFilter.completed = true;

    const [tasks, total, completed] = await Promise.all([
      Task.find(taskFilter).sort({ completed: 1, dueDate: 1, createdAt: -1 }).lean(),
      Task.countDocuments({ user: req.user._id }),
      Task.countDocuments({ user: req.user._id, completed: true }),
    ]);

    res.render("dashboard", {
      user: req.user,
      tasks,
      filter,
      total,
      completed,
      active: total - completed,
      message: req.query.message || "",
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const priority = priorities.includes(req.body.priority) ? req.body.priority : "Medium";
    const dueDate = parseDueDate(req.body.dueDate);

    if (!title || title.length > 120 || description.length > 500) {
      return res.redirect(dashboardUrl("Add a task title up to 120 characters. Description can be up to 500."));
    }
    if (dueDate === undefined) {
      return res.redirect(dashboardUrl("Choose a valid due date."));
    }

    await Task.create({ title, description, priority, dueDate, user: req.user._id });
    return res.redirect(dashboardUrl("Task added to your list."));
  } catch (error) {
    return next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).send("Task not found");
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const priority = priorities.includes(req.body.priority) ? req.body.priority : "Medium";
    const dueDate = parseDueDate(req.body.dueDate);

    if (!title || title.length > 120 || description.length > 500) {
      return res.redirect(dashboardUrl("Check the task title and description lengths."));
    }
    if (dueDate === undefined) {
      return res.redirect(dashboardUrl("Choose a valid due date."));
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title, description, priority, dueDate },
      { runValidators: true }
    );
    if (!task) return res.status(404).send("Task not found");
    return res.redirect(dashboardUrl("Task updated."));
  } catch (error) {
    return next(error);
  }
};

export const toggleTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).send("Task not found");
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send("Task not found");

    task.completed = !task.completed;
    await task.save();
    return res.redirect(dashboardUrl(task.completed ? "Nice work — task completed." : "Task moved back to your list."));
  } catch (error) {
    return next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).send("Task not found");
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send("Task not found");
    return res.redirect(dashboardUrl("Task deleted."));
  } catch (error) {
    return next(error);
  }
};
