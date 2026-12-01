export interface PlatformAccessContext {

  readonly userId: number;

  readonly authorizationScope: 'PLATFORM';

  readonly roles: readonly string[];

  readonly permissions: readonly string[];

}