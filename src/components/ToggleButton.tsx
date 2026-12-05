/** A button that shows whether it's on (aria-pressed). Used for chips, pickers and segmented controls. */

import type { ButtonHTMLAttributes } from 'react';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-pressed'> {
  pressed: boolean;
}

export function ToggleButton({ pressed, ...rest }: Props) {
  return <button type="button" aria-pressed={pressed} {...rest} />;
}
