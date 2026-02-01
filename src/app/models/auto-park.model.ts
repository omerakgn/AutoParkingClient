import { DecimalPipe } from "@angular/common";
import { ParkingSpot } from "./parkingSpot";
import { Worker} from "./worker";
import { Pricing } from "./pricing";

export interface AutoPark {
  id?: string;
  info:AutoParkInfo;
  parkingLotImage?: File | null;
 
}

export interface AutoParkInfo {
  name: string;
  address: string;
  city: string;
  district: string;
  parkingFloors: number;
  latitude?: string;
  longitude?: string;
  totalSpots: number;
  availableSpots: number;
  createdAt?:Date;
  // Detaylı spot bilgileri
  totalBicycleSpots?: number;
  availableBicycleSpots?: number;
  totalMotorcycleSpots?: number;
  availableMotorcycleSpots?: number;
  totalTruckSpots?: number;
  availableTruckSpots?: number;
  totalCarSpots?: number;
  availableCarSpots?: number;
  totalElectricCarSpots?: number;
  availableElectricCarSpots?: number;
  totalDisabledCarSpots?: number;
  availableDisabledCarSpots?: number;
  
  // Durum ve sahiplik bilgileri
  isActive: boolean;
  ownerId?: string;
  
  // Özellikler
  hasChargingStation: boolean;
  hasBicycleSlot: boolean;
  hasCarWash: boolean;
  hasSecurity: boolean;
  hasDisabledSlot: boolean;
  hasMotorcycleSlot: boolean;
  hasToilet: boolean;
  hasMosque: boolean;
  hasTruckSlot:boolean;
  isFree: boolean;
}


