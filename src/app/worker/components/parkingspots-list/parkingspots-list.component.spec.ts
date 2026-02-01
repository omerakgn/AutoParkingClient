import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParkingspotsListComponent } from './parkingspots-list.component';

describe('ParkingspotsListComponent', () => {
  let component: ParkingspotsListComponent;
  let fixture: ComponentFixture<ParkingspotsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParkingspotsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParkingspotsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
