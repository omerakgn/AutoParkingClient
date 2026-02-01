import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUpdateparkingspotComponent } from './admin-updateparkingspot.component';

describe('AdminUpdateparkingspotComponent', () => {
  let component: AdminUpdateparkingspotComponent;
  let fixture: ComponentFixture<AdminUpdateparkingspotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminUpdateparkingspotComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUpdateparkingspotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
