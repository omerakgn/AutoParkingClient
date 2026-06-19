import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-blank-layout',
  templateUrl: './blank-layout.component.html',
  styleUrls: ['./blank-layout.component.css'],
  standalone: false
})
export class BlankLayoutComponent implements OnInit, OnDestroy {
  private navbar: HTMLElement | null = null;
  private mainWrapper: HTMLElement | null = null;

  ngOnInit(): void {
    this.navbar = document.querySelector('app-navbar') as HTMLElement;
    this.mainWrapper = document.querySelector('app-root > div') as HTMLElement;

    if (this.navbar) {
      this.navbar.style.display = 'none';
      this.navbar.style.visibility = 'hidden';
    }
    if (this.mainWrapper) {
      this.mainWrapper.style.marginTop = '0';
    }
  }

  ngOnDestroy(): void {
    if (this.navbar) {
      this.navbar.style.display = '';
      this.navbar.style.visibility = '';
    }
    if (this.mainWrapper) {
      this.mainWrapper.style.marginTop = '';
    }
  }
}