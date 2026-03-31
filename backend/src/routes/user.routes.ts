import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/async-handler";
import { validateUpdateUserInput } from "../middleware/validation.middleware";

const router = Router();
const controller = new UserController();

router.get("/me", authMiddleware, asyncHandler(controller.me));
router.get("/users", authMiddleware, asyncHandler(controller.listUsers));
router.put(
  "/me",
  authMiddleware,
  validateUpdateUserInput,
  asyncHandler(controller.updateUser)
);

export { router as userRoutes };
