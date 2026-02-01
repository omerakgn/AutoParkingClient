import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParkingSpotsStepComponent } from './parking-spots-step.component';

describe('ParkingSpotsStepComponent', () => {
  let component: ParkingSpotsStepComponent;
  let fixture: ComponentFixture<ParkingSpotsStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParkingSpotsStepComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParkingSpotsStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
