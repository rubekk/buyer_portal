import { Router } from "express";
import { authRoutes } from "./auth.routes";
import { userRoutes } from "./user.routes";
import { favouriteRoutes } from "./favourite.routes";
import { propertyRoutes } from "./property.routes";
import { uploadRoutes } from "./upload.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use(userRoutes);
router.use(favouriteRoutes);
router.use(propertyRoutes);
router.use(uploadRoutes);

export { router as apiRoutes };
