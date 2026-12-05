import { Component, ElementRef, effect, input, signal, viewChild } from '@angular/core';
import qrcode from 'qrcode-generator';

@Component({
  selector: 'cxp-qr-code',
  standalone: true,
  template: `
    <canvas #surface role="img" [attr.aria-label]="label()" [hidden]="!ready()"></canvas>
    @if (failed()) {
      <p role="status">QR code unavailable.</p>
    }
  `,
  styles: `
    :host { display: block; max-inline-size: 16rem; }
    canvas { inline-size: 100%; block-size: auto; image-rendering: pixelated; }
    canvas:not([hidden]) { display: block; }
  `,
})
export class CxpQrCode {
  readonly value = input.required<string>();
  readonly label = input('QR code');

  protected readonly ready = signal(false);
  protected readonly failed = signal(false);
  private readonly surface = viewChild<ElementRef<HTMLCanvasElement>>('surface');

  constructor() {
    effect(onCleanup => {
      const canvas = this.surface()?.nativeElement;
      const value = this.value();
      this.ready.set(false);
      this.failed.set(false);

      if (!canvas || typeof window === 'undefined' || !value) return;

      onCleanup(() => {
        canvas.width = 0;
        canvas.height = 0;
      });

      try {
        const code = qrcode(0, 'M');
        code.addData(value, 'Byte');
        code.make();

        const count = code.getModuleCount();
        const quietZone = 4;
        const moduleSize = 6;
        const size = (count + 2 * quietZone) * moduleSize;
        canvas.width = canvas.height = size;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas unavailable');

        // Scanner contrast is independent of the application theme.
        context.fillStyle = 'white';
        context.fillRect(0, 0, size, size);
        context.fillStyle = 'black';
        for (let row = 0; row < count; row++) {
          for (let column = 0; column < count; column++) {
            if (code.isDark(row, column)) {
              context.fillRect(
                (column + quietZone) * moduleSize,
                (row + quietZone) * moduleSize,
                moduleSize,
                moduleSize,
              );
            }
          }
        }

        this.ready.set(true);
      } catch {
        canvas.width = 0;
        canvas.height = 0;
        this.failed.set(true);
      }
    });
  }
}
