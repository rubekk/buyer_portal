import { QueryResult, QueryResultRow } from "pg";
import { pool } from "../db/pool";

export class BaseRepository {
  protected async query<T extends QueryResultRow>(
    text: string,
    params: unknown[] = []
  ): Promise<QueryResult<T>> {
    return pool.query<T>(text, params);
  }
}
