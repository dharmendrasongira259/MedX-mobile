import { API_CONFIG } from '../config/apiConfig';

type FormValue = string | number | boolean | null | undefined;

export type UploadAsset = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

export type ApiRecord = Record<string, unknown>;

export class ApiError extends Error {
  readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

function encodeForm(data: Record<string, FormValue>) {
  return Object.entries(data)
    .filter(
      (entry): entry is [string, Exclude<FormValue, null | undefined>] => {
        return entry[1] !== null && entry[1] !== undefined;
      },
    )
    .map(([key, value]) => {
      return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
    })
    .join('&');
}

function parseRecords(responseText: string): ApiRecord[] {
  let parsed: unknown;

  try {
    parsed = JSON.parse(responseText);
    if (typeof parsed === 'string') {
      parsed = JSON.parse(parsed);
    }
  } catch {
    throw new ApiError(
      'The server returned an unreadable response. Please try again.',
    );
  }

  if (Array.isArray(parsed)) {
    return parsed.filter((value): value is ApiRecord => {
      return (
        typeof value === 'object' && value !== null && !Array.isArray(value)
      );
    });
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const record = parsed as Record<string, unknown>;
    if (Array.isArray(record.d)) {
      return record.d.filter((value): value is ApiRecord => {
        return (
          typeof value === 'object' && value !== null && !Array.isArray(value)
        );
      });
    }
    return [record];
  }

  throw new ApiError(
    'The server returned an unexpected response. Please try again.',
  );
}

async function requestText(url: string, init: RequestInit) {
  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      credentials: 'include',
      headers: {
        Accept: 'application/json, text/plain, */*',
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(
      'Could not reach MedX Global. Check your connection and try again.',
    );
  }

  if (!response.ok) {
    throw new ApiError(
      'MedX Global could not complete that request. Please try again.',
      response.status,
    );
  }

  try {
    return await response.text();
  } catch {
    throw new ApiError(
      'The server response could not be read. Please try again.',
    );
  }
}

export async function hasAuthenticatedSession() {
  let response: Response;

  try {
    response = await fetch(API_CONFIG.sessionCheckUrl, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'text/html,application/xhtml+xml' },
    });
  } catch {
    throw new ApiError(
      'Could not reach MedX Global. Check your connection and try again.',
    );
  }

  if (!response.ok) {
    throw new ApiError(
      'MedX Global could not verify your session. Please try again.',
      response.status,
    );
  }

  const finalUrl = response.url.toLowerCase().split('?')[0];
  let responseText: string;

  try {
    responseText = await response.text();
  } catch {
    throw new ApiError(
      'The server response could not be read. Please try again.',
    );
  }

  const redirectedToLogin = finalUrl.endsWith('/login.aspx');
  const containsLoginForm = /id=["']txtusername["']/i.test(responseText);
  return !redirectedToLogin && !containsLoginForm;
}

export async function initializeSession() {
  await requestText(API_CONFIG.loginPageUrl, {
    method: 'GET',
    headers: { Accept: 'text/html,application/xhtml+xml' },
  });
}

export async function postForm(
  url: string,
  data: Record<string, FormValue>,
): Promise<ApiRecord[]> {
  const responseText = await requestText(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: encodeForm(data),
  });

  return parseRecords(responseText);
}

export async function getJson(url: string): Promise<ApiRecord[]> {
  const responseText = await requestText(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  return parseRecords(responseText);
}

export async function postMultipart(
  url: string,
  fields: Record<string, FormValue>,
  fileField: string,
  file: UploadAsset,
): Promise<ApiRecord[]> {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      formData.append(key, String(value));
    }
  });
  formData.append(fileField, {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);

  const responseText = await requestText(url, {
    method: 'POST',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    body: formData,
  });

  return parseRecords(responseText);
}

export function requestHandlerUrl(type: string) {
  return `${API_CONFIG.requestHandlerUrl}?type=${encodeURIComponent(type)}`;
}
