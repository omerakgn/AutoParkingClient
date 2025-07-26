import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable({
  providedIn: 'root'
})
export class SpinnerService {
  constructor(private spinner: NgxSpinnerService) {}

  showSpinner(spinnerNameType: SpinnerType,spinnerTime: number){
    this.spinner.show(spinnerNameType);
    console.log("showSpinner", spinnerNameType);
    setTimeout(() => this.hideSpinner(spinnerNameType),spinnerTime);

  }
  hideSpinner(spinnerNameType: SpinnerType){
    this.spinner.hide(spinnerNameType);
  }
} 


export enum SpinnerType{
  SquareJellyBox = "s1",
  

}