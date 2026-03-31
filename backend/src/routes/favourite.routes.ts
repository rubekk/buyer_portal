import { Router } from "express";
import { FavouriteController } from "../controllers/favourite.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/async-handler";
import { validatePropertyIdParam } from "../middleware/validation.middleware";

const router = Router();
const controller = new FavouriteController();

router.get("/favourites", authMiddleware, asyncHandler(controller.list));
router.post(
  "/favourites/:propertyId",
  authMiddleware,
  validatePropertyIdParam,
  asyncHandler(controller.add)
);
router.delete(
  "/favourites/:propertyId",
  authMiddleware,
  validatePropertyIdParam,
  asyncHandler(controller.remove)
);
router.get(
  "/users/:userId/favourites",
  authMiddleware,
  asyncHandler(controller.listByUserId)
);

export { router as favouriteRoutes };
