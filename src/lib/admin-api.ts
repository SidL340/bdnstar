export async function adminFetch<T>(table: string): Promise<T[]> {
  const res = await fetch(`/api/admin/resource/${table}`, {
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'डाटा लोड गर्न समस्या आयो।');
  }
  return (json.data as T[]) ?? [];
}

export async function adminCreate<T>(
  table: string,
  payload: Record<string, unknown> | Record<string, unknown>[]
): Promise<T> {
  const res = await fetch(`/api/admin/resource/${table}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'रेकर्ड सुरक्षित गर्न समस्या आयो।');
  }
  return json.data as T;
}

export async function adminUpdate<T>(
  table: string,
  payload: { id: string | number; [key: string]: unknown }
): Promise<T> {
  const res = await fetch(`/api/admin/resource/${table}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'रेकर्ड अद्यावधिक गर्न समस्या आयो।');
  }
  return json.data as T;
}

export async function adminDelete(table: string, id: string | number): Promise<void> {
  const res = await fetch(
    `/api/admin/resource/${table}?id=${encodeURIComponent(String(id))}`,
    { method: 'DELETE' }
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'रेकर्ड मेटाउन समस्या आयो।');
  }
}
