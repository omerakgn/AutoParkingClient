import { animate, state, style, transition, trigger } from '@angular/animations';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ToastrMessage } from '../../../models/toastr-message';

@Component({
  selector: 'app-toastr',
  standalone: false,
  templateUrl: './toastr.component.html',
  styleUrl: './toastr.component.css',
   animations: [
  trigger('slideIn', [
    state('in', style({ transform: 'translateX(0)', opacity: 1 })),
    state('out', style({ transform: 'translateX(100%)', opacity: 0 })),
    transition('void => in', [
      style({ transform: 'translateX(100%)', opacity: 0 }),
      animate('300ms ease-out')
    ]),
    transition('in => out', [
      animate('300ms ease-in', style({ transform: 'translateX(100%)', opacity: 0 }))
    ])
  ])
]
})
export class ToastrComponent implements OnInit, OnDestroy {
  @Input() toast!: ToastrMessage;
  @Input() onClose!: (id: string) => void;
  
  animationState = 'in';
  private timeoutId?: number;

  ngOnInit() {
    if (this.toast.duration !== 0) {
      const duration = this.toast.duration || 5000;
      this.timeoutId = window.setTimeout(() => {
        this.close();
      }, duration);
    }
  }

  ngOnDestroy() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  close() {
    this.animationState = 'out';
    setTimeout(() => {
      this.onClose(this.toast.id);
    }, 300);
  }
}

