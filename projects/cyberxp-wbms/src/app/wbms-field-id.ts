import { afterNextRender, Directive, ElementRef, inject, input, Renderer2 } from '@angular/core';

@Directive({ selector: '[wbmsFieldId]' })
export class WbmsFieldId {
  readonly wbmsFieldId = input.required<string>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  constructor() {
    afterNextRender(() => {
      const inputElement = this.host.nativeElement.querySelector('input');
      if (inputElement) this.renderer.setAttribute(inputElement, 'id', this.wbmsFieldId());
    });
  }
}
