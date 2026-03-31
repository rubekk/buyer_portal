import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { asyncHandler } from "../utils/async-handler";
import {
  validateLoginInput,
  validateRegisterInput
} from "../middleware/validation.middleware";

const router = Router();
const controller = new AuthController();

router.post("/register", validateRegisterInput, asyncHandler(controller.register));
router.post("/login", validateLoginInput, asyncHandler(controller.login));

export { router as authRoutes };
