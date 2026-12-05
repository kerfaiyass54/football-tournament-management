import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuildersManage } from './builders-manage';

describe('BuildersManage', () => {
  let component: BuildersManage;
  let fixture: ComponentFixture<BuildersManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuildersManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuildersManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
