import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamsLikeUiComponent } from './teams-like-ui.component';

describe('TeamsLikeUiComponent', () => {
  let component: TeamsLikeUiComponent;
  let fixture: ComponentFixture<TeamsLikeUiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamsLikeUiComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamsLikeUiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
