import { winstonLogger } from '@dorianprogrammer/jobber-shared';
import 'express-async-errors';
import http from 'http';
import { config } from '@notifications/config';
import { Application } from 'express';
import { Logger } from 'winston';
import { healthRoutes } from '@notifications/routes';
import { checkConnection } from '@notifications/elascticsearch';
import { createConnection } from '@notifications/queues/connection';
import { consumeAuthEmailMeesages, consumeOrderEmailMeesages } from '@notifications/queues/emails.consumer';

const SERVER_PORT = 4001;

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'notification-service', 'debug');

export function start(app: Application): void {
  startServer(app);
  console.log('hola');

  app.use('', healthRoutes);
  startQueues();
  startElasticSearch();
}

async function startQueues(): Promise<void> {
  const emailChannel = await createConnection();
  await consumeAuthEmailMeesages(emailChannel as any);
  await consumeOrderEmailMeesages(emailChannel as any);
}

function startElasticSearch(): void {
  checkConnection();
}

function startServer(app: Application): void {
  try {
    const httpServer: http.Server = new http.Server(app);

    log.info(`Worker with process id ${process.pid} on notification server has started`);

    httpServer.listen(SERVER_PORT, () => {
      log.info(`Notification Service listening on port ${SERVER_PORT}`);
    });

    // startElasticSearch();
    // startQueues();
  } catch (error) {
    log.log('Error', 'Notification Service failed to start', error);
  }
}
