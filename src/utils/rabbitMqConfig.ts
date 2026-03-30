// rabbitMqConfig.ts

import { generateUniqueUUID } from "@/helpers/common";
import envs from "./envConfig";
const amqp = require("amqplib");
const EventEmitter = require("events");
const { queueListEnum } = require("./../helpers/queue"); // Adjust path as necessary

class RabbitMQ extends EventEmitter {
  dlx = `demo_${envs.QUEUE_PREFIX}_exchange`;
  dlq = `demo_${envs.QUEUE_PREFIX}_queue`;

  constructor() {
    super();
    this.connection = null;
    this.channels = {};
    this.isConnected = false;
    this.consumers = new Set();
    this.init();
  }

  async init() {
    try {
      this.connection = await amqp.connect(
        envs.RABBIT_MQ_URL || "amqp://localhost",
        {
          heartbeat: 60,
          connectionTimeout: 10000, // Increase to 10 seconds
        }
      );
      this.isConnected = true;
      console.info("\x1b[34m", "RabbitMQ Connected", "\x1b[0m");

      this.connection.on("error", (err: Error) => {
        console.error("RabbitMQ connection error:", err);
        this.isConnected = false;
        this.reconnect();
      });

      this.connection.on("close", () => {
        console.error("RabbitMQ connection closed");
        this.isConnected = false;
        this.reconnect();
      });

      // Initialize Exchanges and Queues
      await this.setupExchangesAndQueues();

      // Emit reconnected event after successful initialization
      this.emit("reconnected");
    } catch (error) {
      console.error("Failed to connect to RabbitMQ:", error);
      this.reconnect();
    }
  }

  async setupExchangesAndQueues() {
    const channel = await this.connection.createChannel();

    // Declare Dead-Letter Exchange
    await channel.assertExchange(this.dlx, "direct", { durable: true });

    // Declare Dead-Letter Queue
    await channel.assertQueue(this.dlq, {
      durable: true,
    });
    await channel.bindQueue(this.dlq, this.dlx, this.dlq);

    // Declare Main Queues with DLX settings
    for (const queueName of Object.values(queueListEnum)) {
      await channel.assertQueue(queueName, {
        durable: true,
        deadLetterExchange: this.dlx,
        deadLetterRoutingKey: this.dlq, // Messages exceeding retries go to DLQ
      });
      console.log(`Queue ${queueName} is set up with DLX`);
    }

    await channel.close();
  }

  async getChannel(queueName: string) {
    if (this.channels[queueName]) {
      try {
        // Check if channel is still open by trying to check its state
        if (!this.channels[queueName].connection.destroyed) {
          return this.channels[queueName];
        }
      } catch {
        // If checking fails, remove the stale channel
        delete this.channels[queueName];
      }
    }

    if (!this.isConnected) {
      throw new Error("RabbitMQ is not connected");
    }

    const channel = await this.connection.createChannel();

    channel.on("error", (err: Error) => {
      console.error(`Channel error for ${queueName}:`, err);
      delete this.channels[queueName];
    });

    channel.on("close", () => {
      console.log(`Channel closed for ${queueName}`);
      delete this.channels[queueName];
    });

    await channel.assertQueue(queueName, {
      durable: true,
      deadLetterExchange: this.dlx,
      deadLetterRoutingKey: this.dlq,
    });

    this.channels[queueName] = channel;
    return channel;
  }

  async sendToQueue(queueName: string, message: any, options = {}) {
    try {
      const channel = await this.getChannel(queueName);
      const messageId = generateUniqueUUID();
      await channel.sendToQueue(
        queueName,
        Buffer.from(JSON.stringify(message)),
        {
          persistent: true,
          messageId: messageId,
          ...options,
        }
      );
      // console.log(`Message sent to ${queueName}:`, message);
      return messageId;
    } catch (error) {
      console.error(`Failed to send message to queue ${queueName}:`, error);
      // Optionally implement retry logic or dead-lettering here
    }
  }

  async consume(queueName: string, onMessage: any, prefetchCount = 1) {
    // Prevent duplicate consumers
    const consumerKey = `${queueName}_${prefetchCount}`;
    if (this.consumers.has(consumerKey)) {
      console.log(`Consumer for ${queueName} already exists, skipping...`);
      return;
    }

    try {
      const channel = await this.getChannel(queueName);
      await channel.prefetch(prefetchCount);

      const messageHandler = async (msg: any) => {
        if (msg !== null) {
          try {
            const content = JSON.parse(msg.content.toString());
            await onMessage(content, msg, channel);
            console.log(`Message processed successfully.`);
            channel.ack(msg);
          } catch (error) {
            console.error(`Error processing message from ${queueName}:`, error);
            console.error(`Message properties:`, msg.properties);
            console.error(`Message content:`, msg.content.toString());

            // Implement retry logic
            const headers = msg.properties.headers || {};
            const retryCount = headers["x-retry-count"] || 0;

            if (retryCount < 3) {
              const newRetryCount = retryCount + 1;
              console.log(`Retrying message. Attempt ${newRetryCount}`);

              // Re-publish the message with incremented retry count
              await this.sendToQueue(
                queueName,
                JSON.parse(msg.content.toString()),
                {
                  headers: { "x-retry-count": newRetryCount },
                }
              );
            } else {
              console.log(
                `Message reached max retry attempts. Sending to DLQ.`
              );
              // Message will be sent to DLQ automatically via DLX
            }

            channel.ack(msg); // Acknowledge original message to remove it from the queue
          }
        }
      };

      channel.consume(queueName, messageHandler, { noAck: false });
      this.consumers.add(consumerKey);

      // Remove consumer from set if channel closes
      channel.on("close", () => {
        this.consumers.delete(consumerKey);
      });
      channel.on("error", () => {
        this.consumers.delete(consumerKey);
      });

      console.log(
        `Consuming messages from ${queueName} with prefetch count ${prefetchCount}`
      );
    } catch (error) {
      console.error(`Failed to consume queue ${queueName}:`, error);
      // Optionally implement retry logic here
    }
  }

  async close() {
    try {
      for (const [queueName, channel] of Object.entries(this.channels)) {
        await (channel as any)?.close();
        console.log(`Channel for ${queueName} closed.`);
      }
      await this.connection.close();
      console.log("RabbitMQ connection closed.");
    } catch (error) {
      console.error("Error closing RabbitMQ connection:", error);
    }
  }

  async reconnect() {
    this.channels = {};
    this.consumers.clear();
    this.isConnected = false;
    this.isReconnecting = true;
    const retryInterval = 5000;
    console.log(
      `Attempting to reconnect to RabbitMQ in ${
        retryInterval / 1000
      } seconds...`
    );
    setTimeout(() => {
      this.init().catch((err) =>
        console.error("Reconnection attempt failed:", err)
      );
    }, retryInterval);
  }
}

module.exports = new RabbitMQ();
