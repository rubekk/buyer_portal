import { BaseService } from "./base.service";
import { CreatePropertyInput, Property } from "../models/property.model";
import { PropertyRepository } from "../repositories/property.repository";
import { HttpError } from "../utils/http-error";

export class PropertyService extends BaseService {
  constructor(
    private readonly propertyRepository: PropertyRepository = new PropertyRepository()
  ) {
    super();
  }

  async list(filters: {
    search?: string;
    bedrooms?: number;
    bathrooms?: number;
  } = {}): Promise<Property[]> {
    return this.propertyRepository.findAll(filters);
  }

  async getById(propertyId: number): Promise<Property> {
    const property = await this.propertyRepository.findById(propertyId);

    if (!property) {
      throw new HttpError(404, "Property not found");
    }

    return property;
  }

  async create(input: CreatePropertyInput): Promise<Property> {
    return this.propertyRepository.create(input);
  }

  async update(
    propertyId: number,
    input: Partial<CreatePropertyInput>
  ): Promise<Property> {
    const property = await this.propertyRepository.update(propertyId, input);

    if (!property) {
      throw new HttpError(404, "Property not found");
    }

    return property;
  }
}
