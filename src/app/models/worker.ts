export interface Worker {
  id?: string;
  name: string;
  surname: string;
  phoneNumber: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}