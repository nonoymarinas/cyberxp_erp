// ========================================
// Create User Precondition Error Code
// ========================================

export type CreateUserPreconditionErrorCode =

  | 'INVALID_REQUEST'

  | 'INVALID_TENANT_CONTEXT'

  | 'INVALID_USERNAME'

  | 'INVALID_DISPLAY_NAME'

  | 'INVALID_EMAIL'

  | 'UNAUTHORIZED'

  | 'ADMINISTRATIVE_ACCESS_UNAVAILABLE'

  | 'ACCESS_DENIED';


// ========================================
// Create User Precondition Error
// ========================================

export class CreateUserPreconditionError
  extends Error {

  // ======================================
  // Constructor
  // ======================================

  constructor(

    public readonly errorCode:
      CreateUserPreconditionErrorCode,

    message: string,

  ) {

    super(message);

    this.name =
      'CreateUserPreconditionError';

  }

}