import { cva, type VariantProps } from 'class-variance-authority';

export const accordionVariants = cva('');

export const accordionItemVariants = cva('flex flex-1 flex-col not-last:border-b', {
  variants: {},
  defaultVariants: {},
});

export const accordionTriggerVariants = cva(
  'flex w-full flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-2.5 text-start text-sm font-medium transition-all focus-visible:border-ring focus-visible:ring-ring/50 hover:underline focus-visible:ring-[3px] group border border-transparent outline-none disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {},
    defaultVariants: {},
  },
);

export const accordionContentVariants = cva('grid text-sm transition-all', {
  variants: {
    isOpen: {
      true: 'grid-rows-[1fr]',
      false: 'grid-rows-[0fr]',
    },
  },
  defaultVariants: {
    isOpen: false,
  },
});

export type ZardAccordionVariants = VariantProps<typeof accordionVariants>;
export type ZardAccordionItemVariants = VariantProps<typeof accordionItemVariants>;
export type ZardAccordionTriggerVariants = VariantProps<typeof accordionTriggerVariants>;
export type ZardAccordionContentVariants = VariantProps<typeof accordionContentVariants>;
