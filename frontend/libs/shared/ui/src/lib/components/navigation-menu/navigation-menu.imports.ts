import { ZardContextMenuDirective } from '@zard/components/navigation-menu/context-menu.directive';
import { ZardNavigationMenuContentDirective } from '@zard/components/navigation-menu/navigation-menu-content.directive';
import { ZardNavigationMenuIndicatorComponent } from '@zard/components/navigation-menu/navigation-menu-indicator.component';
import { ZardNavigationMenuItemDirective } from '@zard/components/navigation-menu/navigation-menu-item.directive';
import { ZardNavigationMenuLabelComponent } from '@zard/components/navigation-menu/navigation-menu-label.component';
import { ZardNavigationMenuLinkDirective } from '@zard/components/navigation-menu/navigation-menu-link.directive';
import { ZardNavigationMenuListDirective } from '@zard/components/navigation-menu/navigation-menu-list.directive';
import { ZardNavigationMenuShortcutComponent } from '@zard/components/navigation-menu/navigation-menu-shortcut.component';
import { ZardNavigationMenuTriggerDirective } from '@zard/components/navigation-menu/navigation-menu-trigger.directive';
import { ZardNavigationMenuViewportComponent } from '@zard/components/navigation-menu/navigation-menu-viewport.component';
import { ZardNavigationMenuComponent } from '@zard/components/navigation-menu/navigation-menu.component';

export const ZardNavigationMenuImports = [
  ZardNavigationMenuComponent,
  ZardNavigationMenuListDirective,
  ZardNavigationMenuItemDirective,
  ZardNavigationMenuTriggerDirective,
  ZardNavigationMenuContentDirective,
  ZardNavigationMenuLinkDirective,
  ZardNavigationMenuIndicatorComponent,
  ZardNavigationMenuViewportComponent,
  ZardNavigationMenuLabelComponent,
  ZardNavigationMenuShortcutComponent,
  ZardContextMenuDirective,
] as const;
