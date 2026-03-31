import { Router } from "express";
import { UploadController } from "../controllers/upload.controller";
import { upload } from "../middleware/upload.middleware";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/async-handler";

const router = Router();
const controller = new UploadController();

router.post(
  "/upload",
  authMiddleware,
  upload.single("image"),
  asyncHandler(controller.uploadPropertyImage)
);

export { router as uploadRoutes };
