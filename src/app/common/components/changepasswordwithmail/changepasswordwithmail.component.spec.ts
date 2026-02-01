import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangepasswordwithmailComponent } from './changepasswordwithmail.component';

describe('ChangepasswordwithmailComponent', () => {
  let component: ChangepasswordwithmailComponent;
  let fixture: ComponentFixture<ChangepasswordwithmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChangepasswordwithmailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangepasswordwithmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
