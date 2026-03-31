import { Request, Response } from "express";
import { BaseController } from "./base.controller";
import { PropertyService } from "../services/property.service";

export class PropertyController extends BaseController {
  constructor(
    private readonly propertyService: PropertyService = new PropertyService()
  ) {
    super();
  }

  list = async (req: Request, res: Response): Promise<void> => {
    const filters = {
      search: req.query.search as string,
      bedrooms: req.query.bedrooms ? Number(req.query.bedrooms) : undefined,
      bathrooms: req.query.bathrooms ? Number(req.query.bathrooms) : undefined
    };
    const properties = await this.propertyService.list(filters);
    this.ok(res, properties);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const propertyId = Number(req.params.propertyId);
    const property = await this.propertyService.getById(propertyId);
    this.ok(res, property);
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const property = await this.propertyService.create(req.body);
    this.created(res, property);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const propertyId = Number(req.params.propertyId);
    const property = await this.propertyService.update(propertyId, req.body);
    this.ok(res, property);
  };
}
