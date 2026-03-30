import {
  createQueueLogHistory,
  updateQueueLogHistory,
} from "@/repositories/queueLogHistory";
import envs from "@/utils/envConfig";

export const APILogsStatus = {
  INPROCESS: "INPROCESS",
  FAILED: "FAILED",
  SUCCESS: "SUCCESS",
};

export const queueListEnum = {
  mailQueueList: `demo_${envs.QUEUE_PREFIX}_queue:mailQueueList`,
};

export const queueProcessList = {
  //mailQueueList
  SEND_MAIL: "SEND_MAIL",
  SEND_MAIL_WITH_POSTMARK_TEMPLATE: "SEND_MAIL_WITH_POSTMARK_TEMPLATE",
};

export const addSyncLog = async (processName, data, queueId) => {
  try {
    const createdProcess = await createQueueLogHistory({
      process_name: processName,
      data: JSON.stringify(data),
      status: APILogsStatus.INPROCESS,
      started_at: new Date(),
      queue_id: queueId,
    });
    return createdProcess;
  } catch (error) {
    console.error("Error in creation of QueueLogHistory:", error);
    throw new Error(error);
  }
};

export const updateSyncLog = async (
  queueId: string,
  status: string,
  ended_at: string,
  error?: string | null
) => {
  try {
    await updateQueueLogHistory(
      {
        ...(status ? { status: status } : {}),
        ...(ended_at ? { ended_at: ended_at } : {}),
        ...(error ? { error: error } : {}),
      },
      { where: { queue_id: queueId } }
    );
  } catch (error) {
    console.error("Error in update QueueLogHistory:", error);
    throw new Error(error);
  }
};

module.exports = {
  queueListEnum,
  APILogsStatus,
  queueProcessList,
  addSyncLog,
  updateSyncLog,
};
