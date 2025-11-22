import { IEmailLocals, winstonLogger } from '@dorianprogrammer/jobber-shared';
import { config } from '@notifications/config';
import { Channel, ConsumeMessage } from 'amqplib';
import { Logger } from 'winston';
import { createConnection } from '@notifications/queues/connection';
import { sendEmail } from '@notifications/queues/mail.transport';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'EmailConsumer', 'debug');

async function consumeAuthEmailMeesages(channel: Channel): Promise<void> {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }

    const exchangeName = 'jobber-email-notification';
    const routingKey = 'auth-email';
    const queueName = 'auth-email-queue';

    await channel.assertExchange(exchangeName, 'direct', { durable: true });
    const q = await channel.assertQueue(queueName, { durable: true, autoDelete: false });
    await channel.bindQueue(q.queue, exchangeName, routingKey);
    channel.consume(q.queue, async (msg: ConsumeMessage | null) => {
      if (msg) {
        const { receiverEmail, username, verifyLink, resetLink, template } = JSON.parse(msg!.content.toString());

        const locals: IEmailLocals = {
          appLink: `${config.CLIENT_URL}`,
          appIcon: 'https://i.ibb.co/Zp2qkYwX/Screenshot-2025-11-21-164257.png',
          username,
          verifyLink,
          resetLink
        };

        await sendEmail(template, receiverEmail, locals);
        channel.ack(msg!);
      }
    });
  } catch (error) {
    log.log('Error', 'Failed to consume auth email messages', error);
  }
}

async function consumeOrderEmailMeesages(channel: Channel): Promise<void> {
  try {
    if (!channel) {
      channel = (await createConnection()) as Channel;
    }

    const exchangeName = 'jobber-order-notification';
    const routingKey = 'order-email';
    const queueName = 'order-email-queue';

    await channel.assertExchange(exchangeName, 'direct', { durable: true });
    const q = await channel.assertQueue(queueName, { durable: true, autoDelete: false });
    await channel.bindQueue(q.queue, exchangeName, routingKey);
    channel.consume(q.queue, async (msg: ConsumeMessage | null) => {
      if (msg) {
        const {
          receiverEmail,
          username,
          template,
          sender,
          offerLink,
          amount,
          buyerUsername,
          sellerUsername,
          title,
          description,
          deliveryDays,
          orderId,
          orderDue,
          requirements,
          orderUrl,
          originalDate,
          newDate,
          reason,
          subject,
          header,
          type,
          message,
          serviceFee,
          total
        } = JSON.parse(msg!.content.toString());

        const locals: IEmailLocals = {
          appLink: `${config.CLIENT_URL}`,
          appIcon: 'https://i.ibb.co/Zp2qkYwX/Screenshot-2025-11-21-164257.png',
          username,
          sender,
          offerLink,
          amount,
          buyerUsername,
          sellerUsername,
          title,
          description,
          deliveryDays,
          orderId,
          orderDue,
          requirements,
          orderUrl,
          originalDate,
          newDate,
          reason,
          subject,
          header,
          type,
          message,
          serviceFee,
          total
        };

        if (template === 'orderPlaced') {
          await sendEmail('orderPlaced', receiverEmail, locals);
          await sendEmail('orderReceipt', receiverEmail, locals);
        } else {
          await sendEmail(template, receiverEmail, locals);
        }

        channel.ack(msg!);
      }
    });
  } catch (error) {
    log.log('Error', 'Failed to consume order email messages', error);
  }
}

export { consumeAuthEmailMeesages, consumeOrderEmailMeesages };
