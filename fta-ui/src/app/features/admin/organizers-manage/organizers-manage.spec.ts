import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizersManage } from './organizers-manage';

describe('OrganizersManage', () => {
  let component: OrganizersManage;
  let fixture: ComponentFixture<OrganizersManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizersManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizersManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
