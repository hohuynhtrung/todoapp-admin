const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:4000/api/admin";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type Query = Record<
  string,
  string | number | boolean | undefined | null
>;

type RequestOptions = {
  method?: string;
  body?: unknown;
  query?: Query;
  // false: không gắn token và không tự làm mới khi gặp 401 (đăng nhập, xác thực 2FA, đăng xuất)
  auth?: boolean;
};

// Access token chỉ nằm trong bộ nhớ (không lưu localStorage để XSS không lấy được)
let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

// AuthProvider đăng ký hàm này để biết khi nào phiên đã mất (hết hạn, bị khóa, bị đăng xuất từ nơi khác)
let sessionLostHandler: ((reason: string) => void) | null = null;
export const onSessionLost = (handler: ((reason: string) => void) | null) => {
  sessionLostHandler = handler;
};

function withQuery(path: string, query?: Query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "")
      params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

function send(
  path: string,
  { method = "GET", body, query, auth = true }: RequestOptions,
) {
  // X-Admin-Client buộc trình duyệt kiểm tra CORS trước (chống gọi chéo trang), server yêu cầu ở /refresh và /logout
  const headers: Record<string, string> = { "X-Admin-Client": "1" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return fetch(`${BASE_URL}${withQuery(path, query)}`, {
    method,
    headers,
    credentials: "include", // gửi và nhận cookie refresh token
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function toApiError(res: Response) {
  try {
    const json = await res.json();
    const e = json?.error;
    return new ApiError(
      res.status,
      e?.code ?? "UNKNOWN",
      e?.message ?? res.statusText,
      e?.details,
    );
  } catch {
    return new ApiError(res.status, "UNKNOWN", res.statusText);
  }
}

// ----- Làm mới token -----
let refreshing: Promise<boolean> | null = null;

async function doRefresh() {
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "X-Admin-Client": "1" },
    credentials: "include",
  });
  if (!res.ok) {
    accessToken = null;
    return false;
  }
  const json = await res.json();
  accessToken = json.data.accessToken as string;
  return true;
}

// Chỉ một lần làm mới tại một thời điểm: trong cùng tab (dùng chung một Promise) và giữa các tab
// (Web Locks). Server xoay vòng token nên hai lần làm mới cùng lúc sẽ bị coi là đánh cắp token.
export function refreshAccessToken(): Promise<boolean> {
  if (!refreshing) {
    const run = () => doRefresh();
    const task =
      typeof navigator !== "undefined" && navigator.locks
        ? navigator.locks.request("admin-refresh", run)
        : run();
    refreshing = task.finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

// Mất quyền vào admin console giữa chừng: coi như phiên đã kết thúc
const ACCESS_LOST: Record<string, string> = {
  ACCOUNT_LOCKED: "Your account has been locked.",
  NO_ADMIN_ACCESS: "Your access to the admin console was removed.",
};

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  let res = await send(path, options);

  // Access token hết hạn: làm mới rồi gửi lại đúng một lần
  if (res.status === 401 && options.auth !== false) {
    if (await refreshAccessToken()) {
      res = await send(path, options);
    } else {
      sessionLostHandler?.("Your session ended. Please sign in again.");
      throw await toApiError(res);
    }
  }

  if (!res.ok) {
    const error = await toApiError(res);
    if (
      options.auth !== false &&
      res.status === 403 &&
      ACCESS_LOST[error.code]
    ) {
      sessionLostHandler?.(ACCESS_LOST[error.code]);
    }
    throw error;
  }

  const json = await res.json();
  return json.data as T;
}

// Tải file (CSV): phải gọi bằng fetch để gắn được token, không dùng thẻ <a href> trực tiếp
export async function download(path: string, filename: string, query?: Query) {
  let res = await send(path, { query });
  if (res.status === 401 && (await refreshAccessToken()))
    res = await send(path, { query });
  if (!res.ok) throw await toApiError(res);

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
