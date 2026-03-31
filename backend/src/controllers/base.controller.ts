import { Response } from "express";

export class BaseController {
  protected ok<T>(res: Response, data: T): void {
    res.status(200).json({ data });
  }

  protected created<T>(res: Response, data: T): void {
    res.status(201).json({ data });
  }

  protected fail(res: Response, statusCode: number, message: string): void {
    res.status(statusCode).json({ message });
  }
}
