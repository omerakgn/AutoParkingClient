import { ParkingSpotType } from "../enums/parkingspottype";

export interface ParkingSpot {
  id?: string;
  spotNumber: string;
  floor: number;
  spotType: ParkingSpotType;
  isActive: boolean;

}