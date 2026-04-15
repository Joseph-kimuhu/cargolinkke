import axios from 'axios';
import { Truck, Shipment, BookingForm, ApiResponse } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const truckApi = {
  search: async (params?: {
    available?: boolean;
    truckType?: string;
    city?: string;
    from?: string;
    to?: string;
    minCapacity?: number;
    maxCapacity?: number;
    page?: number;
    limit?: number;
  }): Promise<{ trucks: Truck[]; total: number; totalPages: number; currentPage: number }> => {
    const { data } = await api.get('/trucks', { params });
    return { trucks: data.trucks, total: data.total, totalPages: data.totalPages, currentPage: data.currentPage };
  },

  getById: async (id: string): Promise<Truck> => {
    const { data } = await api.get(`/trucks/${id}`);
    return data;
  },

  create: async (truck: Partial<Truck>): Promise<Truck> => {
    const { data } = await api.post('/trucks', truck);
    return data;
  },

  update: async (id: string, truck: Partial<Truck>): Promise<Truck> => {
    const { data } = await api.put(`/trucks/${id}`, truck);
    return data;
  },

  updateLocation: async (id: string, location: { city: string; coordinates?: { lat: number; lng: number } }): Promise<Truck> => {
    const { data } = await api.patch(`/trucks/${id}/location`, location);
    return data;
  },

  updateAvailability: async (id: string, available: boolean): Promise<Truck> => {
    const { data } = await api.patch(`/trucks/${id}/availability`, { available });
    return data;
  },

  getNearby: async (lat: number, lng: number, radius?: number): Promise<Truck[]> => {
    const { data } = await api.get('/trucks/nearby/search', { params: { lat, lng, radius } });
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/trucks/${id}`);
  },
};

export const cargoApi = {
  search: async (params?: { status?: string; page?: number; limit?: number }): Promise<{ cargo: Shipment[]; total: number; totalPages: number; currentPage: number }> => {
    const { data } = await api.get('/cargo', { params });
    return { cargo: data.cargo, total: data.total, totalPages: data.totalPages, currentPage: data.currentPage };
  },

  getById: async (id: string): Promise<Shipment> => {
    const { data } = await api.get(`/cargo/track/${id}`);
    return data;
  },

  getByPhone: async (phoneNumber: string): Promise<Shipment[]> => {
    const { data } = await api.get(`/cargo/my-cargo/${phoneNumber}`);
    return data;
  },

  create: async (booking: BookingForm, price: number): Promise<Shipment> => {
    const payload = {
      cargoOwner: {
        name: booking.ownerName,
        phoneNumber: booking.ownerPhone,
        email: booking.ownerEmail,
        company: booking.ownerCompany,
      },
      pickupLocation: {
        city: booking.pickupCity,
      },
      deliveryLocation: {
        city: booking.deliveryCity,
      },
      cargoDetails: {
        description: booking.cargoDescription,
        type: booking.cargoType,
        weight: booking.weight,
        weightUnit: booking.weightUnit || 'tonnes',
        specialRequirements: booking.specialRequirements,
      },
      scheduledPickup: booking.scheduledPickup,
      price,
    };
    const { data } = await api.post('/cargo', payload);
    return data;
  },

  book: async (cargoId: string, truckId: string): Promise<Shipment> => {
    const { data } = await api.post(`/cargo/${cargoId}/book`, { truckId });
    return data;
  },

  updatePayment: async (cargoId: string, status: string, mpesaTransactionId?: string): Promise<Shipment> => {
    const { data } = await api.patch(`/cargo/${cargoId}/payment`, { status, mpesaTransactionId });
    return data;
  },

  updateStatus: async (cargoId: string, status: string, location?: string, notes?: string): Promise<Shipment> => {
    const { data } = await api.patch(`/cargo/${cargoId}/status`, { status, location, notes });
    return data;
  },

  updateLocation: async (cargoId: string, location: { city: string; coordinates?: { lat: number; lng: number } }): Promise<Shipment> => {
    const { data } = await api.patch(`/cargo/${cargoId}/location`, location);
    return data;
  },

  submitReview: async (cargoId: string, rating: number, review?: string): Promise<Shipment> => {
    const { data } = await api.patch(`/cargo/${cargoId}/review`, { rating, review });
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/cargo/${id}`);
  },
};

export default api;
