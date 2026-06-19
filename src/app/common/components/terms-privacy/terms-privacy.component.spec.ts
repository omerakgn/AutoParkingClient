import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermsPrivacyComponent } from './terms-privacy.component';

describe('TermsPrivacy', () => {
  let component: TermsPrivacyComponent;
  let fixture: ComponentFixture<TermsPrivacyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TermsPrivacyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TermsPrivacyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
