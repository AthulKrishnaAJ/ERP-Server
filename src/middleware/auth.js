import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw AppError.unauthorized("Not authorized");
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET); // JWT errors mapped in errorHandler
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) throw AppError.unauthorized("User not found or disabled");
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(AppError.forbidden());
