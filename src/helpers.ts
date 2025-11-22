import { IEmailLocals, winstonLogger } from '@dorianprogrammer/jobber-shared';
import { Logger } from 'winston';
import { config } from '@notifications/config';
import nodemailer, { Transporter } from 'nodemailer';
import Email from 'email-templates';
import path from 'path';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'mailTransportHelper', 'debug');

async function emailTemplates(template: string, receiverEmail: string, locals: IEmailLocals): Promise<void> {
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: config.SENDER_EMAIL,
        pass: config.SENDER_EMAIL_PASSWORD
      }
    });

    const email: Email = new Email({
      transport: transporter as Transporter,
      send: true,
      preview: false,
      message: {
        from: `Jobber App <${config.SENDER_EMAIL}>`
      },
      views: {
        options: {
          extension: 'ejs'
        }
      },
      juice: true,
      juiceResources: {
        preserveImportant: true,
        webResources: {
          relativeTo: path.join(__dirname, '../build')
        }
      }
    });

    await email.send({
      template: path.join(__dirname, '..', 'src/emails', template),
      message: {
        to: receiverEmail
      },
      locals: locals
    });
  } catch (error) {
    log.log('Error', 'Failed to create mail transport', error);
  }
}

export { emailTemplates };
