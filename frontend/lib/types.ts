export type ShipmentStatus = "pending" | "confirmed" | "in_transit" | "at_checkpoint" | "delivered" | "cancelled";
export type CargoType = "general" | "perishable" | "hazardous" | "livestock" | "machinery";
export type TruckType = "semi-trailer" | "flatbed" | "tanker" | "box" | "pickup";
export type PaymentStatus = "unpaid" | "escrow_held" | "released" | "refunded";
export type UserRole = "driver" | "cargo_owner";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone: string;
  company?: string;
}

export interface Checkpoint {
  id: string;
  name: string;
  location: string;
  time: string;
  status: "passed" | "current" | "upcoming";
  coords: { lat: number; lng: number };
}

export interface TrackingEvent {
  status: string;
  location: string;
  timestamp: string;
  notes?: string;
}

export interface CargoOwner {
  name: string;
  phoneNumber: string;
  email?: string;
  company?: string;
}

export interface Location {
  city: string;
  county?: string;
  address?: string;
  coordinates?: { lat: number; lng: number };
}

export interface CargoDetails {
  description: string;
  type: CargoType;
  weight: number;
  weightUnit: string;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  specialRequirements?: string[];
}

export interface Shipment {
  id: string;
  trackingCode?: string;
  cargoOwner: CargoOwner;
  pickupLocation: Location;
  deliveryLocation: Location;
  cargoDetails: CargoDetails;
  scheduledPickup?: string;
  scheduledDelivery?: string;
  truck?: Truck;
  status: ShipmentStatus;
  price: number;
  paymentStatus: PaymentStatus;
  paymentMethod: "mpesa" | "bank" | "cash";
  trackingEvents: TrackingEvent[];
  currentLocation?: {
    city: string;
    coordinates?: { lat: number; lng: number };
    updatedAt: string;
  };
  rating?: number;
  review?: string;
  createdAt: string;
}

export interface Truck {
  id: string;
  driverName: string;
  phoneNumber: string;
  email?: string;
  truckNumber: string;
  truckType: TruckType;
  capacity: number;
  capacityUnit: string;
  currentLocation: {
    city: string;
    county?: string;
    coordinates?: { lat: number; lng: number };
  };
  available: boolean;
  routes: Array<{
    from: string;
    to: string;
    price: number;
  }>;
  rating: number;
  reviewCount: number;
  verified: boolean;
  imageUrl?: string;
  facilities?: string[];
}

export interface BookingForm {
  pickupCity: string;
  deliveryCity: string;
  cargoDescription: string;
  cargoType: CargoType | "";
  weight: number;
  weightUnit: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerCompany?: string;
  scheduledPickup?: string;
  specialRequirements?: string[];
  notes?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
