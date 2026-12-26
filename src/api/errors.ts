import { ApiError } from "./client";

const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Incorrect email or password.",
  ACCOUNT_LOCKED: "This account is locked. Ask a super admin to unlock it.",
  ACCOUNT_PENDING: "This account hasn’t been activated yet.",
  NO_ADMIN_ACCESS: "This account doesn’t have access to the admin console.",
  INVALID_CODE: "That code is incorrect. Try again.",
  INVALID_MFA_TOKEN: "Your sign-in timed out. Please start again.",
  UNAUTHORIZED: "Your session ended. Please sign in again.",
  SESSION_ENDED: "Your session ended. Please sign in again.",
  SESSION_TIMEOUT: "You were signed out after a period of inactivity.",
  FORBIDDEN: "You don’t have permission to do that.",
  TWO_FACTOR_REQUIRED:
    "Turn on two-factor authentication in Settings, Security to continue.",
  WEAK_PASSWORD: "That password doesn’t meet the password policy.",
  INVALID_CURRENT_PASSWORD: "The password you entered is incorrect.",
  SAME_PASSWORD: "The new password must be different from the current one.",
  EMAIL_TAKEN: "A user with this email already exists.",
  USER_NOT_FOUND: "That user no longer exists.",
  ROLE_NOT_FOUND: "That role no longer exists.",
  ROLE_NAME_TAKEN: "A role with this name already exists.",
  ROLE_IN_USE: "Reassign the users with this role first.",
  SUPER_ADMIN_LOCKED: "Super admin always has every permission.",
  SELF_LOCKOUT:
    "You can’t remove this from your own role, or you’d lock yourself out.",
  TWO_FACTOR_ALREADY_ENABLED: "Two-factor authentication is already on.",
  TWO_FACTOR_NOT_STARTED: "Start the setup again to get a new key.",
  TWO_FACTOR_NOT_ENABLED: "Two-factor authentication isn’t on.",
  NOT_PENDING: "Only pending invitations can be resent.",
  SESSION_NOT_FOUND: "That session no longer exists.",
  VALIDATION_ERROR: "Please check what you entered and try again.",
  TOO_MANY_REQUESTS:
    "Too many attempts. Please wait a few minutes and try again.",
  CONTENT_NOT_FOUND: "That item no longer exists.",
  ALREADY_REDACTED: "This item is already hidden.",
  NOT_REDACTED: "This item isn’t hidden.",
  CHANGED_BY_OWNER:
    "The owner has edited this item since it was hidden, so the original can’t be restored.",
  REPORT_NOT_FOUND: "That report no longer exists.",
  ALREADY_REPORTED: "This item is already flagged and waiting for review.",
  ALREADY_CLOSED: "This report has already been handled.",
  ALREADY_ASSIGNED: "Someone else is already reviewing this report.",
};

export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return MESSAGES.TOO_MANY_REQUESTS;
    return MESSAGES[err.code] ?? fallback;
  }
  if (err instanceof TypeError)
    return "Can’t reach the server. Check your connection and try again.";
  return fallback;
}
