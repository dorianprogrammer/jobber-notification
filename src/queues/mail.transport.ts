import { IEmailLocals, winstonLogger } from '@dorianprogrammer/jobber-shared';
import { config } from '@notifications/config';
import { emailTemplates } from '@notifications/helpers';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'mailTransport', 'debug');

async function sendEmail(template: string, receiverEmail: string, locals: IEmailLocals): Promise<void> {
  try {
    // Lógica para crear el transporte de correo
    await  emailTemplates(template, receiverEmail, locals);
    log.info('Mail transport created successfully');
  } catch (error) {
    log.log('Error', 'Failed to create mail transport', error);
  }
}

export { sendEmail };
