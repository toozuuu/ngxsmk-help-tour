import {Component, computed, effect, ElementRef, HostListener, inject, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HelpTourService} from './help-tour.service';
import {TourStep} from './models';

@Component({
  selector: 'ngxsmk-help-tour',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tour-root"
         *ngIf="svc.active()"
         (mouseenter)="onHover(true)"
         (mouseleave)="onHover(false)"
         [style.pointer-events]="svc.options().clickThrough ? 'none' : 'auto'">

      <!-- Mask (controls click-through via style on root/mask) -->
      <div class="tour-mask"
           [ngStyle]="maskStyle()"
           [style.pointer-events]="svc.options().clickThrough ? 'none' : 'auto'"
           (click)="onMaskClick()"></div>

      <!-- Spotlight rectangle (or circle with border radius) -->
      <div class="tour-spotlight" [ngStyle]="spotStyle()"></div>

      <!-- Optional progress bar -->
      <div class="tour-progress" *ngIf="svc.count() > 1"
           [style.setProperty]="'--p,' + ((svc.currentIndex()+1)/svc.count())"></div>

      <!-- Card is conditional (mode === 'card') -->
      <div *ngIf="svc.options().mode === 'card'"
           class="tour-card" [ngStyle]="cardStyle()"
           role="dialog" aria-modal="true" aria-live="polite">
        <div class="tour-head">
          <strong class="tour-title">
            {{ current()?.title || ('Step ' + (svc.currentIndex() + 1)) }}
          </strong>
          <button class="tour-close" (click)="svc.close()" *ngIf="svc.options().allowClose" aria-label="Close">×
          </button>
        </div>
        <div class="tour-body">
          <p>{{ current()?.content }}</p>
        </div>
        <div class="tour-foot">
          <span class="tour-counter">{{ svc.currentIndex() + 1 }} / {{ svc.count() }}</span>
          <div class="tour-actions">
            <button (click)="svc.prev()" [disabled]="svc.currentIndex()===0">Back</button>&nbsp;
            <button (click)="svc.next()">
              {{ svc.currentIndex() + 1 === svc.count() ? 'Finish' : 'Next' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 9999;
    }

    .tour-root {
      position: fixed;
      inset: 0;
      pointer-events: auto;
    }

    .tour-mask {
      position: fixed;
      inset: 0;
      background: var(--tour-mask, rgba(0, 0, 0, .55));
      /* Use CSS masks (with fallback to hole illusion via spotlight border) */
      -webkit-mask: radial-gradient(200px 200px at var(--x) var(--y), transparent 98%, black 100%);
      mask: radial-gradient(200px 200px at var(--x) var(--y), transparent 98%, black 100%);
    }

    .tour-spotlight {
      position: fixed;
      border: 2px solid var(--tour-accent, #22d3ee);
      border-radius: var(--r, 12px);
      left: var(--l);
      top: var(--t);
      width: var(--w);
      height: var(--h);
      box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0);
      pointer-events: none;
    }

    .tour-progress {
      position: fixed;
      top: 0;
      left: 0;
      height: 3px;
      width: 100vw;
      background: linear-gradient(to right, var(--tour-accent, #22d3ee) calc(var(--p) * 100%), transparent 0);
      pointer-events: none;
    }

    .tour-card {
      position: fixed;
      min-width: 260px;
      max-width: 360px;
      pointer-events: auto;
      background: var(--tour-bg, #111827);
      color: var(--tour-fg, #fff);
      border-radius: var(--tour-radius, 12px);
      box-shadow: var(--tour-shadow, 0 10px 30px rgba(0, 0, 0, .25));
      padding: 12px;
      left: var(--cl);
      top: var(--ct);
    }

    .tour-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: .5rem;
    }

    .tour-title {
      font-weight: 600;
    }

    .tour-close {
      background: transparent;
      color: inherit;
      font-size: 20px;
      line-height: 1;
      border: 0;
      cursor: pointer;
    }

    .tour-body {
      margin: .5rem 0 .75rem;
    }

    .tour-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .tour-actions button {
      background: var(--tour-accent, #22d3ee);
      color: #001018;
      border: 0;
      padding: .4rem .75rem;
      border-radius: 8px;
      cursor: pointer;
    }

    .tour-actions button[disabled] {
      opacity: .6;
      cursor: not-allowed;
    }
  `]
})
export class HelpTourComponent {
  svc = inject(HelpTourService);
  host = inject(ElementRef<HTMLElement>);
  rect = signal<DOMRect | null>(null);
  hovering = signal(false);

  current = () => this.svc.current();

  private timerId?: any;

  constructor() {
    // On step change, scroll to target and compute rect; manage auto-advance timer.
    effect(async () => {
      this.clearTimer();
      if (!this.svc.active()) return;
      const step = this.current();
      if (!step) return;

      const el = await this.ensureTarget(step);
      if (!el) { // skip missing targets
        this.svc.next();
        return;
      }

      try {
        el.scrollIntoView({behavior: this.svc.options().scrollBehavior ?? 'smooth', block: 'center', inline: 'center'});
      } catch {
      }

      queueMicrotask(() => this.rect.set(el.getBoundingClientRect()));

      // Auto-advance (spotlight or card), pause on hover if enabled
      const ms = this.svc.options().autoAdvanceMs;
      if (ms && ms > 0) {
        this.timerId = setTimeout(() => this.svc.next(), ms);
      }

      // Click target to advance (spotlight mode convenience)
      if (this.svc.options().mode === 'spotlight') {
        const handler = () => this.svc.next();
        el.addEventListener('click', handler, {once: true});
        // No need to store/remove; advancing destroys handler via once:true
      }
    });
  }

  private resolveTarget(step: TourStep): HTMLElement | null {
    if (typeof step.target === 'string') return document.querySelector(step.target) as HTMLElement | null;
    return step.target?.nativeElement ?? null;
  }

  private async ensureTarget(step: TourStep): Promise<HTMLElement | null> {
    const immediate = this.resolveTarget(step);
    if (immediate) return immediate;

    const max = this.svc.options().waitForSelectorMs ?? 0;
    if (!max) return null;

    const start = Date.now();
    while (Date.now() - start < max) {
      await new Promise(r => setTimeout(r, 100));
      const el = this.resolveTarget(step);
      if (el) return el;
    }
    return null;
  }

  maskStyle = computed(() => {
    const r = this.rect();
    const pad = this.current()?.padding ?? 8;
    const x = r ? r.left + r.width / 2 : innerWidth / 2;
    const y = r ? r.top + r.height / 2 : innerHeight / 2;
    const opacity = this.svc.options().maskOpacity ?? .55;
    return {
      '--x': `${x}px`,
      '--y': `${y}px`,
      'background': `rgba(0,0,0,${opacity})`
    } as any;
  });

  spotStyle = computed(() => {
    const r = this.rect();
    if (!r) return {};
    const pad = this.current()?.padding ?? 8;
    const shape = this.current()?.shape ?? 'rect';
    const br = this.current()?.borderRadius ?? (shape === 'circle' ? '9999px' : '12px');
    return {
      '--l': `${Math.max(8, r.left - pad)}px`,
      '--t': `${Math.max(8, r.top - pad)}px`,
      '--w': `${r.width + pad * 2}px`,
      '--h': `${r.height + pad * 2}px`,
      '--r': typeof br === 'number' ? `${br}px` : br
    } as any;
  });

  cardStyle = computed(() => {
    const r = this.rect();
    if (!r) return {};
    const place = this.current()?.placement ?? 'auto';
    const gap = this.current()?.offset ?? 10;
    let top = r.bottom + gap, left = r.left;

    if (place === 'top') top = r.top - gap - 10;
    if (place === 'bottom') top = r.bottom + gap;
    if (place === 'left') {
      top = r.top;
      left = r.left - 340;
    }
    if (place === 'right') {
      top = r.top;
      left = r.right + gap;
    }

    // Clamp to viewport
    left = Math.min(Math.max(8, left), innerWidth - 368);
    top = Math.min(Math.max(8, top), innerHeight - 220);
    return {'--cl': `${left}px`, '--ct': `${top}px`} as any;
  });

  onMaskClick() {
    if (this.svc.options().allowClose) this.svc.close();
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (!this.svc.options().keyboard || !this.svc.active()) return;
    if (e.key === 'Escape') this.svc.close();
    if (e.key === 'ArrowRight' || e.key === 'Enter') this.svc.next();
    if (e.key === 'ArrowLeft') this.svc.prev();
  }

  onHover(enter: boolean) {
    if (!this.svc.options().pauseOnHover) return;
    this.hovering.set(enter);
    if (enter) this.clearTimer();
    else {
      const ms = this.svc.options().autoAdvanceMs;
      if (ms && ms > 0) this.timerId = setTimeout(() => this.svc.next(), ms);
    }
  }

  private clearTimer() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = undefined;
    }
  }
}
