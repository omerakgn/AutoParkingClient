import { Component } from '@angular/core';

@Component({
  selector: 'app-eula',
  standalone: false,
  templateUrl: './eula.component.html',
  styleUrl: './eula.component.css'
})
export class EulaComponent {
  scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

