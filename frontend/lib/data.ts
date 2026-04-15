import { Shipment, Truck, CargoType, TruckType } from "./types";

export const SHIPMENTS: Shipment[] = [
  {
    id: "1",
    trackingCode: "CLK-2024-001",
    cargoOwner: {
      name: "John Doe",
      phoneNumber: "+254712345678",
      company: "Doe Enterprises Ltd"
    },
    pickupLocation: {
      city: "Mombasa Port",
      county: "Mombasa",
      coordinates: { lat: -4.0435, lng: 39.6682 }
    },
    deliveryLocation: {
      city: "Kampala",
      county: "Kampala",
      coordinates: { lat: 0.3476, lng: 32.5825 }
    },
    cargoDetails: {
      description: "Electronics & Appliances",
      type: "general",
      weight: 12.5,
      weightUnit: "tonnes"
    },
    status: "in_transit",
    price: 85000,
    paymentStatus: "released",
    paymentMethod: "mpesa",
    currentLocation: {
      city: "Nakuru",
      coordinates: { lat: -0.3031, lng: 36.0800 },
      updatedAt: new Date().toISOString()
    },
    trackingEvents: [
      { status: "pending", location: "Mombasa Port", timestamp: "2024-01-15T06:00:00Z", notes: "Cargo posted" },
      { status: "confirmed", location: "Mombasa Port", timestamp: "2024-01-15T06:30:00Z", notes: "Driver assigned" },
      { status: "in_transit", location: "Nairobi", timestamp: "2024-01-15T18:00:00Z", notes: "Departed Nairobi ICD" }
    ],
    createdAt: "2024-01-15T00:00:00Z"
  },
  {
    id: "2",
    trackingCode: "CLK-2024-002",
    cargoOwner: {
      name: "Sarah Kimani",
      phoneNumber: "+254723456789",
      company: "AgroExport Kenya"
    },
    pickupLocation: {
      city: "Naivasha SEZ",
      county: "Nakuru",
      coordinates: { lat: -0.7167, lng: 36.4333 }
    },
    deliveryLocation: {
      city: "Kigali",
      county: "Kigali",
      coordinates: { lat: -1.9441, lng: 30.0619 }
    },
    cargoDetails: {
      description: "Agricultural Produce",
      type: "perishable",
      weight: 8.2,
      weightUnit: "tonnes"
    },
    status: "at_checkpoint",
    price: 120000,
    paymentStatus: "released",
    paymentMethod: "mpesa",
    currentLocation: {
      city: "Eldoret",
      coordinates: { lat: 0.5143, lng: 35.2698 },
      updatedAt: new Date().toISOString()
    },
    trackingEvents: [
      { status: "pending", location: "Naivasha SEZ", timestamp: "2024-01-16T07:00:00Z" },
      { status: "confirmed", location: "Naivasha SEZ", timestamp: "2024-01-16T08:00:00Z" },
      { status: "at_checkpoint", location: "Eldoret", timestamp: "2024-01-16T13:00:00Z", notes: "Weigh bridge checkpoint" }
    ],
    createdAt: "2024-01-16T00:00:00Z"
  },
  {
    id: "3",
    trackingCode: "CLK-2024-003",
    cargoOwner: {
      name: "Building Supplies Co",
      phoneNumber: "+254734567890"
    },
    pickupLocation: {
      city: "Mombasa Port",
      county: "Mombasa",
      coordinates: { lat: -4.0435, lng: 39.6682 }
    },
    deliveryLocation: {
      city: "Nairobi",
      county: "Nairobi",
      coordinates: { lat: -1.2921, lng: 36.8219 }
    },
    cargoDetails: {
      description: "Construction Materials",
      type: "general",
      weight: 22,
      weightUnit: "tonnes"
    },
    status: "in_transit",
    price: 45000,
    paymentStatus: "released",
    paymentMethod: "mpesa",
    currentLocation: {
      city: "Athi River",
      coordinates: { lat: -1.4500, lng: 36.9833 },
      updatedAt: new Date().toISOString()
    },
    trackingEvents: [
      { status: "in_transit", location: "Athi River", timestamp: new Date().toISOString(), notes: "Delayed - traffic" }
    ],
    createdAt: "2024-01-14T00:00:00Z"
  },
  {
    id: "4",
    trackingCode: "CLK-2024-004",
    cargoOwner: {
      name: "Fashion Forward Ltd",
      phoneNumber: "+254745678901"
    },
    pickupLocation: {
      city: "Mombasa Port",
      county: "Mombasa"
    },
    deliveryLocation: {
      city: "Juba",
      county: "Juba",
      coordinates: { lat: 4.8594, lng: 31.5713 }
    },
    cargoDetails: {
      description: "Textiles & Garments",
      type: "general",
      weight: 5.6,
      weightUnit: "tonnes"
    },
    status: "pending",
    price: 195000,
    paymentStatus: "unpaid",
    paymentMethod: "mpesa",
    trackingEvents: [
      { status: "pending", location: "Mombasa Port", timestamp: new Date().toISOString(), notes: "Awaiting driver assignment" }
    ],
    createdAt: "2024-01-18T00:00:00Z"
  },
  {
    id: "5",
    trackingCode: "CLK-2024-005",
    cargoOwner: {
      name: "Energy Solutions KE",
      phoneNumber: "+254756789012"
    },
    pickupLocation: {
      city: "Mombasa Port",
      county: "Mombasa"
    },
    deliveryLocation: {
      city: "Naivasha SEZ",
      county: "Nakuru"
    },
    cargoDetails: {
      description: "Petroleum Products",
      type: "hazardous",
      weight: 30,
      weightUnit: "tonnes"
    },
    status: "delivered",
    price: 38000,
    paymentStatus: "released",
    paymentMethod: "mpesa",
    rating: 5,
    review: "Excellent service, on time delivery",
    trackingEvents: [
      { status: "delivered", location: "Naivasha SEZ", timestamp: "2024-01-13T00:30:00Z" }
    ],
    createdAt: "2024-01-12T00:00:00Z"
  },
];

