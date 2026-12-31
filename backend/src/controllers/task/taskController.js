import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import TaskModel from "../../models/tasks/TaskModel.js";

const MAX_TITLE = 150;
const MAX_DESCRIPTION = 2000;

const findTask = (id) => (mongoose.isValidObjectId(id) ? TaskModel.findById(id) : null);

// what is wrong with the values that were sent, or null. Text that is unchanged
// is accepted, so older tasks longer than the limits can still be edited
const problem = (body, task) => {
  const { title, description, dueDate, priority, status, completed } = body;
  const sent = (value) => value !== undefined && value !== null && value !== "";

  for (const [name, value, max] of [
    ["Title", title, MAX_TITLE],
    ["Description", description, MAX_DESCRIPTION],
  ]) {
    if (!sent(value)) continue;
    if (typeof value !== "string") return `${name} must be text`;
    if (value.length > max && value !== task?.[name.toLowerCase()]) {
      return `${name} can be up to ${max} characters`;
    }
  }
  if (sent(priority) && !["low", "medium", "high"].includes(priority)) return "Unknown priority";
  if (sent(status) && !["active", "inactive", "in_progress"].includes(status)) return "Unknown status";
  if (sent(dueDate) && Number.isNaN(new Date(dueDate).getTime())) return "Invalid date";
  if (sent(completed) && ![true, false, "true", "false"].includes(completed)) {
    return "Completed must be true or false";
  }
  return null;
};

export const createTask = asyncHandler(async (req, res) => {
  try {
    const { title, description, dueDate, priority, status, completed } = req.body;

    const error = problem(req.body);
    if (error) return res.status(400).json({ message: error });

    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Title is required!" });
    }

    if (!description || description.trim() === "") {
      return res.status(400).json({ message: "Description is required!" });
    }

    const task = new TaskModel({
      title,
      description,
      dueDate,
      priority,
      status,
      completed: completed === true || completed === "true",
      user: req.user._id,
    });

    await task.save();

    res.status(201).json(task);
  } catch (error) {
    console.log("Error in createTask: ", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

export const getTasks = asyncHandler(async (req, res) => {
  try {
    const userId = req.user._id;

    if (!userId) {
      return res.status(400).json({ message: "User not found!" });
    }

    const tasks = await TaskModel.find({ user: userId, project: null });

    res.status(200).json({
      length: tasks.length,
      tasks,
    });
  } catch (error) {
    console.log("Error in getTasks: ", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

export const getTask = asyncHandler(async (req, res) => {
  try {
    const userId = req.user._id;

    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Please provide a task id" });
    }

    const task = await findTask(id);

    if (!task || task.project) {
      return res.status(404).json({ message: "Task not found!" });
    }

    if (!task.user.equals(userId)) {
      return res.status(401).json({ message: "Not authorized!" });
    }

    res.status(200).json(task);
  } catch (error) {
    console.log("Error in getTask: ", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

export const updateTask = asyncHandler(async (req, res) => {
  try {
    const userId = req.user._id;

    const { id } = req.params;
    const { title, description, dueDate, priority, status, completed } =
      req.body;

    if (!id) {
      return res.status(400).json({ message: "Please provide a task id" });
    }

    const task = await findTask(id);

    if (!task || task.project) {
      return res.status(404).json({ message: "Task not found!" });
    }

    // check if the user is the owner of the task
    if (!task.user.equals(userId)) {
      return res.status(401).json({ message: "Not authorized!" });
    }

    const error = problem(req.body, task);
    if (error) return res.status(400).json({ message: error });

    // update the task with the new data if provided or keep the old data
    task.title = title || task.title;
    task.description = description || task.description;
    task.dueDate = dueDate === undefined ? task.dueDate : dueDate || null;
    task.priority = priority || task.priority;
    task.status = status || task.status;
    task.completed = completed ?? task.completed;

    await task.save();

    return res.status(200).json(task);
  } catch (error) {
    console.log("Error in updateTask: ", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

export const deleteTask = asyncHandler(async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const task = await findTask(id);

    if (!task || task.project) {
      return res.status(404).json({ message: "Task not found!" });
    }

    // check if the user is the owner of the task
    if (!task.user.equals(userId)) {
      return res.status(401).json({ message: "Not authorized!" });
    }

    await TaskModel.findByIdAndDelete(id);

    return res.status(200).json({ message: "Task deleted successfully!" });
  } catch (error) {
    console.log("Error in deleteTask: ", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// delete all personal tasks; project tasks are left alone
export const deleteAllTasks = asyncHandler(async (req, res) => {
  try {
    const { deletedCount } = await TaskModel.deleteMany({
      user: req.user._id,
      project: null,
    });

    return res.status(200).json({ message: "All tasks deleted successfully!", deletedCount });
  } catch (error) {
    console.log("Error in deleteAllTasks: ", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});
