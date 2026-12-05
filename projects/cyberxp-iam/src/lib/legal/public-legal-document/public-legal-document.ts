import { HttpBackend, HttpClient } from '@angular/common/http';
import { Component, DestroyRef, InjectionToken, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CxpButton } from 'cyberxp-ui';
import { IAM_CONFIG } from '../../configuration/iam-config.token';

interface LegalBlock {
  kind: 'heading' | 'subheading' | 'paragraph' | 'bullet';
  text: string;
}

interface PublishedPolicy {
  title: string;
  body: string;
}

type LegalSlug = 'data-privacy' | 'terms-and-conditions';

export const PUBLIC_LEGAL_FALLBACK = new InjectionToken<Partial<Record<LegalSlug, PublishedPolicy>>>(
  'Public legal document fallback',
);

@Component({
  selector: 'cxp-public-legal-document',
  standalone: true,
  imports: [CxpButton],
  templateUrl: './public-legal-document.html',
  styleUrl: './public-legal-document.css',
})
export class PublicLegalDocument implements OnInit {
  readonly slug = input.required<LegalSlug>();
  readonly policy = signal<{ title: string; blocks: LegalBlock[] } | null>(null);
  readonly loading = signal(false);
  readonly error = signal(false);
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly destroyRef = inject(DestroyRef);
  private readonly origin = inject(IAM_CONFIG).apiBaseUrl.replace(/\/+$/, '');
  private readonly fallback = inject(PUBLIC_LEGAL_FALLBACK, { optional: true });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set(false);
    this.http.get<{ data?: PublishedPolicy }>(this.origin + '/api/v1/public/legal/' + this.slug())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          this.loading.set(false);
          this.showPolicy(response.data);
        },
        error: () => {
          this.loading.set(false);
          this.showPolicy();
        },
      });
  }

  private showPolicy(published?: PublishedPolicy): void {
    const data = published?.body && published.title ? published : this.fallback?.[this.slug()];
    if (!data) {
      this.error.set(true);
      return;
    }
    this.policy.set({ title: data.title, blocks: this.readBlocks(data.body) });
  }

  private readBlocks(body: string): LegalBlock[] {
    try {
      const blocks: unknown = JSON.parse(body);
      if (Array.isArray(blocks) && blocks.every((block: unknown): block is LegalBlock =>
        !!block && typeof block === 'object' && 'kind' in block && 'text' in block &&
        typeof block.text === 'string' &&
        (block.kind === 'heading' || block.kind === 'subheading' ||
          block.kind === 'paragraph' || block.kind === 'bullet'))) {
        return blocks;
      }
    } catch {
      // The store also accepts a plain-text body.
    }
    return [{ kind: 'paragraph', text: body }];
  }
}
