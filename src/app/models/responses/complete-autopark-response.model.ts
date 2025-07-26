export interface CompleteAutoParkResponse {
  success: boolean;
  message: string;
  data: {
    autoParkId: string;
    createdPricingCount: number;
    createdWorkerCount: number;
    createdParkingSpotsCount: number;
  };
}