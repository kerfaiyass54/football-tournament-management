import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationsManage } from './locations-manage';

describe('LocationsManage', () => {
  let component: LocationsManage;
  let fixture: ComponentFixture<LocationsManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationsManage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LocationsManage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
