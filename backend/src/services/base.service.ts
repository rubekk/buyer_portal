export class BaseService {
  protected nowIso(): string {
    return new Date().toISOString();
  }
}
