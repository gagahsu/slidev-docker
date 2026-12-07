import { ChangeDetectionStrategy, Component, HostListener, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-back-to-top',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './back-to-top.component.html',
  styleUrl: './back-to-top.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BackToTopComponent implements OnInit {
  isVisible = signal(false);

  ngOnInit(): void {
    this.updateVisibility();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateVisibility();
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private updateVisibility(): void {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    this.isVisible.set(scrollTop > 0);
  }
}
