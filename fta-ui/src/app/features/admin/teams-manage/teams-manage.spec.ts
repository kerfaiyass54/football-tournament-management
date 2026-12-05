import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamsManage } from './teams-manage';

describe('TeamsManage', () => {
  let component: TeamsManage;
  let fixture: ComponentFixture<TeamsManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamsManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamsManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
