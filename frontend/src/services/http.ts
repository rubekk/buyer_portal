export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions extends RequestInit {
  token?: string;
  tokenStorageKey?: string;
}

const DEFAULT_JSON_HEADERS: HeadersInit = {
  "Content-Type": "application/json"
};

const API_BASE_URL =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_API_BASE_URL ?? "";

const unwrapDataEnvelope = <T>(value: unknown): T => {
  if (
    value !== null &&
    typeof value === "object" &&
    "data" in value &&
    Object.prototype.hasOwnProperty.call(value, "data")
  ) {
    return (value as { data: T }).data;
  }

  return value as T;
};

export async function httpRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, tokenStorageKey = "auth_token", headers, ...requestOptions } = options;
  const resolvedToken = token ?? localStorage.getItem(tokenStorageKey);
  const authHeader = resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {};

  const isFormData = requestOptions.body instanceof FormData;
  
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers: {
      ...(!isFormData ? DEFAULT_JSON_HEADERS : {}),
      ...authHeader,
      ...(headers ?? {})
    }
  });

  const contentType = response.headers.get("content-type") ?? "";
  const responseBody = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof responseBody === "object" && responseBody !== null && "message" in responseBody
        ? String(responseBody.message)
        : response.statusText || "Request failed";

    throw new ApiError(response.status, message);
  }

  if (!contentType.includes("application/json")) {
    throw new ApiError(
      response.status,
      "Expected JSON response but received non-JSON content. Check API base URL or Vite proxy configuration."
    );
  }

  return unwrapDataEnvelope<T>(responseBody);
}
