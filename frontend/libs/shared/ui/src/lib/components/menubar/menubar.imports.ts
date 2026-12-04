import { ZardDropdownMenuItemComponent } from '@zard/components/dropdown/dropdown-item.component';
import { ZardDropdownMenuContentComponent } from '@zard/components/dropdown/dropdown-menu-content.component';
import {
  ZardDropdownMenuCheckboxItemComponent,
  ZardDropdownMenuGroupComponent,
  ZardDropdownMenuLabelComponent,
  ZardDropdownMenuRadioGroupComponent,
  ZardDropdownMenuRadioItemComponent,
  ZardDropdownMenuSeparatorComponent,
  ZardDropdownMenuShortcutComponent,
} from '@zard/components/dropdown/dropdown-primitives.component';
import {
  ZardDropdownMenuSubContentComponent,
  ZardDropdownMenuSubTriggerComponent,
} from '@zard/components/dropdown/dropdown-submenu.component';
import { ZardMenubarTriggerDirective } from '@zard/components/menubar/menubar-trigger.directive';
import { ZardMenubarComponent } from '@zard/components/menubar/menubar.component';

/** The bar, its trigger, and every menu primitive the menus are built from. */
export const ZardMenubarImports = [
  ZardMenubarComponent,
  ZardMenubarTriggerDirective,
  ZardDropdownMenuContentComponent,
  ZardDropdownMenuItemComponent,
  ZardDropdownMenuGroupComponent,
  ZardDropdownMenuLabelComponent,
  ZardDropdownMenuSeparatorComponent,
  ZardDropdownMenuShortcutComponent,
  ZardDropdownMenuCheckboxItemComponent,
  ZardDropdownMenuRadioGroupComponent,
  ZardDropdownMenuRadioItemComponent,
  ZardDropdownMenuSubTriggerComponent,
  ZardDropdownMenuSubContentComponent,
] as const;
