import { Component, OnInit } from '@angular/core';
import { AutoParkService } from '../../services/auto-park.service';
import { AutoPark } from '../../models/auto-park.model';
import { Router } from '@angular/router';
import { SpinnerService, SpinnerType } from '../../services/spinner.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auto-park-list',
  templateUrl: './auto-park-list.component.html',
  styleUrls: ['./auto-park-list.component.css'],
  standalone: false
})
export class AutoParkListComponent implements OnInit {
  autoParks: AutoPark[] = [];
  loading = false;
  error: string | null = null;
  items: any[] = [];
  errorMessage: string = '';

  constructor(private autoParkService: AutoParkService, private router: Router, private spinnerService: SpinnerService,
    private authService: AuthService
  ) { }

  
  ngOnInit(): void {
    
    this.loadAutoParks();
  }

  loadAutoParks(): void {
    this.loading = true;
    this.error = null;
    this.spinnerService.showSpinner(SpinnerType.SquareJellyBox, 5000);
   
    this.autoParkService.getAllAutoParks().subscribe({
      next: (response: any) => {
        const data = response.data || response;
        
        if (Array.isArray(data)) {
          this.autoParks = data;
         
        } else {
          this.error = 'Invalid data format received';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error;
        this.loading = false;
      }
    });
  }

  toggleStatus(autoPark: AutoPark): void {
    autoPark.info.isActive = !autoPark.info.isActive;
    this.autoParkService.toggleAutoParkStatus(autoPark.id ?? "" , autoPark).subscribe({
      next: (response) => {   
        this.loadAutoParks();     
        autoPark.info.isActive = !autoPark.info.isActive;
      },
      error: (err) => {
        this.error = 'Failed to update auto park status';
        alert('Status güncellenirken bir hata oluştu');
      }
    });
  }



  onEditClick(autoPark: any) {
    this.router.navigate(['/autopark/edit', autoPark.id]);
  }

  
}


