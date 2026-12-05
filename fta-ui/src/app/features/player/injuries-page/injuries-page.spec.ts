import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InjuriesPage } from './injuries-page';

describe('InjuriesPage', () => {
  let component: InjuriesPage;
  let fixture: ComponentFixture<InjuriesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InjuriesPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InjuriesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
