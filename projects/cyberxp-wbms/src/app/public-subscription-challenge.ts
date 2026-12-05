import { Component, ElementRef, OnDestroy, OnInit, input, output, viewChild } from '@angular/core';

type Turnstile = {
  render(host: HTMLElement, options: Record<string, unknown>): string;
  remove(widget: string): void;
};

let scriptLoad: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  const browser = window as Window & { turnstile?: Turnstile };
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  return scriptLoad ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => browser.turnstile ? resolve(browser.turnstile) : reject();
    script.onerror = () => { script.remove(); reject(); };
    document.head.append(script);
  }).catch(() => {
    scriptLoad = undefined;
    throw new Error('The security check could not be loaded.');
  });
}

@Component({
  selector: 'app-public-subscription-challenge',
  template: '<div #host></div>',
})
export class PublicSubscriptionChallenge implements OnInit, OnDestroy {
  readonly siteKey = input.required<string>();
  readonly action = input.required<string>();
  readonly proof = output<string>();
  readonly failed = output<void>();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private provider?: Turnstile;
  private widget?: string;
  private destroyed = false;

  async ngOnInit(): Promise<void> {
    try {
      this.provider = await loadTurnstile();
      if (this.destroyed) return;
      this.widget = this.provider.render(this.host().nativeElement, {
        sitekey: this.siteKey(),
        action: this.action(),
        theme: document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light',
        size: window.matchMedia('(width < 380px)').matches ? 'compact' : 'normal',
        callback: (token: string) => this.proof.emit(token),
        'expired-callback': () => this.proof.emit(''),
        'error-callback': () => { this.proof.emit(''); this.failed.emit(); },
      });
    } catch {
      if (!this.destroyed) this.failed.emit();
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.widget !== undefined) this.provider?.remove(this.widget);
  }
}
