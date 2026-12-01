// ========================================
// Available Application
// ========================================

export interface AvailableApplication {

  readonly applicationId: number;

  readonly applicationGuid: string;

  readonly applicationCode: string;

  readonly applicationName: string;

  readonly description: string | null;

  readonly applicationUrl: string | null;

  readonly iconUrl: string | null;

  readonly sortOrder: number;

}
