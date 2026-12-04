import { cva } from 'class-variance-authority';

export const menubarVariants = cva('h-8 gap-0.5 rounded-lg border p-0.75 flex items-center');

export const menubarTriggerVariants = cva(
  'rounded-sm px-1.5 py-0.5 text-sm font-medium hover:bg-muted focus-visible:bg-muted aria-expanded:bg-muted flex items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50',
);
