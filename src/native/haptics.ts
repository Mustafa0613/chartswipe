import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

export function buzzNative(ms: number | number[]) {
  if (!Capacitor.isNativePlatform()) return;
  const pattern = Array.isArray(ms) ? ms : [ms];
  const strong = pattern.some((n) => n >= 20);
  Haptics.impact({ style: strong ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {});
}
