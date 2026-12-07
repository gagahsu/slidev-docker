import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BackToTopComponent } from './back-to-top.component';

describe('BackToTopComponent', () => {
  let component: BackToTopComponent;
  let fixture: ComponentFixture<BackToTopComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackToTopComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BackToTopComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide button when at the top of the page', () => {
    spyOnProperty(window, 'scrollY', 'get').and.returnValue(0);
    component.onWindowScroll();
    fixture.detectChanges();

    expect(component.isVisible()).toBeFalse();
    expect(fixture.nativeElement.querySelector('.back-to-top')).toBeNull();
  });

  it('should show button when page is scrolled down', () => {
    spyOnProperty(window, 'scrollY', 'get').and.returnValue(120);
    component.onWindowScroll();
    fixture.detectChanges();

    expect(component.isVisible()).toBeTrue();
    expect(fixture.nativeElement.querySelector('.back-to-top')).not.toBeNull();
  });

  it('should scroll smoothly to top when clicked', () => {
    const scrollToSpy = spyOn(window, 'scrollTo') as unknown as jasmine.Spy;
    spyOnProperty(window, 'scrollY', 'get').and.returnValue(200);
    component.onWindowScroll();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.back-to-top') as HTMLButtonElement;
    button.click();

    expect(scrollToSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({ top: 0, behavior: 'smooth' })
    );
  });
});
