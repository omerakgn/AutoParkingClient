import { ParkingSpotType } from "../enums/parkingspottype";

export interface ParkingSpot {
 id?: string;
  spotNumber: string;
  isOccupied: boolean;
  vehicleId?: string;
  floor: number;
  spotType: ParkingSpotType;
  isActive: boolean;

}