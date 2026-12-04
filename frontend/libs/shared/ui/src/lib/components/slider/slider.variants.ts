import { cva } from 'class-variance-authority';

export const sliderVariants = cva('relative flex w-full items-center data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col touch-none select-none data-disabled:opacity-50');

export const sliderTrackVariants = cva('bg-muted relative grow overflow-hidden rounded-full data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1');

export const sliderRangeVariants = cva('bg-primary absolute data-horizontal:h-full data-vertical:w-full select-none');

export const sliderThumbVariants = cva('border-ring ring-ring/50 relative block size-3 shrink-0 rounded-full border bg-white transition-[color,box-shadow] after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 select-none disabled:pointer-events-none disabled:opacity-50');

export const sliderOrientationVariants = cva('absolute', {
  variants: {
    zOrientation: {
      horizontal: 'translate-x-[-50%] rtl:translate-x-[50%]',
      vertical: 'translate-y-[50%]',
    },
  },
  defaultVariants: {
    zOrientation: 'horizontal',
  },
});
