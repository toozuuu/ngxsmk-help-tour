import { Injectable, signal, computed } from '@angular/core';
import { ElementRef } from '@angular/core';
import { TourOptions, TourStep } from './models';

@Injectable({ providedIn: 'root' })
export class HelpTourService {
  private readonly steps = signal<TourStep[]>([]);
  private readonly index = signal<number>(-1);
  private readonly opts = signal<TourOptions>({
    maskOpacity: 0.55,
    allowClose: true,
    keyboard: true,
    theme: 'light',
    scrollBehavior: 'smooth',
    mode: 'card',
    clickThrough: false
  });

  // ---- Derived state
  readonly active = computed(() => this.index() >= 0);
  readonly current = computed(() => {
    const i = this.index(); const s = this.steps();
    return i >= 0 && i < s.length ? s[i] : null;
  });
  readonly currentIndex = computed(() => this.index());
  readonly count = computed(() => this.steps().length);
  readonly options = computed(() => this.opts());

  // ---- Core controls
  start(steps: TourStep[], options?: TourOptions) {
    this.steps.set(steps ?? []);
    if (options) this.opts.set({ ...this.opts(), ...options });
    if (steps?.length) this.index.set(0);
  }

  async next() {
    const cur = this.current();
    if (!cur) return;
    if (cur.canProceed && !(await cur.canProceed())) return;
    if (cur.beforeLeave) await cur.beforeLeave();

    const next = this.index() + 1;
    if (next < this.steps().length) {
      this.index.set(next);
      const now = this.current();
      if (now?.beforeEnter) await now.beforeEnter();
    } else {
      this.close(true);
    }
  }

  async prev() {
    const cur = this.current();
    if (cur?.beforeLeave) await cur.beforeLeave();
    const prev = this.index() - 1;
    this.index.set(Math.max(prev, 0));
    const now = this.current();
    if (now?.beforeEnter) await now.beforeEnter();
  }

  close(completed = false) {
    const key = this.opts().storageKey;
    if (completed && key) localStorage.setItem(key, '1');
    this.index.set(-1);
    this.steps.set([]);
  }

  // ---- Convenience & utilities

  /** Spotlight a single element with no card (focus-only). */
  focus(
    target: string | ElementRef<HTMLElement>,
    options?: Partial<Omit<TourStep, 'id'|'target'>> & Partial<TourOptions>
  ) {
    const step: TourStep = {
      id: 'focus-' + (typeof target === 'string' ? target : 'el'),
      target,
      padding: options?.padding ?? 8,
      shape: options?.shape ?? 'rect',
      borderRadius: options?.borderRadius
    };
    const merged: TourOptions = {
      ...this.opts(),
      ...options,
      mode: 'spotlight',             // force spotlight-only
    };
    this.start([step], merged);
  }

  /** Change global options at runtime (keeps current steps/index). */
  setOptions(partial: Partial<TourOptions>) {
    this.opts.set({ ...this.opts(), ...partial });
  }

  /** Jump to a step by index or id. */
  async goTo(indexOrId: number | string) {
    let idx = -1;
    if (typeof indexOrId === 'number') {
      idx = Math.max(0, Math.min(this.steps().length - 1, indexOrId));
    } else {
      idx = this.steps().findIndex(s => s.id === indexOrId);
      if (idx < 0) return;
    }
    const cur = this.current();
    if (cur?.beforeLeave) await cur.beforeLeave();
    this.index.set(idx);
    const now = this.current();
    if (now?.beforeEnter) await now.beforeEnter();
  }

  /** Start only if not completed per storageKey (run-once behavior). */
  startIfNotCompleted(steps: TourStep[], options?: TourOptions) {
    const key = options?.storageKey ?? this.opts().storageKey;
    if (key && localStorage.getItem(key)) return;
    this.start(steps, options);
  }

  /** Replace all steps (keeps current index if valid). */
  updateSteps(steps: TourStep[]) {
    const oldIdx = this.index();
    this.steps.set(steps ?? []);
    if (!steps?.length) { this.index.set(-1); return; }
    this.index.set(Math.min(oldIdx < 0 ? 0 : oldIdx, steps.length - 1));
  }

  /** Merge-update a step by id. */
  updateStepById(id: string, partial: Partial<TourStep>) {
    const arr = this.steps().slice();
    const i = arr.findIndex(s => s.id === id);
    if (i < 0) return;
    arr[i] = { ...arr[i], ...partial };
    this.steps.set(arr);
  }

  /** Reset completion flag for a given storageKey (or current one). */
  reset(key?: string) {
    const k = key ?? this.opts().storageKey;
    if (k) localStorage.removeItem(k);
  }

  /** Check if a tour (storageKey) is completed. */
  isCompleted(key?: string): boolean {
    const k = key ?? this.opts().storageKey;
    return !!(k && localStorage.getItem(k));
  }
}
