import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminParkingspotsListComponent } from './admin-parkingspots-list.component';

describe('AdminParkingspotsListComponent', () => {
  let component: AdminParkingspotsListComponent;
  let fixture: ComponentFixture<AdminParkingspotsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminParkingspotsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminParkingspotsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
