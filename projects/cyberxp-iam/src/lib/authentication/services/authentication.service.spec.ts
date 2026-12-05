import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { IAM_CONFIG } from '../../configuration/iam-config.token';
import { platformApiOrigin } from '../../configuration/platform-api-origin';
import { ClientInstanceService } from '../../session/services/client-instance.service';
import { authenticationInterceptor } from '../interceptors/authentication.interceptor';
import { AuthenticationService } from './authentication.service';

describe('Browser authentication transport', () => {
  it('keeps credentials and CSRF on the Gateway and propagates a Gateway failure', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authenticationInterceptor])),
        provideHttpClientTesting(),
        { provide: IAM_CONFIG, useValue: {
          apiBaseUrl: platformApiOrigin,
          csrfHeaderName: 'X-CyberXP-CSRF',
          csrfHeaderValue: '1',
        } },
        { provide: ClientInstanceService, useValue: {
          getClientInstanceId: () => 'de748ebe-e894-4519-936e-1a957ad7f25a',
        } },
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const login = firstValueFrom(TestBed.inject(AuthenticationService).login(' ordinary-user ', 'fixture'));
    const result = expect(login).rejects.toMatchObject({ status: 503 });
    const request = http.expectOne(platformApiOrigin + '/api/v1/iam/browser/login');

    expect(request.request.method).toBe('POST');
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.headers.get('X-CyberXP-CSRF')).toBe('1');
    expect(request.request.body.email).toBe('ordinary-user');

    request.flush(null, { status: 503, statusText: 'Gateway unavailable' });
    await result;
    http.verify();
  });
});
