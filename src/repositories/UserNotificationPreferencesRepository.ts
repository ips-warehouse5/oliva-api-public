import { db } from "../models";

const { UserNotificationPreferences } = db;

const findOneUserNotificationPreferences = (args: any) => {
  return UserNotificationPreferences.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllUserNotificationPreferences = (args: any) => {
  return UserNotificationPreferences.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createUserNotificationPreferences = (args: any, otherArgs?: any) => {
  return UserNotificationPreferences.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateUserNotificationPreferences = (data: any, args: any) => {
  return UserNotificationPreferences.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteUserNotificationPreferences = (args: any) => {
  return UserNotificationPreferences.destroy({
    ...(args ? { ...args } : {}),
  });
};

const findByUserId = (userId: string, args?: any) => {
  return UserNotificationPreferences.findOne({
    where: {
      user_id: userId,
    },
    ...(args ? { ...args } : {}),
  });
};

const upsertUserNotificationPreferences = async (userId: string, data: any, transaction?: any) => {
  const existing = await findByUserId(userId, { transaction });
  
  if (existing) {
    await updateUserNotificationPreferences(
      data,
      {
        where: { user_id: userId },
        transaction,
      }
    );
    return findByUserId(userId, { transaction });
  } else {
    return createUserNotificationPreferences(
      { user_id: userId, ...data },
      { transaction }
    );
  }
};

const getOrCreateUserNotificationPreferences = async (userId: string, transaction?: any) => {
  let preferences = await findByUserId(userId, { transaction });
  
  if (!preferences) {
    preferences = await createUserNotificationPreferences(
      {
        user_id: userId,
        email_notifications: true,
        marketing_campaigns: true,
        newsletter: true,
        sms_notifications: false,
      },
      { transaction }
    );
  }
  
  return preferences;
};

export {
  findOneUserNotificationPreferences,
  findAllUserNotificationPreferences,
  createUserNotificationPreferences,
  updateUserNotificationPreferences,
  deleteUserNotificationPreferences,
  findByUserId,
  upsertUserNotificationPreferences,
  getOrCreateUserNotificationPreferences,
};
