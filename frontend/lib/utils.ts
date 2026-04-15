import { ShipmentStatus, TruckType, CargoType } from "./types";

export function statusLabel(status: ShipmentStatus): string {
  const map: Record<ShipmentStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    in_transit: "In Transit",
    at_checkpoint: "At Checkpoint",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  return map[status];
}

export function statusColor(status: ShipmentStatus): string {
  const map: Record<ShipmentStatus, string> = {
    pending: "bg-gray-100 text-gray-600",
    confirmed: "bg-blue-100 text-blue-700",
    in_transit: "bg-blue-100 text-blue-700",
    at_checkpoint: "bg-yellow-100 text-yellow-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };
  return map[status];
}

export function statusDot(status: ShipmentStatus): string {
  const map: Record<ShipmentStatus, string> = {
    pending: "bg-gray-400",
    confirmed: "bg-blue-500",
    in_transit: "bg-blue-500",
    at_checkpoint: "bg-yellow-500",
    delivered: "bg-green-500",
    cancelled: "bg-red-500",
  };
  return map[status];
}

export function truckTypeLabel(type: TruckType): string {
  const map: Record<TruckType, string> = {
    "semi-trailer": "Semi-Trailer",
    flatbed: "Flatbed",
    tanker: "Tanker",
    box: "Box Truck",
    pickup: "Pickup",
  };
  return map[type];
}

export function cargoTypeLabel(type: CargoType): string {
  const map: Record<CargoType, string> = {
    general: "General Cargo",
    perishable: "Perishable",
    hazardous: "Hazardous",
    livestock: "Livestock",
    machinery: "Machinery",
  };
  return map[type];
}

export function formatKES(amount: number): string {
  return `KSh ${amount.toLocaleString()}`;
}

export function estimatePrice(distanceKm: number, pricePerKm: number): number {
  return Math.round(distanceKm * pricePerKm);
}

export const ROUTE_DISTANCES: Record<string, number> = {
  "Mombasa Port-Nairobi": 480,
  "Mombasa Port-Naivasha SEZ": 560,
  "Mombasa Port-Kampala, Uganda": 1100,
  "Mombasa Port-Kigali, Rwanda": 1500,
  "Mombasa Port-Juba, South Sudan": 1900,
  "Nairobi-Naivasha SEZ": 90,
  "Nairobi-Kampala, Uganda": 650,
  "Nairobi-Kigali, Rwanda": 1050,
  "Naivasha SEZ-Kampala, Uganda": 580,
};

export function getDistance(origin: string, destination: string): number {
  const key = `${origin}-${destination}`;
  const reverseKey = `${destination}-${origin}`;
  return ROUTE_DISTANCES[key] || ROUTE_DISTANCES[reverseKey] || 500;
}

export function generateTrackingCode(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CLK-${timestamp}-${random}`;
}
