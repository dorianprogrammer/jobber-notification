import { winstonLogger } from '@dorianprogrammer/jobber-shared';
import { config } from '@notifications/config';
import client from 'amqplib';
import { Channel } from 'amqplib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'notificationElasticSearchServer', 'debug');

async function createConnection(): Promise<Channel | undefined> {
  try {
    const connection = await client.connect(`${config.RABBITMQ_URL}`);
    const channel = await connection.createChannel();
    log.info('RabbitMQ connection established successfully');
    closeConnection(channel, connection);
    return channel;
  } catch (error) {
    log.log('Error', 'Failed to create RabbitMQ connection', error);
    return undefined;
  }
}

function closeConnection(channel: any, connection: any): void {
  process.once('SIGINT', async () => {
    await channel.close();
    await connection.close();
  });
}

export { createConnection };
