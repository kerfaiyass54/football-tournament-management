import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailsStats } from './details-stats';

describe('DetailsStats', () => {
  let component: DetailsStats;
  let fixture: ComponentFixture<DetailsStats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailsStats]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailsStats);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
