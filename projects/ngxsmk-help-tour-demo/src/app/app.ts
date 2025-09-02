import {Component} from '@angular/core';
import {HelpTourComponent, HelpTourService, TourStep} from 'ngxsmk-help-tour';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HelpTourComponent],
  template: `
    <main style="padding:2rem;font-family:system-ui">
      <h1>ngxsmk-help-tour Demo</h1>

      <div style="margin-bottom:1rem">
        <button (click)="startSpotlight()">Start Spotlight Tour</button>
        <button (click)="startCard()">Start Card Tour</button>
      </div>

      <section style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        <button id="hero-cta" style="padding:1rem;border-radius:10px;border:1px solid #e5e7eb">Hero CTA</button>
        <div id="side-nav" style="padding:1rem;border-radius:10px;border:1px solid #e5e7eb">Sidebar</div>
        <a id="profile-btn" href="#"
           style="padding:1rem;border-radius:10px;border:1px solid #e5e7eb;display:inline-block">Profile</a>
      </section>

      <ngxsmk-help-tour></ngxsmk-help-tour>
    </main>
  `
})
export class App {
  constructor(private readonly tour: HelpTourService) {
  }

  startSpotlight() {
    const steps: TourStep[] = [
      {id: 'hero', target: '#hero-cta', padding: 10, shape: 'rect'},
      {id: 'profile', target: '#profile-btn', padding: 8, shape: 'circle'},
      {id: 'nav', target: '#side-nav', padding: 8}
    ];
    this.tour.start(steps, {
      mode: 'spotlight',
      autoAdvanceMs: 2000,
      pauseOnHover: true,
      allowClose: true,
      maskOpacity: 0.65,
      clickThrough: false
    });
  }

  startCard() {
    const steps: TourStep[] = [
      {
        id: 'hero',
        target: '#hero-cta',
        title: 'Welcome',
        content: 'Click here to start',
        placement: 'bottom',
        padding: 10
      },
      {
        id: 'nav',
        target: '#side-nav',
        title: 'Navigation',
        content: 'Use the sidebar to switch sections',
        placement: 'right'
      },
      {
        id: 'profile',
        target: '#profile-btn',
        title: 'Profile',
        content: 'Manage your account here',
        placement: 'top',
        shape: 'circle'
      }
    ];
    const key = 'help-tour-completed-v1';
    if (!localStorage.getItem(key)) {
      this.tour.start(steps, {storageKey: key, mode: 'card', maskOpacity: 0.6});
    } else {
      this.tour.start(steps, {mode: 'card', maskOpacity: 0.6});
    }
  }
}
