import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { NEVER, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PlatformAccessFacade } from 'cyberxp-iam';

import { SubscriberRegistrationService } from '../../../../new-subscriber/application/services/subscriber-registration.service';
import type { RegistrationVerificationRequirement } from '../../../domain/models/registration-details.model';
import { RegistrationDetails } from './registration-details';

describe('Registration Details integration', () => {
  const guid = '00000000-0000-0000-0000-000000000050';
  const requirement = {
    requirementId: 1, code: 'IDENTITY', categoryCode: 'IDENTITY_CONTACT', label: 'Subscriber Identity', mandatory: true,
    result: 'PENDING' as const, evidenceReference: null, remarks: null,
    availableActions: ['VIEW_DETAILS', 'REVIEW'],
    reviewOutcomes: ['UNDER_REVIEW', 'VERIFIED', 'FAILED'],
    reviewerUserId: null, reviewedAt: null,
  };

  async function render(hasPermission = true, preview = false,
    requirements: RegistrationVerificationRequirement[] = [requirement]) {
    const record = {
      registrationGuid: guid, statusCode: 'PENDING', subscriberName: 'Test Subscriber',
      representativeFirstName: 'Test', representativeLastName: 'Representative', reason: 'Initial purpose',
      ownerEmail: 'owner@example.test',
      ownerIsRepresentative: true,
      planName: 'CyberXP Free', priceAmount: 0,
    };
    const params = convertToParamMap(preview ? { preview: '1' } : {});
    const service = {
      getDetails: vi.fn(() => of(record)),
      getVerification: vi.fn(() => of({
        requirements, summary: { total: requirements.length, verified: 0, pending: 1, failed: 0 },
      })),
      getEligibility: vi.fn(() => of({ eligible: false, blockingReasons: ['REQUIREMENTS_PENDING'] })),
      getHistory: vi.fn(() => of({
        counts: { activities: 1, modifications: 0, verifications: 0, communications: 0 },
        totalRecords: 1, items: [{
          guid, createdAt: '2026-12-01T02:00:00Z', category: 'REGISTRATION',
          activity: 'Registration created', actorReference: '1', result: 'PENDING',
        }],
      })),
      recordVerification: vi.fn(() => of({ statusCode: 'COMPLIED' })),
      overrideItem: vi.fn(() => of({ statusCode: 'PENDING' })),
      updatePurpose: vi.fn(() => of({ statusCode: 'PENDING' })),
      cancel: vi.fn(() => of({ status: 'CANCELLED' })),
    };
    TestBed.configureTestingModule({
      imports: [RegistrationDetails],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: {
          paramMap: of(convertToParamMap({ registrationGuid: guid })),
          queryParamMap: of(params), snapshot: { queryParamMap: params },
        } },
        { provide: SubscriberRegistrationService, useValue: service },
        { provide: PlatformAccessFacade, useValue: { hasPermission: () => hasPermission } },
      ],
    });
    const fixture = TestBed.createComponent(RegistrationDetails);
    await fixture.whenStable();
    return { fixture, page: fixture.componentInstance, service };
  }

  it('loads the route record, saves a verification and refreshes persisted data', async () => {
    const { fixture, page, service } = await render();
    expect(fixture.nativeElement.textContent).toContain('Test Subscriber');
    expect(service.getDetails).toHaveBeenCalledWith(guid);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Subscriber Identity');
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('0');
    expect(root.querySelector('.completion-percentage')?.textContent?.trim()).toBe('0%');
    expect(root.querySelector('.compliance-legend')?.textContent).toContain('0 Verified');
    expect(root.querySelector('.compliance-legend')?.textContent).toContain('0 Overridden');
    expect(root.querySelector('.compliance-legend')?.textContent).toContain('1 Outstanding');
    root.querySelector<HTMLButtonElement>('button[aria-label="View details for Subscriber Identity"]')?.click();
    await fixture.whenStable();
    expect(page.action()).toBe('view');
    const dialog = root.querySelector('[role="dialog"]');
    const actions = [...(dialog?.querySelectorAll('button') ?? [])];
    expect(actions.some(button => button.textContent?.trim() === 'Edit')).toBe(true);
    expect(actions.some(button => button.textContent?.trim() === 'Verify')).toBe(false);
    expect(page.itemStatusOptions()[0].value).toBe('PENDING');
    expect(actions.some(button => button.textContent?.trim() === 'Proceed' && button.disabled)).toBe(true);
    actions.find(button => button.textContent?.trim() === 'Edit')?.click();
    await fixture.whenStable();
    expect(page.editingEvidence()).toBe(true);
    page.setResult('VERIFIED');
    expect(page.result()).toBe('VERIFIED');
    expect(page.canSave()).toBe(false);
    page.evidence.set('case-18');
    expect(page.canSave()).toBe(false);
    page.reason.set('Evidence checked by reviewer');
    service.getVerification.mockReturnValue(of({
      requirements: [{ ...requirement, result: 'VERIFIED' }],
      summary: { total: 1, verified: 1, pending: 0, failed: 0 },
    }));
    page.saveAction();
    await fixture.whenStable();
    expect(service.recordVerification).toHaveBeenCalledWith(guid, {
      requirementId: 1, result: 'VERIFIED', evidenceReference: 'case-18', remarks: 'Evidence checked by reviewer',
    });
    expect(service.getDetails).toHaveBeenCalledTimes(2);
    expect(service.getVerification).toHaveBeenCalledTimes(2);
    expect(root.querySelector('.compliance-legend')?.textContent).toContain('0 Outstanding');
    expect(root.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('100');
  });

  it('keeps the profile across tabs and opens the purpose editor from its field', async () => {
    const { fixture, page } = await render();
    const root: HTMLElement = fixture.nativeElement;
    const tabs = root.querySelectorAll<HTMLButtonElement>('.tabs cxp-button button');
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-pressed')).toBe('true');
    expect(tabs[0].querySelector('.tab-icon svg')).toBeTruthy();
    expect(root.querySelectorAll('.registration-toolbar-actions cxp-button')).toHaveLength(1);
    expect(root.querySelector('.registration-actions cxp-button')?.textContent).toContain('Back');
    expect(root.querySelector('.representative-name')?.textContent).toContain('Test Representative');
    const edit = root.querySelector<HTMLButtonElement>('button[aria-label="Edit registration purpose"]');
    expect(edit?.closest('.field-grid')).toBeTruthy();
    edit?.click();
    await fixture.whenStable();
    expect(page.action()).toBe('purpose');
    expect(page.purpose()).toBe('Initial purpose');
    const dialog = root.querySelector('[role="dialog"]');
    expect(dialog?.querySelector('textarea')?.value).toBe('Initial purpose');
    expect(dialog?.textContent).toContain('Reason for change (required)');
    expect(page.canSave()).toBe(false);
    page.closeAction();
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    expect(tabs[1].getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.representative-name')?.textContent).toContain('Test Representative');
    expect(root.querySelector('.field-edit')).toBeNull();
  });

  it('filters and refreshes history without allowing mutations for a read-only administrator', async () => {
    const { fixture, page, service } = await render(false);
    expect(page.canUpdate()).toBe(false);
    expect(page.canVerify()).toBe(false);
    page.beginUpdate('cancel');
    page.saveAction();
    expect(service.cancel).not.toHaveBeenCalled();
    page.selectTab('HISTORY');
    page.setHistorySearch('created');
    page.setHistoryCategory('REGISTRATION');
    await vi.waitFor(() => expect(service.getHistory).toHaveBeenCalledWith(guid, 'created', 'REGISTRATION', 1, 10));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Registration created');
    expect(fixture.nativeElement.textContent).not.toContain('Activity Summary');
    const activity = page.history().data?.items[0];
    expect(activity).toBeDefined();
    if (activity) page.viewActivity(activity);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.activity-record').textContent).toContain('Category');
    page.refresh();
    await vi.waitFor(() => expect(service.getHistory).toHaveBeenCalledTimes(2));
  });

  it('continues to load real API data when a legacy preview parameter is supplied', async () => {
    const { fixture, page, service } = await render(true, true);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    expect(service.getDetails).toHaveBeenCalledWith(guid);
    expect(service.getVerification).toHaveBeenCalledWith(guid);
    expect(service.getEligibility).toHaveBeenCalledWith(guid);
  });
  it('requires an eligible requirement and a justification for an administrative override', async () => {
    const { page, service } = await render();
    page.viewRequirement({ ...requirement, availableActions: ['OVERRIDE'] });
    page.setResult('OVERRIDDEN');
    expect(page.result()).toBe('');
    page.viewRequirement({ ...requirement, evidenceReference: 'existing-proof', availableActions: ['OVERRIDE'] });
    page.setResult('OVERRIDDEN');
    expect(page.canSave()).toBe(false);
    page.reason.set('Supporting record reviewed by platform administrator.');
    page.saveAction();
    expect(service.recordVerification).toHaveBeenCalledWith(guid, {
      requirementId: 1, result: 'OVERRIDDEN', evidenceReference: null,
      remarks: 'Supporting record reviewed by platform administrator.',
    });
  });

  it('routes an authorized manual status override through the dedicated endpoint', async () => {
    const { page, service } = await render();
    page.viewRequirement({ ...requirement, overrideOutcomes: ['FAILED'] });
    page.setResult('FAILED');
    page.reason.set('Evidence does not match');
    expect(page.canSave()).toBe(false);
    page.editRequirement();
    page.evidence.set('review-case');
    page.saveAction();
    expect(service.overrideItem).toHaveBeenCalledWith(guid, 1, {
      targetStatus: 'FAILED', expectedStatus: 'PENDING', evidenceReference: 'review-case', reason: 'Evidence does not match',
    });
    expect(service.recordVerification).not.toHaveBeenCalled();
  });

  it('counts only applicable mandatory requirements and keeps results visible during refresh', async () => {
    const { fixture, page, service } = await render(true, false, [
      { ...requirement, result: 'VERIFIED' },
      { ...requirement, code: 'OVERRIDE', requirementId: 2, result: 'OVERRIDDEN' },
      { ...requirement, code: 'FAILED', requirementId: 3, result: 'FAILED' },
      { ...requirement, code: 'REVIEW', requirementId: 4, result: 'UNDER_REVIEW' },
      { ...requirement, code: 'EXCLUDED', requirementId: 5, result: 'NOT_APPLICABLE' },
      { ...requirement, code: 'OPTIONAL', requirementId: 6, mandatory: false },
      { ...requirement, code: 'OPTIONAL_FAILED', requirementId: 7, result: 'FAILED', classificationCode: 'OPTIONAL' },
    ]);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    expect(page.compliance()).toEqual({
      verified: 1, overridden: 1, outstanding: 2, total: 4, satisfied: 2, percent: 50,
    });
    service.getDetails.mockReturnValue(NEVER);
    service.getVerification.mockReturnValue(NEVER);
    page.refresh();
    await fixture.whenStable();
    expect(page.record().details?.subscriberName).toBe('Test Subscriber');
    expect(page.compliance()?.percent).toBe(50);
    const root: HTMLElement = fixture.nativeElement;
    const footerButtons = [...root.querySelectorAll<HTMLButtonElement>('.registration-actions button')];
    expect(footerButtons.map(button => button.textContent?.trim())).toEqual(['Back', 'Approve', 'Cancel']);
    expect(footerButtons[1].disabled).toBe(true);
  });

  it('shows 100% for satisfied mandatory checks while approval is unavailable', async () => {
    const { fixture, page } = await render(true, false, [
      { ...requirement, result: 'VERIFIED' },
      { ...requirement, code: 'OVERRIDE', requirementId: 2, result: 'OVERRIDDEN' },
    ]);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('100');
    expect(root.querySelector('.completion-percentage')?.textContent?.trim()).toBe('100%');
    expect(root.querySelector<HTMLButtonElement>('.approve-action button')?.disabled).toBe(true);
  });

  it('shows 0% with an explanation when there are no applicable mandatory checks', async () => {
    const { fixture, page } = await render(true, false, []);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.completion-percentage')?.textContent?.trim()).toBe('0%');
    expect(root.querySelector('app-compliance-progress [role="status"]')?.textContent)
      .toContain('No applicable mandatory requirements');
    expect(root.querySelector<HTMLButtonElement>('.approve-action button')?.disabled).toBe(true);
  });

  it('renders all four backend catalog categories and preserves inactive rows', async () => {
    const categories = ['IDENTITY_CONTACT', 'BUSINESS', 'SECURITY', 'COMMERCIAL'];
    const { fixture, page } = await render(true, false, categories.map((categoryCode, index) => ({
      ...requirement, requirementId: index + 1, code: categoryCode, categoryCode,
      mandatory: false, result: index === 0 ? 'NOT_APPLICABLE' : 'UNCONFIGURED',
    })));
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('.verification-fields').length).toBe(5);
    expect(root.querySelectorAll('.requirement-status').length).toBe(4);
    expect(root.textContent).toContain('Not Applicable');
    expect(root.textContent).toContain('Unconfigured');
    expect(page.compliance()?.total).toBe(0);
  });

  it('groups rows returned by older API builds without inventing missing rows', async () => {
    const { fixture, page } = await render(true, false, [
      { ...requirement, code: 'EMAIL_OWNERSHIP', label: 'Email Ownership', categoryCode: null },
      { ...requirement, requirementId: 2, code: 'PAYMENT_CONFIRMATION', label: 'Payment Confirmation', categoryCode: null, result: 'NOT_APPLICABLE' },
      { ...requirement, requirementId: 3, code: 'MOBILE_OWNERSHIP', label: 'Mobile Ownership', categoryCode: null },
      { ...requirement, requirementId: 4, code: 'DUPLICATE_SCREENING', label: 'Duplicate Screening', categoryCode: null },
      { ...requirement, requirementId: 5, code: 'BLOCKLIST_SCREENING', label: 'Blocklist Screening', categoryCode: null },
      { ...requirement, requirementId: 6, code: 'SUBSCRIBER_IDENTITY', label: 'Subscriber Identity', categoryCode: null },
      { ...requirement, requirementId: 7, code: 'SUBSCRIPTION_OWNER_IDENTITY', label: 'Subscription Owner Identity', categoryCode: null },
    ]);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    expect(page.checksForCategory('IDENTITY_CONTACT').map(item => item.label)).toEqual([
      'Email Ownership', 'Mobile Ownership', 'Subscriber Identity', 'Subscription Owner Identity',
    ]);
    const identity = fixture.nativeElement.querySelector('.verification-fields');
    expect(identity.textContent).toContain('owner@example.test');
    expect(identity.textContent).toContain('Test Subscriber');
    expect(identity.textContent).toContain('Test Representative');
    expect(identity.textContent).toContain('Not provided');
    const sections = fixture.nativeElement.querySelectorAll('.verification-fields');
    expect(sections[2].textContent.match(/System/g)).toHaveLength(2);
    expect(sections[3].textContent).toContain('Free');
    expect(sections[3].textContent).toContain('Not Applicable');
    expect(page.checksForCategory('COMMERCIAL').map(item => item.label)).toEqual(['Payment Confirmation']);
    expect(page.checksForCategory('BUSINESS')).toHaveLength(0);
  });

  it('uses server actions and outcomes, and keeps old-API rows read-only', async () => {
    const { fixture, page } = await render(true, false, [
      { ...requirement, reviewOutcomes: ['UNDER_REVIEW'], permittedStatuses: ['PENDING', 'UNDER_REVIEW', 'VERIFIED'] },
      { ...requirement, code: 'DUPLICATE_SCREENING', requirementId: 2, categoryCode: 'SECURITY', availableActions: null },
    ]);
    page.selectTab('VERIFICATION');
    await fixture.whenStable();
    const checks = page.checksForCategory('IDENTITY_CONTACT');
    const item = checks[0].item!;
    page.viewRequirement(item);
    expect(page.resultOptions().map(option => option.value)).toEqual(['UNDER_REVIEW']);
    expect(page.itemStatusOptions()).toContainEqual({ value: 'VERIFIED', label: 'Verified', disabled: true });
    page.setResult('VERIFIED');
    page.evidence.set('fixture');
    expect(page.canSave()).toBe(false);
    page.setResult('UNDER_REVIEW');
    page.reason.set('Review started');
    expect(page.canSave()).toBe(true);
    page.closeAction();
    const legacy = page.checksForCategory('SECURITY')[0].item!;
    page.viewRequirement(legacy);
    expect(page.resultOptions()).toEqual([]);
    expect(page.canSave()).toBe(false);
    await fixture.whenStable();
    const dropdown = fixture.nativeElement.querySelector('app-verification-item-modal cxp-input-select button') as HTMLButtonElement;
    expect(dropdown.disabled).toBe(false);
    dropdown.click();
    await fixture.whenStable();
    const options = [...(fixture.nativeElement as HTMLElement).querySelectorAll('app-verification-item-modal [role="option"]')];
    expect(options.map(option => option.textContent?.trim())).toContain('Pending');
    page.viewRequirement({ ...legacy, code: 'EMAIL_OWNERSHIP' });
    expect(page.itemStatusOptions()).toContainEqual({ value: 'VERIFIED', label: 'Verified', disabled: true });
    page.setResult('VERIFIED');
    expect(page.canSave()).toBe(false);
  });
});
