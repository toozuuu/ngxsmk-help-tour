import { ElementRef } from '@angular/core';

export type TourPlacement = 'auto' | 'top' | 'bottom' | 'left' | 'right';

export interface TourStep {
  id: string;
  target: string | ElementRef<HTMLElement>;
  title?: string;
  content?: string;
  placement?: TourPlacement;
  offset?: number;
  padding?: number;
  shape?: 'rect' | 'circle';
  borderRadius?: number | string;
  beforeEnter?: () => void | Promise<void>;
  beforeLeave?: () => void | Promise<void>;
  canProceed?: () => boolean | Promise<boolean>;
}

export interface TourOptions {
  maskOpacity?: number;
  allowClose?: boolean;
  keyboard?: boolean;
  storageKey?: string;
  theme?: 'light' | 'dark';
  scrollBehavior?: ScrollBehavior; // 'smooth' | 'auto'
  mode?: 'spotlight' | 'card';     // spotlight-only or show card
  autoAdvanceMs?: number;          // auto next after ms (spotlight-friendly)
  pauseOnHover?: boolean;          // pause auto-advance on hover
  clickThrough?: boolean;          // allow clicks to pass through the mask
  waitForSelectorMs?: number;      // polling time when target not found yet
}
