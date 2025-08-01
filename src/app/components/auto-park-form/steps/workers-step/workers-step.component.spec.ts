import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkersStepComponent } from './workers-step.component';

describe('WorkersStepComponent', () => {
  let component: WorkersStepComponent;
  let fixture: ComponentFixture<WorkersStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WorkersStepComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkersStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
