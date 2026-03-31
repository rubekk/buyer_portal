import { Router } from "express";
import { PropertyController } from "../controllers/property.controller";
import { asyncHandler } from "../utils/async-handler";
import {
  validateCreatePropertyInput,
  validateNumericPropertyIdParam,
  validateUpdatePropertyInput
} from "../middleware/validation.middleware";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();
const controller = new PropertyController();

router.get("/properties", asyncHandler(controller.list));
router.get(
  "/properties/:propertyId",
  validateNumericPropertyIdParam,
  asyncHandler(controller.getById)
);
router.post(
  "/properties",
  authMiddleware,
  validateCreatePropertyInput,
  asyncHandler(controller.create)
);
router.put(
  "/properties/:propertyId",
  authMiddleware,
  validateNumericPropertyIdParam,
  validateUpdatePropertyInput,
  asyncHandler(controller.update)
);

export { router as propertyRoutes };
