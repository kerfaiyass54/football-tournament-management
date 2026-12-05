import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlayersManage } from './players-manage';

describe('PlayersManage', () => {
  let component: PlayersManage;
  let fixture: ComponentFixture<PlayersManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayersManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlayersManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
