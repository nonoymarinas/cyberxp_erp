import { DatePipe, JsonPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiResponse, IAM_CONFIG } from 'cyberxp-iam';
import { CxpButton, CxpInputCheckbox, CxpInputSelect, CxpInputText } from 'cyberxp-ui';

interface Price {
  currency: string;
  amount: number;
  interval: string;
  count: number;
  effectiveDate: string;
  endDate: string | null;
  active: boolean;
  fixedTerm: boolean;
}

interface Entitlement {
  id: number;
  integerValue: number | null;
  booleanValue: boolean | null;
  unlimited: boolean;
}

interface Draft {
  code: string;
  name: string;
  description: string;
  displayOrder: number;
  public: boolean;
  effectiveDate: string;
  prices: Price[];
  entitlements: Entitlement[];
  applications: number[];
}

interface Plan {
  guid: string;
  code: string;
  name: string;
  description: string;
  displayOrder: number;
  public: boolean;
  enabled: boolean;
  revision: number;
  approvalMode: string;
  version: number | null;
  status: string | null;
  pricing: Price[];
}

interface Version extends Pick<Draft, 'prices' | 'entitlements' | 'applications' | 'effectiveDate' | 'description'> {
  number: number;
  status: string;
}

interface Catalog {
  total: number;
  enabled: number;
  matched: number;
  items: Plan[];
  currencies: string[];
  intervals: string[];
  entitlementDefinitions: { id: number; name: string; type: string; unit: string; description: string }[];
  applicationDefinitions: { id: number; name: string; active: boolean }[];
}

interface PlanDetail {
  plan: Plan;
  versions: Version[];
  history: { eventId: number; action: string; at: string; actorId: number;
    before?: Record<string, unknown>; after?: Record<string, unknown> }[];
}

@Component({
  selector: 'app-subscription-plans',
  imports: [DatePipe, JsonPipe, FormsModule, RouterLink, CxpButton, CxpInputCheckbox, CxpInputSelect, CxpInputText],
  templateUrl: './subscription-plans.html',
  styleUrl: './subscription-plans.css',
})
export class SubscriptionPlans {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly endpoint = inject(IAM_CONFIG).apiBaseUrl.replace(/\/+$/, '') + '/api/v1/admin/platform/subscription-plans';
  readonly id = this.route.snapshot.paramMap.get('id');
  readonly isNew = this.route.snapshot.data['newPlan'] === true;
  readonly base = '/app/subscriptions/plans';
  readonly today = new Date().toISOString().slice(0, 10);
  search = '';
  page = 1;
  busy = false;
  error = '';
  message = '';
  preview = false;
  catalog?: Catalog;
  detail?: PlanDetail;
  draft: Draft = {
    code: '', name: '', description: '', displayOrder: 100, public: false,
    effectiveDate: this.today, prices: [], entitlements: [], applications: [],
  };

  get editable(): boolean {
    return this.isNew || this.detail?.versions.some(version => version.status === 'DRAFT') === true;
  }

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    await this.perform(async () => {
      this.catalog = await this.read<Catalog>('', { search: this.search, page: this.page, size: 20 });
      if (this.id) this.load(await this.read<PlanDetail>('/' + this.id));
    });
  }

  async action(action: string): Promise<void> {
    await this.perform(async () => {
      const endpoint = this.id ? this.endpoint + '/' + this.id + '/' + action : this.endpoint;
      const document = { ...this.draft, revision: this.detail?.plan.revision };
      const result = this.unwrap(await firstValueFrom(this.http.post<ApiResponse<PlanDetail | { valid: boolean }>>(
        endpoint, document, { withCredentials: true },
      )));
      if ('valid' in result) {
        this.message = 'The saved draft passed validation.';
      } else if (this.isNew) {
        await this.router.navigate([this.base, result.plan.guid]);
      } else {
        this.load(result);
        this.message = 'Plan updated.';
      }
    });
  }

  addPrice(): void {
    const currency = this.catalog?.currencies?.[0];
    const interval = this.catalog?.intervals?.[0];
    if (!currency || !interval) return;
    this.draft.prices.push({ currency, interval, amount: 0, count: 1,
      effectiveDate: this.draft.effectiveDate, endDate: null, active: true, fixedTerm: false });
  }

  setApplication(id: number, included: boolean): void {
    this.draft.applications = this.draft.applications.filter(item => item !== id);
    if (included) this.draft.applications.push(id);
  }

  entitlement(id: number): Entitlement | undefined {
    return this.draft.entitlements.find(value => value.id === id);
  }

  setEntitlement(id: number, type: string, included: boolean): void {
    this.draft.entitlements = this.draft.entitlements.filter(value => value.id !== id);
    if (included) this.draft.entitlements.push({
      id, integerValue: type === 'INTEGER' ? 0 : null, booleanValue: type === 'BOOLEAN' ? false : null, unlimited: false,
    });
  }

  money(price: Price): string {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: price.currency }).format(price.amount);
  }

  options(values: string[] | undefined) {
    return (values ?? []).map(value => ({ label: value, value }));
  }

  private load(detail: PlanDetail): void {
    this.detail = detail;
    const version = detail.versions.find(item => item.status === 'DRAFT')
      ?? detail.versions.find(item => item.status === 'PUBLISHED') ?? detail.versions[0];
    this.draft = { ...this.draft, ...detail.plan,
      description: version?.description ?? detail.plan.description ?? '',
      effectiveDate: version?.effectiveDate ?? this.today, prices: version?.prices ?? [],
      applications: version?.applications ?? [], entitlements: version?.entitlements ?? [] };
  }

  private async read<T>(suffix: string, params: Record<string, string | number> = {}): Promise<T> {
    return this.unwrap(await firstValueFrom(
      this.http.get<ApiResponse<T>>(this.endpoint + suffix, { params, withCredentials: true }),
    ));
  }

  private unwrap<T>(response: ApiResponse<T>): T {
    if (!response.success || response.data == null) throw new Error(response.message || 'Catalog unavailable.');
    return response.data;
  }

  private async perform(operation: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = '';
    this.message = '';
    try {
      await operation();
    } catch (error) {
      this.error = error instanceof HttpErrorResponse ? error.error?.message || 'The catalog request failed.'
        : error instanceof Error ? error.message : 'The catalog request failed.';
    } finally {
      this.busy = false;
      this.changeDetector.markForCheck();
    }
  }
}
