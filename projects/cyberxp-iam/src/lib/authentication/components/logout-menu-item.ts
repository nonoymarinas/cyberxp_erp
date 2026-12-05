import { Component, input, output } from '@angular/core';
import { CxpIconLogoutNav, CxpMenuSidebarItem } from 'cyberxp-ui';

@Component({
  selector: 'cxp-logout-menu-item',
  imports: [CxpMenuSidebarItem, CxpIconLogoutNav],
  styles: [':host { display: block; }'],
  template: `
    <cxp-menu-sidebar-item
      (clicked)="logoutRequested.emit()"
      [disabled]="isLoggingOut()"
      [ariaLabel]="isLoggingOut() ? 'Signing out' : 'Logout'"
    >
      <cxp-icon-logout-nav start size="xs" fill="outline" />
      <span label>{{ isLoggingOut() ? 'Signing out...' : 'Logout' }}</span>
    </cxp-menu-sidebar-item>
  `,
})
export class CxpLogoutMenuItem {
  readonly isLoggingOut = input(false);
  readonly logoutRequested = output<void>();
}
