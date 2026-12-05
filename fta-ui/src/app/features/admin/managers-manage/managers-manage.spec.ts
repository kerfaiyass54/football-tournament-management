import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManagersManage } from './managers-manage';

describe('ManagersManage', () => {
  let component: ManagersManage;
  let fixture: ComponentFixture<ManagersManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManagersManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManagersManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
