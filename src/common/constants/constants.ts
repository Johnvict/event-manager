import { Time } from '../enums/constants.enum';

export const ENV_TYPE = {
  DEV: 'DEVELOPMENT',
  PROD: 'PRODUCTION',
};

export const VALIDATION_PATTERN = {
  PHONE: /^\+\d{1,3}-\d{7,15}$/,
};

export enum VALIDATION_MESSAGE {
  EMAIL = 'Email should be a valid email',
  PHONE = 'Phone number should be in the format +123-1234567890',
}

/** Grace time before a deleted item is permanently deleted */
export const DELETION_DEADLINE = Time.ONE_WEEK;

export const ALLOWED_ENDPOINTS = [
  '/graphql',
  '/metrics',
  '/health',
  '/events/google-callback',
  '/favicon.ico',
];

export const REDIRECT_ENDPOINTS = ['https://www.google.com'];

export const GENERIC_SEARCH_FIELDS = [
  'firstName',
  'lastName',
  'title',
  'email',
  'phone',
  'code',
  'status',
];

export const DAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];
