import { AfterViewInit, Component, ElementRef, OnDestroy, ViewEncapsulation, signal, viewChild } from '@angular/core';
import { CxpButton } from 'cyberxp-ui';
import { CarouselController } from './carousel-controller';

@Component({
  selector: 'app-workflow-slides',
  imports: [CxpButton],
  templateUrl: './workflow-slides.html',
  styleUrl: './workflow-slides.css',
  encapsulation: ViewEncapsulation.None,
})
export class WorkflowSlides implements AfterViewInit, OnDestroy {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private controller?: CarouselController;
  readonly paused = signal(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  ngAfterViewInit(): void {
    this.controller = new CarouselController(this.stage().nativeElement);
    void this.controller.play(0, this.paused());
  }

  toggle(): void {
    this.paused.update(paused => !paused);
    if (this.controller) this.controller.paused = this.paused();
  }

  restart(): void {
    void this.controller?.play(0, this.paused());
  }

  ngOnDestroy(): void {
    this.controller?.stop();
  }
}
