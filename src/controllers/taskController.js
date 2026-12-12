import { STATUS } from "../utils/statusCodes.js";
import AppError from "../utils/AppError.js";
import Task from "../models/Task.js";
import User from "../models/User.js";

const FIELDS = ["title", "description", "assignedTo", "status", "priority", "dueDate"];
const pick = (body) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f] === "" ? undefined : body[f]]));

const populate = (q) => q.populate("assignedTo", "name email department");

export const createTask = async (req, res) => {
  const assignee = await User.findOne({ _id: req.body.assignedTo, role: "user" });
  if (!assignee) throw AppError.badRequest("Assigned user not found");
  const task = await Task.create({ ...pick(req.body), assignedBy: req.user._id });
  res.status(STATUS.CREATED).json(await populate(Task.findById(task._id)));
};

export const getTasks = async (req, res) => {
  const filter = {};
  if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
  if (req.query.status) filter.status = req.query.status;
  res.json(await populate(Task.find(filter).sort({ createdAt: -1 })));
};

export const updateTask = async (req, res) => {
  const data = pick(req.body);
  if (data.assignedTo && !(await User.findOne({ _id: data.assignedTo, role: "user" })))
    throw AppError.badRequest("Assigned user not found");
  const task = await populate(Task.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }));
  if (!task) throw AppError.notFound("Task not found");
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw AppError.notFound("Task not found");
  res.json({ message: "Task deleted" });
};

export const getStats = async (req, res) => {
  const [users, byStatus] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);
  const s = Object.fromEntries(byStatus.map((x) => [x._id, x.count]));
  const pending = s.pending || 0, inProgress = s["in-progress"] || 0, completed = s.completed || 0;
  res.json({ users, tasks: pending + inProgress + completed, pending, inProgress, completed });
};

// ----- user-facing: always scoped to req.user._id -----
export const getMyTasks = async (req, res) => {
  res.json(await Task.find({ assignedTo: req.user._id }).sort({ createdAt: -1 }));
};

export const updateMyTaskStatus = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, assignedTo: req.user._id });
  if (!task) throw AppError.notFound("Task not found");
  task.status = req.body.status;
  await task.save();
  res.json(task);
};
