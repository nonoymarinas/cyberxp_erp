import { Routes } from '@angular/router';
import { SubscriptionRegistrationDraft } from './subscription-registration-draft';

export const routes: Routes = [
  { path: 'subscribe/terms-and-conditions', title: 'Terms and Conditions | CyberXP', loadComponent: () => import('./subscription-terms').then(module => module.SubscriptionTerms) },
  { path: 'subscribe/data-privacy', title: 'Data Privacy | CyberXP', data: { privacy: true }, loadComponent: () => import('./subscription-terms').then(module => module.SubscriptionTerms) },
  { path: 'subscribe/verify-email', loadComponent: () => import('./verify-public-subscription').then(module => module.VerifyPublicSubscription) },
  { path: 'subscribe', providers: [SubscriptionRegistrationDraft], children: [
    { path: 'register', title: 'Subscriber Registration | CyberXP', loadComponent: () => import('./new-subscriber').then(module => module.NewSubscriber) },
    { path: '', pathMatch: 'full', title: 'Select Your Subscription | CyberXP', loadComponent: () => import('./subscription-offerings').then(module => module.SubscriptionOfferings) },
  ] },
];
