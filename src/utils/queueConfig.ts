// queueConfig.ts
import { queueListEnum } from "@/helpers/queue";
import {
  findAllQueueLogHistory,
  updateQueueLogHistory,
} from "@/repositories/queueLogHistory";
import { processQueueOperation } from "@/services/processQueue";

const rabbitMQ = require("./rabbitMqConfig"); // Singleton instance

const { Op } = require("sequelize");
const { addSyncLog } = require("./../helpers/queue");

const APILogsStatus = {
  INPROCESS: "INPROCESS",
  FAILED: "FAILED",
  SUCCESS: "SUCCESS",
};

class Queue {
  constructor() {
    // Set up reconnection listener once
    rabbitMQ.on("reconnected", () => {
      console.log("RabbitMQ reconnected, restarting consumers...");
      this.processQueue();
    });

    this.init()
      .then(() => {
        this.processQueue();
      })
      .catch((err) => {
        console.error("Queue initialization failed:", err);
      });
  }

  async init() {
    while (!rabbitMQ.isConnected) {
      console.log("Waiting for RabbitMQ to connect...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  async removeJob() {
    try {
      const findInProgressQueue = await findAllQueueLogHistory({
        where: { status: APILogsStatus.INPROCESS },
      });

      await updateQueueLogHistory(
        {
          status: APILogsStatus.FAILED,
          error: JSON.stringify({ message: "Queue removed" }),
        },
        {
          where: { id: { [Op.in]: findInProgressQueue.map((e) => e.id) } },
        }
      );

      findInProgressQueue.forEach(async (queueProcess) => {
        const currentQueueType = queueProcess.queue_name;
        const params = JSON.parse(queueProcess.data);

        await this.addQueue(currentQueueType, {
          process: queueProcess.process_name,
          data: params,
        });
      });
    } catch (error) {
      console.error("Error in removeJob:", error);
    }
  }

  async addQueue(queueName: string, params) {
    try {
      const result = await rabbitMQ.sendToQueue(queueName, params);

      await addSyncLog(params.process, params.data, result); // Queue ID handling differs in RabbitMQ
    } catch (error) {
      console.error(`Failed to add to queue ${queueName}:`, error);
    }
  }

  processQueue() {
    for (const queueName of Object.values(queueListEnum)) {
      rabbitMQ.consume(
        queueName,
        async (data, msg, channel) => {
          try {
            await processQueueOperation(data, msg.properties.messageId);
            console.log(`Queue ${data.process} succeeded`);
          } catch (error) {
            console.log(`Queue ${data.process} failed:`, error);
            // The retry logic is handled within the consume method in rabbitMqConfig.ts
          }
        },
        100
      );
    }
  }
}

const queue = new Queue();

module.exports = { queue, rabbitMQ };
