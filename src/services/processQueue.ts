import { sendMail, sendMailWithPostmarkTemplate } from "@/helpers/sendEmail";
import {
  queueProcessList,
  updateSyncLog,
  APILogsStatus,
} from "../helpers/queue";
import { updateScheduledEmailStatus } from "./scheduledEmailService";

const processQueueOperation = async (data: any, queueId: string) => {
  try {
    switch (data.process) {
      case queueProcessList.SEND_MAIL:
        try {
          const parsedData = data?.data ?? null;
          if (!parsedData) {
            throw new Error("No data found");
          }

          await sendMail(
            parsedData?.email,
            parsedData?.subject,
            parsedData?.context,
            parsedData?.cc,
            parsedData?.attachment,
            parsedData?.templateName
          );

          await updateSyncLog(
            queueId,
            APILogsStatus.SUCCESS,
            new Date().toISOString()
          );
          console.log("🚀 Email send successfully.");
        } catch (e) {
          await updateSyncLog(
            queueId,
            APILogsStatus.FAILED,
            new Date().toISOString(),
            JSON.stringify(e.stack)
          );
          console.log(
            `Something went wrong on queue ${queueProcessList.SEND_MAIL} : `,
            e
          );
          throw e;
        }
        break;
      case queueProcessList.SEND_MAIL_WITH_POSTMARK_TEMPLATE:
        try {
          const parsedData = data?.data ?? null;
          if (!parsedData) {
            throw new Error("No data found");
          }

          const scheduledEmailId = parsedData?.scheduledEmailId; // Get from root data, not templateModel

          await sendMailWithPostmarkTemplate(
            parsedData?.email,
            parsedData?.templateAlias,
            parsedData?.templateModel,
            parsedData?.cc
          );

          await updateSyncLog(
            queueId,
            APILogsStatus.SUCCESS,
            new Date().toISOString()
          );
          console.log("🚀 Email sent successfully with Postmark template.");

          // Update scheduled email status to sent
          if (scheduledEmailId) {
            await updateScheduledEmailStatus(scheduledEmailId, true);
          }
        } catch (e: any) {
          const parsedData = data?.data ?? null;
          const scheduledEmailId = parsedData?.scheduledEmailId; // Get from root data, not templateModel
          
          // Extract detailed Postmark error message
          let errorMessage = "Unknown error";
          if (e.message) {
            errorMessage = e.message;
          }
          if (e.body) {
            errorMessage = e.body.Message || JSON.stringify(e.body);
          }
          if (e.statusCode) {
            errorMessage = `Postmark Error ${e.statusCode}: ${errorMessage}`;
          }

          await updateSyncLog(
            queueId,
            APILogsStatus.FAILED,
            new Date().toISOString(),
            JSON.stringify(e.stack)
          );
          console.log(
            `Something went wrong on queue ${queueProcessList.SEND_MAIL_WITH_POSTMARK_TEMPLATE} : `,
            errorMessage,
            e
          );

          // Update scheduled email status to failed with detailed error message
          if (scheduledEmailId) {
            await updateScheduledEmailStatus(scheduledEmailId, false, errorMessage);
          }

          throw e;
        }
        break;
      default:
        console.log("Unknown process type:", data.process);
        break;
    }
  } catch (err) {
    console.log("Errors in processQueueOperation:", err);
    throw err;
  }
};

export { processQueueOperation };
