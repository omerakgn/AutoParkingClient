import { AutoPark } from "../auto-park.model";
import { ParkingSpot } from "../parkingSpot";
import { Pricing } from "../pricing";
import { CreateWorkerRequest } from "./create-worker-request.model";

export interface CompleteAutoParkRequest {
  autoPark: AutoPark;
  pricing: Pricing[];
  workers: CreateWorkerRequest[];
  parkingSpots: ParkingSpot[];
  parkingLotImages: File[]; 
}