export interface Vehicle {
  id?: string;
  licensePlate: string;
  brand: string;
  model: string;
  entryTime?: Date;
  exitTime?: Date;
  parkingSpotId?: number;
} 