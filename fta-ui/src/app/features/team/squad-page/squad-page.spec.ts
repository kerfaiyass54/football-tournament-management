import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SquadPage } from './squad-page';

describe('SquadPage', () => {
  let component: SquadPage;
  let fixture: ComponentFixture<SquadPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SquadPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SquadPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
