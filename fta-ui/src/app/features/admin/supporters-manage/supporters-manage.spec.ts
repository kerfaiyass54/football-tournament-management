import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupportersManage } from './supporters-manage';

describe('SupportersManage', () => {
  let component: SupportersManage;
  let fixture: ComponentFixture<SupportersManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupportersManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupportersManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
