import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateparkingspotComponent } from './updateparkingspot.component';

describe('UpdateparkingspotComponent', () => {
  let component: UpdateparkingspotComponent;
  let fixture: ComponentFixture<UpdateparkingspotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpdateparkingspotComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateparkingspotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
