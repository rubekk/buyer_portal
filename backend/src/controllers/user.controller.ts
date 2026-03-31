import { Request, Response } from "express";
import { BaseController } from "./base.controller";
import { UserService } from "../services/user.service";
import { HttpError } from "../utils/http-error";

export class UserController extends BaseController {
  constructor(private readonly userService: UserService = new UserService()) {
    super();
  }

  me = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    const user = await this.userService.getCurrentUser(req.user.id);
    this.ok(res, user);
  };

  listUsers = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    const users = await this.userService.listUsers(req.user.role);

    this.ok(res, users);
  };

  updateUser = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new HttpError(401, "Unauthorized");
    }

    const user = await this.userService.updateUser(req.user.id, req.body);
    this.ok(res, user);
  };
}
