import { Capacitor, CapacitorHttp } from "@capacitor/core";

const WAREHOUSE = "https://market-data-api-6e3hfjmgpq-uc.a.run.app";

function nativeKey(): string {
  const w = window as unknown as { __MDC_KEY__?: string };
  return w.__MDC_KEY__ || "";
}

export async function warehouseGet<T = unknown>(path: string): Promise<T> {
  const p = path.startsWith("/") ? path : "/" + path;
  const urlPath = p.startsWith("/v1/") ? p : "/v1" + (p.startsWith("/") ? p : "/" + p);
  if (Capacitor.isNativePlatform()) {
    let key = nativeKey();
    if (!key) {
      try {
        const cfg = await fetch("/mdc.json").then((r) => r.json());
        key = cfg.key || "";
        (window as unknown as { __MDC_KEY__?: string }).__MDC_KEY__ = key;
      } catch {
        key = "";
      }
    }
    const res = await CapacitorHttp.get({
      url: WAREHOUSE + urlPath,
      headers: { Accept: "application/json", "X-API-Key": key },
      connectTimeout: 45000,
      readTimeout: 45000,
    });
    if (res.status >= 400) throw new Error("warehouse " + res.status);
    return res.data as T;
  }
  const r = await fetch(urlPath, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error("warehouse " + r.status);
  return r.json() as Promise<T>;
}