export const TRUCKS: Truck[] = [
  {
    id: "t1",
    driverName: "James Mwangi",
    phoneNumber: "+254712345678",
    truckNumber: "KDA 234X",
    truckType: "semi-trailer",
    capacity: 30,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Mombasa Port",
      county: "Mombasa",
      coordinates: { lat: -4.0435, lng: 39.6682 }
    },
    available: true,
    routes: [
      { from: "Mombasa Port", to: "Kampala", price: 85000 },
      { from: "Mombasa Port", to: "Kigali", price: 150000 }
    ],
    rating: 4.9,
    reviewCount: 127,
    verified: true,
    facilities: ["GPS Tracking", "Cargo Insurance"]
  },
  {
    id: "t2",
    driverName: "Peter Ochieng",
    phoneNumber: "+254723456789",
    truckNumber: "KCB 567Y",
    truckType: "flatbed",
    capacity: 20,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Nairobi",
      county: "Nairobi",
      coordinates: { lat: -1.2921, lng: 36.8219 }
    },
    available: true,
    routes: [
      { from: "Nairobi", to: "Kigali", price: 95000 },
      { from: "Nairobi", to: "Kampala", price: 65000 }
    ],
    rating: 4.7,
    reviewCount: 89,
    verified: true,
    facilities: ["Load straps", "Tie-downs"]
  },
  {
    id: "t3",
    driverName: "Grace Wanjiku",
    phoneNumber: "+254734567890",
    truckNumber: "KCC 890Z",
    truckType: "box",
    capacity: 15,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Naivasha SEZ",
      county: "Nakuru"
    },
    available: true,
    routes: [
      { from: "Naivasha SEZ", to: "Nairobi", price: 18000 },
      { from: "Naivasha SEZ", to: "Mombasa", price: 65000 }
    ],
    rating: 4.8,
    reviewCount: 64,
    verified: true,
    facilities: ["Refrigerated", "GPS Tracking"]
  },
  {
    id: "t4",
    driverName: "Samuel Kipchoge",
    phoneNumber: "+254745678901",
    truckNumber: "KDD 123A",
    truckType: "tanker",
    capacity: 25000,
    capacityUnit: "litres",
    currentLocation: {
      city: "Eldoret",
      county: "Uasin Gishu"
    },
    available: false,
    routes: [
      { from: "Eldoret", to: "Malaba", price: 15000 }
    ],
    rating: 4.6,
    reviewCount: 43,
    verified: true,
    facilities: ["Hazmat certified"]
  },
  {
    id: "t5",
    driverName: "David Mutua",
    phoneNumber: "+254756789012",
    truckNumber: "KDE 456B",
    truckType: "semi-trailer",
    capacity: 30,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Mombasa Port",
      county: "Mombasa"
    },
    available: true,
    routes: [
      { from: "Mombasa Port", to: "Juba", price: 195000 }
    ],
    rating: 4.5,
    reviewCount: 31,
    verified: false,
    facilities: ["GPS Tracking"]
  },
  {
    id: "t6",
    driverName: "Mary Akinyi",
    phoneNumber: "+254767890123",
    truckNumber: "KDF 789C",
    truckType: "pickup",
    capacity: 3,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Nairobi",
      county: "Nairobi"
    },
    available: true,
    routes: [
      { from: "Nairobi", to: "Nakuru", price: 12000 },
      { from: "Nairobi", to: "Naivasha", price: 8000 }
    ],
    rating: 4.9,
    reviewCount: 212,
    verified: true,
    facilities: ["Door-to-door"]
  },
  {
    id: "t7",
    driverName: "Robert Otieno",
    phoneNumber: "+254778901234",
    truckNumber: "KDG 012D",
    truckType: "flatbed",
    capacity: 18,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Nakuru",
      county: "Nakuru"
    },
    available: true,
    routes: [
      { from: "Nakuru", to: "Eldoret", price: 18000 }
    ],
    rating: 4.4,
    reviewCount: 28,
    verified: true,
    facilities: ["Crane", "Tie-downs"]
  },
  {
    id: "t8",
    driverName: "Alice Njeri",
    phoneNumber: "+254789012345",
    truckNumber: "KDH 345E",
    truckType: "box",
    capacity: 10,
    capacityUnit: "tonnes",
    currentLocation: {
      city: "Mombasa",
      county: "Mombasa"
    },
    available: false,
    routes: [
      { from: "Mombasa", to: "Nairobi", price: 35000 }
    ],
    rating: 4.7,
    reviewCount: 55,
    verified: true,
    facilities: ["Refrigerated", "GPS Tracking", "Insulated"]
  },
];

export const ROUTES = [
  "Mombasa Port",
  "Mariakani",
  "Nairobi",
  "Mai Mahiu",
  "Naivasha SEZ",
  "Nakuru",
  "Eldoret",
  "Malaba Border",
  "Kampala, Uganda",
  "Kigali, Rwanda",
  "Juba, South Sudan",
  "Dar es Salaam, Tanzania",
];

export const CARGO_TYPES: CargoType[] = [
  "general",
  "perishable",
  "hazardous",
  "livestock",
  "machinery"
];

export const TRUCK_TYPES: TruckType[] = [
  "semi-trailer",
  "flatbed",
  "tanker",
  "box",
  "pickup"
];

export const MONTHLY_STATS = [
  { month: "Aug", bookings: 38, revenue: 285000 },
  { month: "Sep", bookings: 52, revenue: 390000 },
  { month: "Oct", bookings: 61, revenue: 458000 },
  { month: "Nov", bookings: 47, revenue: 352000 },
  { month: "Dec", bookings: 73, revenue: 547000 },
  { month: "Jan", bookings: 89, revenue: 668000 },
];
