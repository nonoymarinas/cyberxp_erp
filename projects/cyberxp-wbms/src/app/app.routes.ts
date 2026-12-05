import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'subscribe/terms-and-conditions', title: 'Terms and Conditions | CyberXP', loadComponent: () => import('./subscription-terms').then(module => module.SubscriptionTerms) },
  { path: 'subscribe/data-privacy', title: 'Data Privacy | CyberXP', data: { privacy: true }, loadComponent: () => import('./subscription-terms').then(module => module.SubscriptionTerms) },
  { path: 'subscribe/verify-email', loadComponent: () => import('./verify-public-subscription').then(module => module.VerifyPublicSubscription) },
  { path: 'subscribe', loadComponent: () => import('./new-subscriber').then(module => module.NewSubscriber) },
];
