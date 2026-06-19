import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthActionComponent } from './components/auth-action/auth-action.component';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

const routes: Routes = [
  { path: '', component: AuthActionComponent }
];

@NgModule({
  declarations: [
    AuthActionComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes)
  ]
})
export class MobileModule { }
