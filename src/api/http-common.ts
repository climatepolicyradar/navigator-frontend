interface IGetParams {
  apiUrl: string;
  path: string;
  searchParams?: Record<string, string | string[] | undefined>;
  signal?: AbortSignal;
}

export const searchApiError = (status: number): Error => {
  return Object.assign(new Error(`Search API error: ${status}`), { status });
};

/**
 * GET one search API endpoint, returning its parsed body, or null when it 404s.
 */
export const get = async <T>({ apiUrl, path, searchParams, signal }: IGetParams): Promise<T | null> => {
  const url = new URL(`${apiUrl.replace(/\/$/, "")}${path}`);

  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    if (value === undefined) {
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, item));
    } else {
      url.searchParams.set(key, value);
    }
  });

  const res = await fetch(url, { signal });
  if (res.status === 404) {
    await res.text();
    return null;
  }

  if (!res.ok) {
    await res.text();
    throw searchApiError(res.status);
  }

  return res.json() as Promise<T>;
};
