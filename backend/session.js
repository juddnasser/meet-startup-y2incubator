/**
 * session.js
 * Lightweight module-level flag for the admin/demo bypass.
 *
 * Because this is a plain JS module, the flag persists for the lifetime of the
 * JS bundle (i.e. until the app is fully restarted). It is reset to false by
 * calling clearBypass(), which the sign-out handler calls.
 *
 * This intentionally does NOT touch Appwrite — it is purely a local dev/admin
 * convenience. Remove or gate behind __DEV__ when shipping to production.
 */

let _active = false;

/** The preset demo user shown when the bypass is active. */
export const DEMO_USER = {
  id: 'admin-demo',
  email: 'admin@hidush.demo',
  name: 'Demo User',
  age: '',
  description: 'Admin demo account — no Appwrite session required.',
  role: 'admin',
  pfp: '0',
};

/** Activate the admin bypass (called on "Enter as Demo" press). */
export function setBypass() {
  _active = true;
}

/** Deactivate the bypass (called on sign-out). */
export function clearBypass() {
  _active = false;
}

/** Returns true when the bypass is active. */
export function isBypassActive() {
  return _active;
}
