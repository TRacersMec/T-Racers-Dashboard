import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSponsor } from './new-sponsor';

describe('NewSponsor', () => {
  let component: NewSponsor;
  let fixture: ComponentFixture<NewSponsor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewSponsor]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewSponsor);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
