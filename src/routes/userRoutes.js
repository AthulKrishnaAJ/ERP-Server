import { Router } from "express";
import { body, param } from "express-validator";
import { createUser, getUsers, getUser, updateUser, deleteUser } from "../controllers/userController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.use(protect, authorize("admin"));

const idRule = param("id").isMongoId().withMessage("Invalid id");

router
  .route("/")
  .post(
    [
      body("name").trim().notEmpty().withMessage("Name required"),
      body("email").isEmail().withMessage("Valid email required"),
      body("phone")
        .custom((v) => String(v ?? "").replace(/\D/g, "").length >= 5)
        .withMessage("Phone number with at least 5 digits required"),
    ],
    validate,
    createUser
  )
  .get(getUsers);

router
  .route("/:id")
  .get(idRule, validate, getUser)
  .put(
    [
      idRule,
      body("email").optional().isEmail().withMessage("Valid email required"),
      body("password").optional({ values: "falsy" }).isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    ],
    validate,
    updateUser
  )
  .delete(idRule, validate, deleteUser);

export default router;
