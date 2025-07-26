import { DecimalPipe } from "@angular/common";
import { ParkingSpot } from "./parkingSpot";
import { Worker} from "./worker";
import { Pricing } from "./pricing";

export interface AutoPark {
  id?: string;

  info:AutoParkInfo;

 
}

export interface AutoParkInfo{

  name: string;
  address: string;
  longitude:string;
  latitude: string;
  totalSpots: number;
  availableSpots: number;
  isActive: boolean;
  ownerId?: string;
  createdAt?: string;
  hasChargingStation: boolean;
  hasBicycleParking: boolean;
  hasCarWash: boolean;
  hasSecurity: boolean;
  hasDisabledParking: boolean;
  hasMotorcycleSlot: boolean;
  hasToilet: boolean;
  isFree:boolean;




}

export interface Comment{
  id:string;
  rating:string;
  userId: string;
  createdAt:string;

}


