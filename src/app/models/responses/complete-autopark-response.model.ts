export interface CompleteAutoParkResponse {
  success: boolean;
  message: string;
  data: {
    autoParkId: string;
    createdParkingLotImagesCount: number;     
    createdPricingCount: number;
    createdWorkerCount: number;
    createdParkingSpotsCount: number;
    mainImageUrl?: string;                    
  };
}