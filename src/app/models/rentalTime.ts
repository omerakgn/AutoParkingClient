import { ParkingSpotType } from "../enums/parkingspottype";

export interface RentalTime {
  id?: string;
  startTime: Date;
  endTime: Date;
  createdAt?: Date;
  spotType: ParkingSpotType;
  occupiedBy?: string;
  vehicleId: string;
}