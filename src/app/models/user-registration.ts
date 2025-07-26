import { registrationFiles } from "./registrationfiles";

export interface UserRegistration {
  id?: number;
  businessName: string;
  name: string;
  surname: string;
  phonenumber: string;
  email: string;
  password:string;
  createdDate?: Date;
  registrationFiles: registrationFiles
} 