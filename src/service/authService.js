import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

export const loginService = async (email, password) => {
    const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");

    // same message for every failure so we don't reveal which accounts exist
    if (!user || !user.isActive || !(await user.matchPassword(password))) {
        throw AppError.unauthorized("Invalid email or password");
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    });

    return {
        token,
        user: { name: user.name, email: user.email, role: user.role },
    };
};
