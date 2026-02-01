import { ParkingSpotType } from "../../enums/parkingspottype";

export interface UpdateParkingSpotRequest {
  isOccupied?: boolean;
  vehicleId?: string;
  occupiedSince?: Date;
  occupiedBy?: string;
  freedAt?: Date;
  isActive?: boolean;
}