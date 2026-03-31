import { Request, Response } from "express";
import { BaseController } from "./base.controller";
import { FavouriteService } from "../services/favourite.service";
import { HttpError } from "../utils/http-error";

export class FavouriteController extends BaseController {
  constructor(
    private readonly favouriteService: FavouriteService = new FavouriteService()
  ) {
    super();
  }

  list = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    const favourites = await this.favouriteService.listByUser(req.user.id);
    this.ok(res, favourites);
  };

  add = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    const favourite = await this.favouriteService.add(req.user.id, req.params.propertyId);
    this.created(res, favourite);
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    await this.favouriteService.remove(req.user.id, req.params.propertyId);
    this.ok(res, { message: "Favourite removed" });
  };

  listByUserId = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new HttpError(400, "userId must be a positive integer");
    }

    const favourites = await this.favouriteService.listByUserIdAsAdmin(userId, req.user.role);
    this.ok(res, favourites);
  };
}
