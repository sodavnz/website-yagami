export interface WifiSettings {
  ssid: string;
  password: string;
  security_type: 'WPA' | 'WEP' | 'nopass';
  is_active: boolean;
}

export const defaultWifiSettings: WifiSettings = {
  ssid: 'YAGAMI WIFI',
  password: '12345678',
  security_type: 'WPA',
  is_active: true,
};

export function getWifiStorageKey(branchId?: string | number | null) {
  return `wifi-settings:${branchId || 'demo'}`;
}

export function escapeWifiValue(value: string) {
  return value.replace(/([\\;,:"'])/g, '\\$1');
}

export function buildWifiPayload(settings: WifiSettings) {
  const ssid = escapeWifiValue(settings.ssid.trim());
  const password = escapeWifiValue(settings.password);

  if (settings.security_type === 'nopass') {
    return `WIFI:T:nopass;S:${ssid};;`;
  }

  return `WIFI:T:${settings.security_type};S:${ssid};P:${password};;`;
}

export function loadLocalWifiSettings(branchId?: string | number | null) {
  if (typeof window === 'undefined') return defaultWifiSettings;

  try {
    const raw = window.localStorage.getItem(getWifiStorageKey(branchId));
    if (!raw) return defaultWifiSettings;

    return { ...defaultWifiSettings, ...JSON.parse(raw) } as WifiSettings;
  } catch {
    return defaultWifiSettings;
  }
}

export function saveLocalWifiSettings(branchId: string | number | null | undefined, settings: WifiSettings) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(getWifiStorageKey(branchId), JSON.stringify(settings));
}

