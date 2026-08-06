import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Merge class names, letting a caller's class win over a component's default.
 *
 * tailwind-merge is taught this project's scale rather than Tailwind's default
 * one. Without this it does not know that `text-body` is a font size while
 * `text-ink-2` is a colour, so a component passing both would silently lose
 * one of them.
 */
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['hero', 'display', 'title', 'lead', 'body', 'label', 'micro'] }],
      'font-weight': [{ font: ['regular', 'medium', 'semi'] }],
      rounded: [{ rounded: ['none', '1', '2', '3', '4', 'full'] }],
      shadow: [{ shadow: ['none', '1', '2', '3'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
