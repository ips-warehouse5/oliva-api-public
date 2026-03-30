// Registration email types
export const REGISTRATION_EMAIL_TYPES = {
  FIFTEEN_MIN: "15min",
  ONE_DAY: "1day",
  THREE_DAY: "3day",
  SEVEN_DAY: "7day",
} as const;

// Email time windows (in minutes)
// export const EMAIL_TIME_WINDOWS = {
//   "15min": { targetMinutes: 15, windowMinutes: 5 },
//   "1day": { targetMinutes: 24 * 60, windowMinutes: 30 },
//   "3day": { targetMinutes: 3 * 24 * 60, windowMinutes: 30 },
//   "7day": { targetMinutes: 7 * 24 * 60, windowMinutes: 30 },
// };

export const EMAIL_TIME_WINDOWS = {
"15min": { targetMinutes: 15, windowMinutes: 10 },     // 15 minutes (±10 min = 5-25 min range)
"1day": { targetMinutes: 24 * 60, windowMinutes: 120 },   // 1 day (±2 hours = 22-26 hours range)
"3day": { targetMinutes: 3 * 24 * 60, windowMinutes: 240 },   // 3 days (±4 hours)
"7day": { targetMinutes: 7 * 24 * 60, windowMinutes: 360 },   // 7 days (±6 hours)
}


// Postmark template names
export const POSTMARK_TEMPLATE_NAMES = {
  OTP_VERIFICATION: "otp-verification",
  CONTACT_US: "contact-us",
  REGISTRATION_15MIN: "registration-incomplete-15min",
  REGISTRATION_1DAY: "registration-incomplete-1day",
  REGISTRATION_3DAY: "registration-incomplete-3day",
  REGISTRATION_7DAY: "registration-incomplete-7day",
  DOWNLOAD_GUIDE: "download-guide",
};