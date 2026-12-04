import { ZardCommandDividerComponent } from '@zard/components/command/command-divider.component';
import { ZardCommandInputComponent } from '@zard/components/command/command-input.component';
import { ZardCommandListComponent } from '@zard/components/command/command-list.component';
import { ZardCommandOptionGroupComponent } from '@zard/components/command/command-option-group.component';
import { ZardCommandOptionComponent } from '@zard/components/command/command-option.component';
import { ZardCommandComponent } from '@zard/components/command/command.component';

export const ZardCommandImports = [
  ZardCommandComponent,
  ZardCommandInputComponent,
  ZardCommandListComponent,
  ZardCommandOptionComponent,
  ZardCommandOptionGroupComponent,
  ZardCommandDividerComponent,
] as const;
