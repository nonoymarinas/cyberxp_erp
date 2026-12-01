// ========================================
// IAM User Endpoints
// ========================================

export const IAM_USER_ENDPOINTS = {

  // ======================================
  // Get Users
  // ======================================

  getUsers: '/api/v1/iam/users',


  // ======================================
  // Create User
  // ======================================

  createUser: '/api/v1/iam/users',


  // ======================================
  // Get User Details
  // ======================================

  getUserDetails: (userGuid: string): string =>
    `/api/v1/iam/users/${encodeURIComponent(userGuid)}`,

} as const;