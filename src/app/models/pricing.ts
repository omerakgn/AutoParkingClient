import { ParkingSpotType } from "../enums/parkingspottype";

export interface Pricing {
    
  id?: string;
  spotType: ParkingSpotType;
  pricePerMinute: number;
  createdAt?: Date;
  updatedAt?: Date;
}