import { ParkingSpotType } from "../../enums/parkingspottype";

export interface ParkingSpotDetailResponse {
  id?: string;
  spotNumber: string;
  isOccupied: boolean;
  vehicleId?: string;
  occupiedSince?: Date;
  occupiedBy?: string;
  freedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  spotType: ParkingSpotType;
  floor: number;
  isActive: boolean;
}