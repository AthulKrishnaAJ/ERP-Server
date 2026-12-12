import { STATUS } from "../utils/statusCodes.js";
import AppError from "../utils/AppError.js";
import User from "../models/User.js";
import Task from "../models/Task.js";
import { generateDefaultPassword } from "../utils/credentials.js";

const FIELDS = ["name", "email", "phone", "department", "designation", "isActive"];

export const createUser = async (req, res, next) => {
  try {
    const { email } = req.body;
    const findUser = await User.findOne({ email: String(email).toLowerCase() });
    if (findUser) {
      throw AppError.conflict("Email already in use");
    }
    const initialPassword = generateDefaultPassword(email, req.body.phone);
    const user = await User.create({
      ...Object.fromEntries(FIELDS.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]])),
      password: initialPassword, // hashed by the model's pre-save hook
      role: "user",
      createdBy: req.user._id,
    });
    const { password, ...safe } = user.toObject();
    // returned once so the admin can hand the credentials to the user
    res.status(STATUS.CREATED).json({ ...safe, initialPassword });
  } catch (error) {
    next(error);
  }

};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: "user" }).sort({ createdAt: -1 });
    const counts = await Task.aggregate([{ $group: { _id: "$assignedTo", count: { $sum: 1 } } }]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    res.status(STATUS.OK).json(users.map((u) => ({ ...u.toObject(), taskCount: map[String(u._id)] || 0 })));
  } catch (error) {
    next(error);
  }

};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "user" });
    if (!user) throw AppError.notFound("User not found");
    const tasks = await Task.find({ assignedTo: user._id }).sort({ createdAt: -1 });
    res.status(STATUS.OK).json({ user, tasks });
  } catch (error) {
    next(error);
  }

};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "user" });
    if (!user) throw AppError.notFound("User not found");
    if (req.body.email && req.body.email.toLowerCase() !== user.email) {
      if (await User.findOne({ email: req.body.email.toLowerCase() }))
        throw AppError.conflict("Email already in use");
    }
    FIELDS.forEach((f) => req.body[f] !== undefined && (user[f] = req.body[f]));
    if (req.body.password) user.password = req.body.password; // re-hashed by pre-save
    await user.save();
    const { password, ...safe } = user.toObject();
    res.json(safe);
  } catch (error) {
    next(error);
  }

};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, role: "user" });
    if (!user) throw AppError.notFound("User not found");
    await Task.deleteMany({ assignedTo: user._id });
    res.json({ message: "User and their tasks deleted" });
  } catch (error) {
    next(error);
  }
};
