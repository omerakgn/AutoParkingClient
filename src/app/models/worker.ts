
export interface Worker {
  id?: string;
  autoparkId: string;
  name: string;
  surname: string;
  phoneNumber: string;
  email:string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  identityDocument: File
}