import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketingPage } from './ticketing-page';

describe('TicketingPage', () => {
  let component: TicketingPage;
  let fixture: ComponentFixture<TicketingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketingPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
