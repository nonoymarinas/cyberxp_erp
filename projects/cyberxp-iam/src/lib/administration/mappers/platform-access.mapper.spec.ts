import { describe, expect, it } from 'vitest';
import { IAM_ADMIN_PERMISSIONS } from '../constants/administrative-permissions';
import { PlatformAccessMapper } from './platform-access.mapper';

describe('PlatformAccessMapper', () => {
  const context = {
    userId: 1,
    authorizationScope: 'PLATFORM' as const,
    roles: ['platform.super-admin'],
  };
  const { read, overrideVerification, overrideApprove } = IAM_ADMIN_PERMISSIONS.platform.subscribers;

  it('accepts ordinary permissions and both registered override permissions', () => {
    const access = PlatformAccessMapper.toDomain({
      ...context, permissions: [read, overrideVerification, overrideApprove],
    });
    expect(access.permissions).toEqual([overrideApprove, overrideVerification, read]);
  });

  it('rejects an unrecognized additional permission segment', () => {
    expect(() => PlatformAccessMapper.toDomain({
      ...context, permissions: [read, 'admin.platform.subscribers.override.other'],
    })).toThrow('Invalid platform permission code.');
  });
});
