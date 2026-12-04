import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Every measurement of the calendar derives from two CSS variables declared on the root:
 *
 * - `--cell-size`: the width/height of a single day cell (default `--spacing(7)`)
 * - `--cell-radius`: the corner radius of a day cell (default `var(--radius-md)`)
 *
 * Overriding them through the `class` input rescales the whole calendar, e.g.
 * `class="[--cell-size:--spacing(12)]"`.
 */
export const calendarVariants = cva(
  // `block` because these classes land on the `<z-calendar>` host, which is inline by default.
  'bg-background block w-fit p-2 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(7)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent group/calendar',
);

/** Wraps every rendered month. Stacks on small screens and sits side by side from `md` up. */
export const calendarMonthsVariants = cva('relative flex flex-col gap-4 md:flex-row');

export const calendarMonthVariants = cva('relative flex w-full flex-col gap-4');

export const calendarNavVariants = cva('absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1');

/**
 * Extra classes layered on top of `buttonVariants` — the navigation arrows are rendered with
 * `<button z-button [zType]="zButtonVariant()">`, so the button component supplies the base styling.
 */
export const calendarNavButtonVariants = cva('size-(--cell-size) p-0 select-none aria-disabled:opacity-50');

/** Placeholder that holds an arrow's slot on the months that do not own it. */
export const calendarNavSpacerVariants = cva('size-(--cell-size)');

export const calendarCaptionVariants = cva('flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)');

export const calendarDropdownsVariants = cva('flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium');

export const calendarCaptionLabelVariants = cva('select-none', {
  variants: {
    layout: {
      label: 'text-sm font-medium',
      // In dropdown layout this label is what the user sees of the select underneath it,
      // so it carries the control's height and padding (`cn-calendar-caption-label`, shadcn's marker for it).
      dropdown: 'h-6 ps-1.5 pe-1 flex items-center gap-1 rounded-(--cell-radius) text-sm',
    },
  },
  defaultVariants: {
    layout: 'label',
  },
});

/**
 * Wraps a caption dropdown. A native `<select>` is laid invisible on top of the visible label,
 * so the browser owns the popup while the label owns the looks — the same trick shadcn uses.
 * The focus ring therefore has to come from the select, through `has-[:focus-visible]`.
 */
export const calendarDropdownRootVariants = cva('border-input relative isolate rounded-(--cell-radius) border has-focus:border-ring has-focus:ring-ring/50 has-focus:ring-3 has-disabled:pointer-events-none has-disabled:opacity-50');

/** The native select itself: invisible, but on top and still clickable. */
export const calendarDropdownVariants = cva('bg-popover absolute inset-0 z-10 cursor-pointer opacity-0');

export const calendarWeekdaysVariants = cva('grid w-full grid-cols-[repeat(7,minmax(var(--cell-size),1fr))]');

export const calendarWeekdayVariants = cva('text-muted-foreground flex w-full min-w-(--cell-size) items-center justify-center rounded-(--cell-radius) text-[0.8rem] font-normal select-none');

/** The container for the day rows. */
export const calendarWeeksVariants = cva('mt-2 flex w-full flex-col gap-y-2');
/** @deprecated Use `calendarWeeksVariants` and `calendarRowVariants`. Kept for backward compatibility. */
export const calendarWeekVariants = cva('mt-2 grid w-full grid-cols-[repeat(7,minmax(var(--cell-size),1fr))] gap-x-0 gap-y-2');

/** The day row: 7 columns for the days of the week. `gap-x-0` keeps the range rail continuous. */
export const calendarRowVariants = cva('grid w-full grid-cols-[repeat(7,minmax(var(--cell-size),1fr))] gap-x-0');

export const calendarDayVariants = cva(
  // Round the range rail at both ends of every week row (supports both nested rows and flat grid).
  'relative aspect-square size-full rounded-(--cell-radius) p-0 text-center first:rounded-s-(--cell-radius) last:rounded-e-(--cell-radius) nth-[7n]:rounded-e-(--cell-radius) nth-[7n+1]:rounded-s-(--cell-radius) group/day select-none',
  {
    variants: {
      selected: {
        true: '',
        false: '',
      },
      today: {
        true: 'bg-muted text-foreground rounded-(--cell-radius)',
        false: '',
      },
      rangeStart: {
        // No neighbour to bridge to at the end of a week — do not bleed outside the grid.
        true: 'bg-muted relative isolate z-0 rounded-s-(--cell-radius) after:bg-muted after:absolute after:inset-y-0 after:end-0 after:w-4 [&:last-child]:after:hidden [&:nth-child(7n)]:after:hidden',
        false: '',
      },
      rangeMiddle: {
        true: 'bg-muted rounded-none',
        false: '',
      },
      rangeEnd: {
        true: 'bg-muted relative isolate z-0 rounded-e-(--cell-radius) after:bg-muted after:absolute after:inset-y-0 after:start-0 after:w-4 [&:first-child]:after:hidden [&:nth-child(7n+1)]:after:hidden',
        false: '',
      },
    },
    compoundVariants: [
      {
        // A one-day range is a plain selected day: full radius, no rail.
        rangeStart: true,
        rangeEnd: true,
        className: 'rounded-(--cell-radius) bg-transparent after:hidden',
      },
      {
        // Today + selected outside of a range: the day button owns the highlight.
        today: true,
        selected: true,
        rangeStart: false,
        rangeMiddle: false,
        rangeEnd: false,
        className: 'bg-transparent',
      },
    ],
    defaultVariants: {
      selected: false,
      today: false,
      rangeStart: false,
      rangeMiddle: false,
      rangeEnd: false,
    },
  },
);

export const calendarDayButtonVariants = cva('relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col items-center justify-center gap-1 rounded-(--cell-radius) border border-transparent p-0 text-sm leading-none font-normal transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 dark:hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 disabled:opacity-50 [&>span]:text-xs [&>span]:opacity-70 outline-none disabled:pointer-events-none', {
  variants: {
    selected: {
      true: 'bg-primary text-primary-foreground hover:bg-muted hover:text-foreground',
      false: '',
    },
    rangeStart: {
      true: 'bg-primary text-primary-foreground rounded-(--cell-radius) rounded-s-(--cell-radius) hover:bg-muted hover:text-foreground',
      false: '',
    },
    rangeEnd: {
      true: 'bg-primary text-primary-foreground rounded-(--cell-radius) rounded-e-(--cell-radius) hover:bg-muted hover:text-foreground',
      false: '',
    },
    rangeMiddle: {
      true: 'bg-muted text-foreground rounded-none hover:bg-muted hover:text-foreground',
      false: '',
    },
    outside: {
      true: 'text-muted-foreground aria-selected:text-muted-foreground',
      false: '',
    },
    disabled: {
      true: 'text-muted-foreground cursor-not-allowed opacity-50',
      false: '',
    },
  },
  compoundVariants: [
    {
      // A one-day range renders as a regular selected day.
      rangeStart: true,
      rangeEnd: true,
      className: 'rounded-(--cell-radius) bg-primary text-primary-foreground',
    },
  ],
  defaultVariants: {
    selected: false,
    rangeStart: false,
    rangeEnd: false,
    rangeMiddle: false,
    outside: false,
    disabled: false,
  },
});

export type ZardCalendarCaptionLabelVariants = NonNullable<VariantProps<typeof calendarCaptionLabelVariants>['layout']>;
