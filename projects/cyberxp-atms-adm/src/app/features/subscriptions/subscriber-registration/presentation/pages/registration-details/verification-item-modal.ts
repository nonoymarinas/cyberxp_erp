import { DatePipe, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  CxpButton, CxpDisplayValue, CxpIconAuthorization, CxpInputSelect, CxpInputText, CxpModal,
  type CxpSelectOption, type CxpSelectValue,
} from 'cyberxp-ui';
import type { RegistrationVerificationRequirement } from '../../../domain/models/registration-details.model';

@Component({
  selector: 'app-verification-item-modal',
  imports: [DatePipe, TitleCasePipe, CxpButton, CxpDisplayValue, CxpIconAuthorization, CxpInputSelect, CxpInputText, CxpModal],
  templateUrl: './verification-item-modal.html',
  styles: [`
    .item-details { display: grid; gap: var(--space-04); }
    .item-details dl { display: grid; gap: var(--space-03); margin: 0; }
    .item-details dl div { display: grid; grid-template-columns: minmax(90px, 1fr) minmax(0, 2fr); gap: var(--space-03); }
    .item-details dd, .item-details h3, .item-details p { margin: 0; }
    .item-details dt { color: var(--color-text-secondary); }
    .item-details label { display: grid; gap: var(--space-02); }
    .item-details h3 { font-size: var(--font-size-md); font-weight: 400; }
    .header-icon { color: var(--color-accent-icon); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerificationItemModal {
  readonly item = input<RegistrationVerificationRequirement | null>(null);
  readonly registrationReference = input<string | null>(null);
  readonly itemValue = input<string | null>(null);
  readonly statusOptions = input.required<CxpSelectOption[]>();
  readonly selection = input.required<CxpSelectValue>();
  readonly evidence = input.required<string>();
  readonly reason = input.required<string>();
  readonly saving = input.required<boolean>();
  readonly canEdit = input.required<boolean>();
  readonly editing = input.required<boolean>();
  readonly canChangeStatus = input.required<boolean>();
  readonly canProceed = input.required<boolean>();
  readonly error = input<string | null>(null);
  readonly cancelled = output<void>();
  readonly editRequested = output<void>();
  readonly statusChanged = output<CxpSelectValue>();
  readonly evidenceChanged = output<string>();
  readonly reasonChanged = output<string>();
  readonly proceeded = output<void>();
}
