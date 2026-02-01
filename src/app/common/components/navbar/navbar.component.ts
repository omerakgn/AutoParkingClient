import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import {  AuthService } from '../../../services/auth.service';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { ThemeService } from '../../../services/theme.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit, OnDestroy {
  @ViewChild('navbarCollapse', { static: false }) navbarCollapse!: ElementRef;
  
  isDark = false;
  private themeSubscription: Subscription = new Subscription();
  private routerSubscription: Subscription = new Subscription();
  private roleSubscription: Subscription = new Subscription();
  
  userId: string = "";
  currentRole: string | null = null;

  constructor(
    public authService: AuthService,
    private router: Router,
    public themeService: ThemeService,
    private route: ActivatedRoute,
  ) {
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.closeNavbarCollapse();
      });
  }

  ngOnInit() {
    this.getUserId();
    this.isDark = this.themeService.getSwitchInitialState();

    // Role'ü hem subscribe ile dinle hem de hemen yükle
    this.roleSubscription = this.authService.role$.subscribe(role => {
      this.currentRole = role;
    
    });

    // İlk yüklemede role'ü direkt al
    this.loadInitialRole();
  }

  ngOnDestroy() {
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.roleSubscription) {
      this.roleSubscription.unsubscribe();
    }
  }

  /**
   * İlk yüklemede role'ü direkt yükle
   */
  private loadInitialRole() {
    if (this.authService.isAuthenticated) {
      // Token'dan role'ü çöz
      const token = localStorage.getItem('authToken');
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          this.currentRole = payload.role || payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || null;
          
        } catch (error) {
          console.error('Token parse hatası:', error);
          this.currentRole = null;
        }
      }
    }
  }

  onThemeToggle() {
    this.themeService.setDarkMode(this.isDark, true);
  }

  signOut() {
    this.authService.removeToken();
    this.router.navigate(['']);
    this.closeNavbarCollapse();
  }

  closeNavbarCollapse() {
    if (this.navbarCollapse) {
      const collapseElement = this.navbarCollapse.nativeElement;
      
      if (collapseElement.classList.contains('show')) {
        const bsCollapse = new (window as any).bootstrap.Collapse(collapseElement, {
          toggle: false
        });
        bsCollapse.hide();
      }
    }
  }

  onNavLinkClick() {
    this.closeNavbarCollapse();
  }

  private getUserId() {
    this.route.queryParams.subscribe(params => {
      this.userId = params['Uid'];
    });
  }

  goToAdminSpotsList(){
    
    this.router.navigate(['/admin/adminparkingspotslist']);
    this.onNavLinkClick();
  }
  goToSpotsList() {
    const uid = localStorage.getItem("Uid");
    this.router.navigate(['/worker/parkingspotslist'], {
      queryParams: {
        Uid: uid
      }
    });
    this.onNavLinkClick();
  }

  isAdmin(): boolean {
    // Authenticate kontrolü ve role kontrolü
    if (!this.authService.isAuthenticated) {
      return false;
    }
    
    // Role null ise veya boş string ise admin kabul et (varsayılan davranış)
    // Eğer role varsa ve 'admin' ise true döndür
    return !this.currentRole || this.currentRole === '' || this.currentRole === 'admin';
  }

  isWorker(): boolean {
    // Authenticate kontrolü ve worker role kontrolü
    return this.authService.isAuthenticated && this.currentRole === 'worker';
  }
}