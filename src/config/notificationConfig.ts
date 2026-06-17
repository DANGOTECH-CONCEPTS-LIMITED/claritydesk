/**
 * Push Notification Configuration
 */
export const NOTIFICATION_API_URL = 'https://api.dangotechconcepts.com/ClarityDeskApi';

export const NOTIFICATION_ENDPOINTS = {
  subscribe: `${NOTIFICATION_API_URL}/api/notifications/subscribe`,
  publish: `${NOTIFICATION_API_URL}/api/notifications/publish`,
  health: `${NOTIFICATION_API_URL}/api/notifications/health`,
} as const;
