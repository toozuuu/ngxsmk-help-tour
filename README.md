# ✨ ngxsmk-help-tour

Angular **17+** standalone **help/spotlight tour** library — highlight elements (spotlight-only) or show guided **cards** with next/prev controls. Lightweight, a11y‑friendly, and SSR‑aware.

[![npm version](https://img.shields.io/npm/v/ngxsmk-help-tour.svg)](https://www.npmjs.com/package/ngxsmk-help-tour)
[![downloads](https://img.shields.io/npm/dm/ngxsmk-help-tour.svg)](https://www.npmjs.com/package/ngxsmk-help-tour)
![angular version](https://img.shields.io/badge/angular-%5E17.0-red)
![license](https://img.shields.io/badge/license-MIT-blue)

---

## 🚀 Features

* 🧩 **Standalone** Angular component (no NgModule) + simple service API
* 🔦 **Spotlight-only focus** *or* full **Card tour** mode
* ⌨️ **Keyboard nav**: ← → / Enter / Esc
* 🕒 **Auto‑advance** between steps (`autoAdvanceMs`) with optional pause on hover
* 🖱 **Click‑through** control on mask (block/allow background clicks)
* 🟢 **Shape presets**: `rect` or `circle`, per‑step padding + border radius
* 🧭 **Viewport aware** card positioning (top/bottom/left/right/auto)
* ♿ **Accessible** (dialog semantics in card mode, close with Esc)
* 🧪 **SSR‑friendly** (no direct DOM in service; guarded usage in component)

---

## 📦 Install

```bash
  npm i ngxsmk-help-tour
```

Requires Angular **17+**.

---

## 🔧 Setup

Add the overlay host once near the root of your app:

```html
<ngxsmk-help-tour></ngxsmk-help-tour>
```

---

## ✴️ Spotlight‑only (focus) — one‑liner

Use `focus(target, options?)` to highlight any element without showing a card:

```ts
import { Component } from '@angular/core';
import { HelpTourService } from 'ngxsmk-help-tour';

@Component({ selector: 'app-demo', standalone: true, template: `
  <button id="hero-cta" (click)="highlight()">Hero CTA</button>
  <ngxsmk-help-tour></ngxsmk-help-tour>
`})
export class DemoComponent {
  constructor(private tour: HelpTourService) {}
  highlight() {
    this.tour.focus('#hero-cta', {
      padding: 12,
      shape: 'rect',            // or 'circle'
      maskOpacity: 0.7,
      // autoAdvanceMs: 2000,    // uncomment to auto-close after 2s
      allowClose: true,
    });
  }
}
```

---

## 🧭 Full Card Tour

Define steps and start a guided tour with titles/content and navigation.

```ts
import { Component } from '@angular/core';
import { HelpTourComponent, HelpTourService, TourStep } from 'ngxsmk-help-tour';

@Component({
  selector: 'app-card-demo',
  standalone: true,
  imports: [HelpTourComponent],
  template: `
    <button id="hero-cta" (click)="startTour()">Start Tour</button>
    <a id="profile-btn">Profile</a>
    <div id="side-nav">Sidebar</div>
    <ngxsmk-help-tour></ngxsmk-help-tour>
  `
})
export class CardDemoComponent {
  constructor(private tour: HelpTourService) {}
  startTour() {
    const steps: TourStep[] = [
      { id: 'welcome', target: '#hero-cta', title: 'Welcome', content: 'Click here to begin', placement: 'bottom', padding: 10 },
      { id: 'nav', target: '#side-nav', title: 'Navigation', content: 'Use the sidebar to switch sections', placement: 'right' },
      { id: 'profile', target: '#profile-btn', title: 'Profile', content: 'Manage your account here', placement: 'top', shape: 'circle' }
    ];
    this.tour.start(steps, { mode: 'card', maskOpacity: 0.6, storageKey: 'help-tour-v1' });
  }
}
```

---

## ⚙️ API

### `HelpTourService`

* `start(steps: TourStep[], options?: TourOptions)` — start a tour
* `focus(target, options?)` — **spotlight‑only** single step (no card)
* `next()` / `prev()` / `close(completed?: boolean)`
* `goTo(indexOrId)` — jump to a specific step
* `startIfNotCompleted(steps, options?)` — respects `storageKey`
* `setOptions(partial)` — update global options at runtime
* Signals (readonly): `active`, `current`, `currentIndex`, `count`, `options`

### `TourStep`

```ts
{
  id: string;
  target: string | ElementRef<HTMLElement>;
  title?: string;            // (card mode)
  content?: string;          // (card mode)
  placement?: 'auto'|'top'|'bottom'|'left'|'right';
  offset?: number;           // gap between card and target
  padding?: number;          // spotlight padding
  shape?: 'rect'|'circle';
  borderRadius?: number|string;
  beforeEnter?: () => void|Promise<void>;
  beforeLeave?: () => void|Promise<void>;
  canProceed?: () => boolean|Promise<boolean>;
}
```

### `TourOptions`

```ts
{
  mode?: 'spotlight'|'card';
  maskOpacity?: number;         // 0..1
  allowClose?: boolean;         // esc / mask click
  keyboard?: boolean;           // arrow keys / enter / esc
  clickThrough?: boolean;       // allow background clicks
  autoAdvanceMs?: number;       // auto-next/close after ms
  pauseOnHover?: boolean;       // pause auto-advance on hover
  scrollBehavior?: 'smooth'|'auto';
  storageKey?: string;          // mark completed in localStorage
  waitForSelectorMs?: number;   // poll time for late targets
  theme?: 'light'|'dark';
}
```

---

## 🎨 Theming

Customize via CSS variables (global or scoped to the host):

```css
ngxsmk-help-tour {
  --tour-bg: #111827;        /* card bg (card mode) */
  --tour-fg: #fff;           /* card text */
  --tour-accent: #22d3ee;    /* buttons & spotlight border */
  --tour-mask: rgba(0,0,0,.60);
  --tour-radius: 12px;       /* card radius */
  --tour-shadow: 0 10px 30px rgba(0,0,0,.25);
}
```

---

## 🖼 Demo (optional)

Create a quick demo app and serve:

```bash
  ng generate application ngxsmk-help-tour-demo --standalone --routing=false --style=scss
  ng serve ngxsmk-help-tour-demo
```

*Open [http://localhost:4200](http://localhost:4200)*

---

## 🧪 Tips

* For **spotlight tours**, consider `autoAdvanceMs` and `clickThrough:false` for guided focus.
* If a target may render later (lazy components/routes), set `waitForSelectorMs`.
* Use `storageKey` to **run once** per user.

---

## 🔖 Topics

`angular` · `angular17` · `angular-standalone` · `onboarding` · `product-tour` · `spotlight` · `overlay` · `a11y` · `ngxsmk`

---

## 📄 License

[MIT](./LICENSE)
