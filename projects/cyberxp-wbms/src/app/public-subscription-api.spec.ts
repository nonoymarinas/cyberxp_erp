import { TestBed } from '@angular/core/testing';
import { IAM_CONFIG, platformApiOrigin } from 'cyberxp-iam';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PublicSubscriptionApi } from './public-subscription-api';

describe('WBMS public subscription transport', () => {
  afterEach(() => vi.unstubAllGlobals());

  function createApi() {
    TestBed.configureTestingModule({
      providers: [{ provide: IAM_CONFIG, useValue: { apiBaseUrl: platformApiOrigin } }],
    });
    return TestBed.inject(PublicSubscriptionApi);
  }

  it('uses the Gateway for the gated catalog without sending session cookies', async () => {
    const options = { submissionEnabled: false, botSiteKey: null,
      catalog: { plans: [], suffixes: [], genders: [], termsVersion: null } };
    const fetch = vi.fn().mockResolvedValue(Response.json({ success: true, data: options }));
    vi.stubGlobal('fetch', fetch);

    expect(await createApi().getOptions()).toEqual(options);
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      platformApiOrigin + '/api/v1/public/wbms/subscription-options',
      { credentials: 'omit', cache: 'no-store' },
    );
  });

  it('surfaces Gateway failure without retrying through another origin', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('Gateway unavailable'));
    vi.stubGlobal('fetch', fetch);

    await expect(createApi().getTypes()).rejects.toThrow('Gateway unavailable');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toBe(platformApiOrigin + '/api/v1/public/wbms/subscriber-types');
  });
});
