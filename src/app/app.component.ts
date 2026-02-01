import { AfterViewInit, Component, ViewChild, ViewContainerRef } from '@angular/core';
import { ToastrService } from './services/toastr.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false
})

export class AppComponent implements AfterViewInit {
   title = 'user-management';
  @ViewChild('toastContainer', { read: ViewContainerRef }) toastContainer!: ViewContainerRef;

  constructor(private toastrService: ToastrService) {}

  ngAfterViewInit() {
    
    this.toastrService.setRootViewContainerRef(this.toastContainer);
  }
}
