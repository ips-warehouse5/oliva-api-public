import Joi from "joi";

export const UpdateNotificationPreferencesSchema = Joi.object({
  email_notifications: Joi.boolean().optional(),
  marketing_campaigns: Joi.boolean().optional(),
  newsletter: Joi.boolean().optional(),
  sms_notifications: Joi.boolean().optional(),
});