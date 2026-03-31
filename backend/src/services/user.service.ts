import { PublicUser, UserRole } from "../models/user.model";
import { UserRepository } from "../repositories/user.repository";
import { HttpError } from "../utils/http-error";
import { BaseService } from "./base.service";

export class UserService extends BaseService {
  constructor(private readonly userRepository: UserRepository = new UserRepository()) {
    super();
  }

  async getCurrentUser(userId: number): Promise<PublicUser> {
    const user = await this.userRepository.findPublicById(userId);

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    return user;
  }

  async listUsers(requestingUserRole: UserRole): Promise<PublicUser[]> {
    if (requestingUserRole !== "admin") {
      throw new HttpError(401, "Only admin can list users");
    }

    return this.userRepository.listPublicUsers();
  }

  async updateUser(
    userId: number,
    params: { name?: string; role?: UserRole }
  ): Promise<PublicUser> {
    const user = await this.userRepository.updateUser(userId, params);

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    return user;
  }
}
