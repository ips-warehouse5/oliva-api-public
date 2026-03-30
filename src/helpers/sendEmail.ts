import path from "path";
import * as fs from "fs";
import * as handlebars from "handlebars";
import { createTransport } from "nodemailer";
import envs from "../utils/envConfig";
import { queueListEnum, queueProcessList } from "./queue";
const { queue } = require("../utils/queueConfig");
var postmark = require("postmark");

const client = new postmark.ServerClient(envs.POSTMARK_API_KEY);

export const sendMailNodeMailer = async (
  email: string,
  subject: string,
  context: object,
  cc?: string,
  attachment?: any,
  templateName?: string
) => {
  let filePath = "";
  if (templateName) {
    filePath = path.join(__dirname, `/templates/${templateName}.hbs`);
  } else {
    filePath = path.join(__dirname, `/templates/index.hbs`);
  }
  const source = fs.readFileSync(filePath, "utf-8").toString();
  const template = handlebars.compile(source);

  const htmlToSend = template({
    ...context,
  });

  let transporter = createTransport({
    host: envs.MAIL_HOST,
    port: Number(envs.MAIL_PORT), // Ensure the port is a number
    secure: envs.MAIL_SECURE === "true" ? true : false, // false for 587, true for 465
    requireTLS: envs.MAIL_SECURE_TLS === "true" ? true : false, // Force TLS for AWS SES
    auth: {
      user: envs.MAIL_USERNAME,
      pass: envs.MAIL_PASSWORD,
    },
    tls:
      envs.MAIL_SECURE_TLS === "true" ? { minVersion: "TLSv1.2" } : undefined,
  });

  const mailOptions = {
    from: `${envs.MAIL_FROM_NAME} <${envs.MAIL_FROM}>`,
    to: email,
    subject,
    cc: cc ? cc : undefined,
    html: htmlToSend,
    attachments: attachment ? attachment : undefined,
  };

  let response;
  return transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
      response = false;
      return response;
    } else {
      console.log("Email sent: " + info.messageId);
      response = true;
      return response;
    }
  });
};

export const sendMail = async (
  email: string,
  subject: string,
  context: object,
  cc?: string,
  attachment?: { Name: string; Content: string; ContentType: string }[],
  templateName?: string
) => {
  try {
    // Compile template
    const filePath = templateName
      ? path.join(__dirname, `/templates/${templateName}.hbs`)
      : path.join(__dirname, `/templates/index.hbs`);

    const source = fs.readFileSync(filePath, "utf-8").toString();
    const template = handlebars.compile(source);

    const htmlToSend = template({
      ...context,
    });

    // Send via Postmark
    const response = await client.sendEmail({
      From: `${envs.MAIL_FROM_NAME} <${envs.MAIL_FROM}>`,
      To: email,
      Subject: subject,
      Cc: cc,
      HtmlBody: htmlToSend,
      Attachments: attachment,
      MessageStream: "outbound",
    });
    console.log("Email sent:", response.MessageID);
    return true;
  } catch (error) {
    console.error("Failed to send email via Postmark:", error);
    return false;
  }
};

export const queueMail = async (
  email: string,
  subject: string,
  context: object,
  cc?: string,
  attachment?: any,
  templateName?: string
) => {
  const data = {
    email,
    subject,
    context,
    cc,
    attachment,
    templateName,
  };
  await queue.addQueue(queueListEnum.mailQueueList, {
    process: queueProcessList.SEND_MAIL,
    data,
  });
};

/**
 * Send email using Postmark template (directly from Postmark dashboard)
 * @param email - Recipient email address
 * @param templateAlias - Postmark template alias or ID
 * @param templateModel - Data to populate template variables
 * @param cc - Optional CC email
 */
export const sendMailWithPostmarkTemplate = async (
  email: string,
  templateAlias: string,
  templateModel: object,
  cc?: string
) => {
  const response = await client.sendEmailWithTemplate({
    From: `${envs.MAIL_FROM_NAME} <${envs.MAIL_FROM}>`,
    To: email,
    TemplateAlias: templateAlias,
    TemplateModel: templateModel,
    Cc: cc,
    MessageStream: "outbound",
  });
  console.log("Email sent with template:", response.MessageID);
  return response;
};

export const queueMailWithPostmarkTemplate = async (
  email: string,
  templateAlias: string,
  templateModel: object,
  cc?: string,
  scheduledEmailId?: string | number
) => {
  const data = {
    email,
    templateAlias,
    templateModel,
    cc,
    scheduledEmailId, // Store separately from template model
  };
  
  await queue.addQueue(queueListEnum.mailQueueList, {
    process: queueProcessList.SEND_MAIL_WITH_POSTMARK_TEMPLATE,
    data,
  });
};
