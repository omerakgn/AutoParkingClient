import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeaturesDistributionStepComponent } from './features-distribution-step.component';

describe('FeaturesDistributionStepComponent', () => {
  let component: FeaturesDistributionStepComponent;
  let fixture: ComponentFixture<FeaturesDistributionStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeaturesDistributionStepComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FeaturesDistributionStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
