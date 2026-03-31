import { Request, Response } from "express";
import { BaseController } from "./base.controller";
import { HttpError } from "../utils/http-error";

export class UploadController extends BaseController {
  uploadPropertyImage = async (req: Request, res: Response): Promise<void> => {
    if (!req.file) {
      throw new HttpError(400, "No file uploaded");
    }

    // Return the relative path from the public directory
    const filePath = `/public/uploads/properties/${req.file.filename}`;
    
    this.ok(res, { imageUrl: filePath });
  };
}
