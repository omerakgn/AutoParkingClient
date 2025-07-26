import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  
})
export class NavbarComponent implements OnInit{
  constructor(
    public authService: AuthService,
    private router : Router,
    public themeService: ThemeService
  ) { }
  isDark = false;
   private themeSubscription: Subscription = new Subscription();
    ngOnInit() {
    // Switch butonunun başlangıç durumunu sistem temasına göre ayarla
    this.isDark = this.themeService.getSwitchInitialState();
  }

  onThemeToggle() {
    // Switch toggle edildiğinde temayı değiştir
    this.themeService.setDarkMode(this.isDark, true);
  }
  signOut(){
    this.authService.removeToken();
    this.router.navigate(['']);
  }
}
