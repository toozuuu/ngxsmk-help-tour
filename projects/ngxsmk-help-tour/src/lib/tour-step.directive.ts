import {Directive, ElementRef, Input} from '@angular/core';
import {HelpTourService} from './help-tour.service';
import {TourPlacement, TourStep} from './models';

/**
 * Optional helper directive — lets you declare step metadata
 * on elements and convert to TourStep programmatically.
 */
@Directive({
  selector: '[ngxsmkTourStep]',
  standalone: true
})
export class TourStepDirective {
  @Input() stepId!: string;
  @Input() stepTitle?: string;
  @Input() stepContent?: string;
  @Input() stepPlacement: TourPlacement = 'auto';
  @Input() stepPadding = 8;
  @Input() stepShape: 'rect' | 'circle' = 'rect';
  @Input() stepRadius?: number | string;

  constructor(private readonly el: ElementRef<HTMLElement>, private readonly tour: HelpTourService) {
  }

  asStep(): TourStep {
    return {
      id: this.stepId,
      title: this.stepTitle,
      content: this.stepContent,
      placement: this.stepPlacement,
      padding: this.stepPadding,
      shape: this.stepShape,
      borderRadius: this.stepRadius,
      target: this.el
    };
  }
}
