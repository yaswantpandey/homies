export type Pin = { latitude: number; longitude: number; pincode: string };

export function addressPin(address?: Partial<Pin> | null): Pin | null {
  if (!address) return null;
  const { latitude, longitude, pincode } = address;
  if (typeof latitude !== "number" || !Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      typeof longitude !== "number" || !Number.isFinite(longitude) || Math.abs(longitude) > 180 ||
      !pincode || !/^\d{6}$/.test(pincode)) return null;
  return { latitude, longitude, pincode };
}

export function osmLink({ latitude, longitude }: Pin) {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`;
}
