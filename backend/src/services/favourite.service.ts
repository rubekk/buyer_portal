import { Favourite } from "../models/favourite.model";
import { FavouriteRepository } from "../repositories/favourite.repository";
import { BaseService } from "./base.service";
import { HttpError } from "../utils/http-error";
import { UserRole } from "../models/user.model";

export class FavouriteService extends BaseService {
  constructor(
    private readonly favouriteRepository: FavouriteRepository = new FavouriteRepository()
  ) {
    super();
  }

  async listByUser(userId: number): Promise<Favourite[]> {
    return this.favouriteRepository.listByUserId(userId);
  }

  async add(userId: number, propertyId: string): Promise<Favourite> {
    if (!propertyId.trim()) {
      throw new HttpError(400, "propertyId is required");
    }

    return this.favouriteRepository.add(userId, propertyId);
  }

  async remove(userId: number, propertyId: string): Promise<void> {
    const deleted = await this.favouriteRepository.remove(userId, propertyId);

    if (!deleted) {
      throw new HttpError(404, "Favourite not found");
    }
  }

  async listByUserIdAsAdmin(
    targetUserId: number,
    requestingUserRole: UserRole
  ): Promise<Favourite[]> {
    if (requestingUserRole !== "admin") {
      throw new HttpError(401, "Only admin can view other users' favourites");
    }

    return this.favouriteRepository.listByUserId(targetUserId);
  }
}
