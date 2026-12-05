import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatingPlayersPage } from './rating-players-page';

describe('RatingPlayersPage', () => {
  let component: RatingPlayersPage;
  let fixture: ComponentFixture<RatingPlayersPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingPlayersPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RatingPlayersPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
