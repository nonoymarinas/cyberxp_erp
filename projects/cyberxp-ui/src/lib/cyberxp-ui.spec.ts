import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CxpInputSelect } from '../public-api';

describe('cyberxp-ui public exports', () => {
  let fixture: ComponentFixture<CxpInputSelect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CxpInputSelect],
    }).compileComponents();

    fixture = TestBed.createComponent(CxpInputSelect);
    await fixture.whenStable();
  });

  it('renders the exported select component', () => {
    expect(fixture.nativeElement.querySelector('[role="combobox"]')).toBeTruthy();
  });
});
