import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefereesManage } from './referees-manage';

describe('RefereesManage', () => {
  let component: RefereesManage;
  let fixture: ComponentFixture<RefereesManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefereesManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefereesManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
