import {
  Component,
  computed,
  input,
} from '@angular/core';

// ========================================
// Generic Company Icon
// ========================================

@Component({
  selector: 'cxp-icon-app-company',

  standalone: true,

  template: `
    <div
      class="company-icon"
      [style.width.px]="pixels()"
      [style.height.px]="pixels()"
      [style.font-size.px]="fontSize()"
      aria-hidden="true"
    >

      {{ initials() }}

    </div>
  `,

  styles: [`

    :host {
      display: inline-flex;

      flex-shrink: 0;

      align-items: center;
      justify-content: center;
    }

    .company-icon {
      display: flex;

      align-items: center;
      justify-content: center;

      color: inherit;

      background-color:
        var(--color-background-tertiary);

      border: none;
      border-radius: 0;

      font-family: inherit;
      font-weight: 400;
      line-height: 1;

      white-space: nowrap;

      box-sizing: border-box;
      overflow: hidden;
    }

  `],
})
export class CxpIconAppCompany {

  // ======================================
  // Inputs
  // ======================================

  readonly companyName = input<string>('');

  readonly acronym = input<string>('');

  readonly size =
    input<'sm' | 'md' | 'lg' | 'xl'>('md');

  // ======================================
  // Icon Dimensions
  // ======================================

  readonly pixels = computed(() => ({

    sm: 16,

    md: 24,

    lg: 32,

    xl: 48,

  })[this.size()]);

  // ======================================
  // Company Initials
  // ======================================

  readonly initials = computed(() => {

    const acronym = this.acronym()
      .trim()
      .toUpperCase()
      .replace(/[^\p{L}\p{N}]/gu, '');

    if (acronym) {

      return Array.from(acronym)
        .slice(0, 3)
        .join('');

    }

    const excludedWords = new Set([
      'AND',
      'THE',
      'OF',
      'INC',
      'INCORPORATED',
      'CORP',
      'CORPORATION',
      'CO',
      'COMPANY',
      'LTD',
      'LIMITED',
      'LLC',
      'OPC',
    ]);

    const words = this.companyName()
      .toUpperCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter(word =>
        word.length > 0 &&
        !excludedWords.has(word)
      );

    if (words.length === 0) {
      return 'CO';
    }

    if (words.length === 1) {

      return Array.from(words[0])
        .slice(0, 2)
        .join('');

    }

    return words
      .slice(0, 3)
      .map(word => Array.from(word)[0])
      .join('');

  });

  // ======================================
  // Acronym Font Size
  // ======================================

  readonly fontSize = computed(() => {

    const length =
      Array.from(this.initials()).length;

    const ratio =
      length > 2 ? 0.32 : 0.42;

    return this.pixels() * ratio;

  });

}