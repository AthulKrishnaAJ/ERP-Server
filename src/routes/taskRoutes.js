import { Router } from "express";
import { body, param } from "express-validator";
import {
  createTask, getTasks, updateTask, deleteTask, getStats, getMyTasks, updateMyTaskStatus,
} from "../controllers/taskController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.use(protect);

const idRule = param("id").isMongoId().withMessage("Invalid id");
const statusRule = body("status").isIn(["pending", "in-progress", "completed"]).withMessage("Invalid status");

// user routes (declared before /:id)
router.get("/my", authorize("user"), getMyTasks);
router.get("/stats", authorize("admin"), getStats);
router.patch("/:id/status", authorize("user"), [idRule, statusRule], validate, updateMyTaskStatus);

// admin routes
router
  .route("/")
  .post(
    authorize("admin"),
    [
      body("title").trim().notEmpty().withMessage("Title required"),
      body("assignedTo").isMongoId().withMessage("Assign the task to a user"),
      body("priority").optional().isIn(["low", "medium", "high"]).withMessage("Invalid priority"),
    ],
    validate,
    createTask
  )
  .get(authorize("admin"), getTasks);

router
  .route("/:id")
  .put(authorize("admin"), [idRule], validate, updateTask)
  .delete(authorize("admin"), [idRule], validate, deleteTask);

export default router;
