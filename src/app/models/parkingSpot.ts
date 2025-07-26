
export interface ParkingSpot {
  id?: string;
  spotNumber: string;
  isOccupied: boolean;
  autoParkId: string;
  vehicleId?: number;
  occupiedSince?: Date;
  freedAt?: Date;
  createdAt?: Date;
  isCharcingStation: boolean;
  isDisabledParking: boolean;
}