import { Injectable } from '@angular/core';

function emptyDraft() {
  return {
    subscriberName: '', subscriberEmail: '', subscriberMobileNumber: '',
    representativeFirstName: '', representativeMiddleName: '', representativeLastName: '',
    representativeSuffixId: null as number | null, representativeGenderId: null as number | null,
    representativeDesignation: '', representativeEmail: '', representativeMobileNumber: '',
    representativeUsesSubscriberContact: false,
    ownerIsRepresentative: true, ownerFirstName: '', ownerMiddleName: '', ownerLastName: '',
    ownerSuffixId: null as number | null, legalRegistrationNumber: '', taxIdentificationNumber: '',
    reason: '', confirmed: false,
  };
}

@Injectable()
export class SubscriptionRegistrationDraft {
  values = emptyDraft();
  subscriberTypeId: number | null = null;
  private priceId: number | null = null;

  selectPrice(priceId: number): void {
    if (this.priceId !== priceId) this.values.confirmed = false;
    this.priceId = priceId;
  }

  clear(): void {
    this.values = emptyDraft();
    this.subscriberTypeId = null;
    this.priceId = null;
  }
}
