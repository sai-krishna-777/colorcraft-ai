const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE + path, { signal: AbortSignal.timeout(180000), ...init, headers: { ...init?.headers, ...auth() } }).catch(() => {
    throw new Error("No response from the server. Check the backend is running, then retry.");
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "Check your inputs and try again.");
  }
  return data as T;
}

export type Options = Record<"object_name" | "description" | "style" | "age_group" | "complexity" | "orientation", string>;

export const getStatus = () => request<{ api_key_configured: boolean }>("/api/settings/status");

export const generate = (options: Options) =>
  request<{ id: string }>("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

export const imageUrl = (id: string) => `${BASE}/api/images/${id}`;

const json = (body: unknown) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export type Row = { name: string; status: string; id?: string; error?: string };
export type Item = { id: string; name: string };
export const saveImage = (id: string, name: string) => request("/api/gallery/save", json({ id, name }));
export const listGallery = (q: string) => request<Item[]>(`/api/gallery?q=${encodeURIComponent(q)}`);
export const removeImage = (id: string) => request(`/api/gallery/${id}`, { method: "DELETE" });
export const bulkStart = (items: string[]) => request<{ job_id: string }>("/api/generate/bulk", json({ items }));
export const bulkStatus = (job: string) => request<Row[]>(`/api/generate/status/${job}`);

export async function createPdf(book: object): Promise<Blob> {
  const res = await fetch(`${BASE}/api/pdf/create`, { ...json(book), headers: { "Content-Type": "application/json", ...auth() } });
  if (!res.ok) throw new Error("Could not create the PDF. Check the title length and that the pages still exist.");
  return res.blob();
}

function auth() {
  return { "X-Access-Key": localStorage.getItem("accessKey") ?? "" };
}
