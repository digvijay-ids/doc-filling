/**
 * Attorney record returned by the attorney search API and persisted locally.
 */
export interface Attorney {
  /** Registration number */
  regNumber: string;
  /** Full name */
  name: string;
  email?: string;
  phone?: string;
  /** Single pre-formatted address string */
  address?: string;
}
