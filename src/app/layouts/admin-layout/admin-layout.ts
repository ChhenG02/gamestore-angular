import { afterNextRender, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminSidebar } from './admin-sidebar';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, AdminSidebar],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
  readonly layoutService = inject(LayoutService);
  /**
   * Keep the persisted sidebar width from animating when this layout first
   * mounts. It is enabled after the compact/expanded state has had a chance
   * to paint, so only user-initiated changes animate.
   */
  readonly sidebarTransitionsEnabled = signal(false);

  constructor() {
    afterNextRender(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => this.sidebarTransitionsEnabled.set(true));
      });
    });
  }
}
