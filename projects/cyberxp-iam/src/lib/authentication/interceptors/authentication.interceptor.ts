import {
  inject,
} from '@angular/core';

import {
  DOCUMENT,
} from '@angular/common';

import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';

import {
  catchError,
  throwError,
} from 'rxjs';

// ========================================
// Configuration
// ========================================

import {
  IAM_CONFIG,
} from '../../configuration/iam-config.token';

// ========================================
// Authentication State
// ========================================

import {
  AuthenticationState,
} from '../state/authentication.state';

// ========================================
// Authentication Interceptor
// ========================================

export const authenticationInterceptor: HttpInterceptorFn =
  (request, next) => {

    // ====================================
    // Dependencies
    // ====================================

    const config =
      inject(IAM_CONFIG);

    const document =
      inject(DOCUMENT);

    const authenticationState =
      inject(AuthenticationState);

    // ====================================
    // Validate API Destination
    // ====================================

    const apiBaseUrl = new URL(
      config.apiBaseUrl,
      document.baseURI
    );

    const requestUrl = new URL(
      request.url,
      document.baseURI
    );

    const apiBasePath =
      apiBaseUrl.pathname.replace(/\/+$/, '');

    const isCyberXpApiRequest =
      requestUrl.origin === apiBaseUrl.origin &&
      (
        requestUrl.pathname === apiBasePath ||
        requestUrl.pathname.startsWith(
          `${apiBasePath}/`
        )
      );

    // ====================================
    // Ignore External Requests
    // ====================================

    if (!isCyberXpApiRequest) {

      return next(request);
    }

    // ====================================
    // Capture Current Session Identity
    // ====================================

    const requestSessionGuid =
      authenticationState.sessionGuid();

    // ====================================
    // Determine HTTP Request Method
    // ====================================

    const method =
      request.method.toUpperCase();

    const isSafeMethod =
      method === 'GET' ||
      method === 'HEAD' ||
      method === 'OPTIONS';

    // ====================================
    // Resolve API Relative Path
    // ====================================

    const relativePath =
      requestUrl.pathname
        .slice(apiBasePath.length)
        .replace(/\/+$/, '')
        .toLowerCase();

    // ====================================
    // Authentication Endpoints
    // ====================================

    const browserAuthenticationPath =
      '/api/v1/iam/browser';

    const isBrowserAuthenticationRequest =
      relativePath === browserAuthenticationPath ||
      relativePath.startsWith(
        `${browserAuthenticationPath}/`
      );

    // ====================================
    // Prepare Browser Authentication
    // ====================================

    if (isSafeMethod && relativePath.startsWith('/api/v1/public/legal/')) {
      return next(request);
    }

    let headers = request.headers;

    // ====================================
    // Attach CSRF Protection Header
    // ====================================

    if (!isSafeMethod) {

      headers = headers.set(
        config.csrfHeaderName,
        config.csrfHeaderValue
      );
    }

    // ====================================
    // Clone Authenticated Request
    // ====================================

    const authenticatedRequest =
      request.clone({

        headers,

        withCredentials: true,
      });

    // ====================================
    // Forward Request
    // ====================================

    return next(authenticatedRequest)
      .pipe(

        catchError((error: unknown) => {

          // ==============================
          // Handle Unauthorized Response
          // ==============================

          if (
            error instanceof HttpErrorResponse &&
            error.status === 401
          ) {

            // ============================
            // Authentication Endpoints
            // ============================

            // AuthenticationService and
            // SessionService are responsible
            // for their own endpoint failures.

            if (!isBrowserAuthenticationRequest) {

              // ==========================
              // Validate Session Identity
              // ==========================

              const currentSessionGuid =
                authenticationState
                  .sessionGuid();

              const isCurrentSession =
                requestSessionGuid !== null &&
                currentSessionGuid ===
                  requestSessionGuid;

              // ==========================
              // Invalidate Authentication
              // ==========================

              if (
                isCurrentSession &&
                authenticationState
                  .isAuthenticated()
              ) {

                authenticationState.clear();
              }
            }
          }

          // ==============================
          // Preserve Original HTTP Error
          // ==============================

          return throwError(() => error);
        })
      );
  };