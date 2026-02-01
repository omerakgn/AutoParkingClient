import { Token } from "./token";

export class LoginResponse{
    Uid? : string;
    token: string = '';
    success: boolean | undefined;
    isFirstLogin: boolean | undefined;
    tokenType!: 'access' | 'temporary';
    expiresIn?: number;
    allowedActions?: string[];
    message?:string;
    role!: 'worker' | 'admin';
}