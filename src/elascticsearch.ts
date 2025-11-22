import { winstonLogger } from '@dorianprogrammer/jobber-shared';
import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse } from '@elastic/elasticsearch/lib/api/types';
import { config } from '@notifications/config';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'notificationElasticSearchServer', 'debug');

const elasticSearchClient = new Client({
  node: `${config.ELASTIC_SEARCH_URL}`
});

export async function checkConnection(): Promise<void> {
  let isConnected = false;
  while (!isConnected) {
    try {
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({});
      log.info(`ElasticSearch cluster health status: ${health.status}`);

      isConnected = true;
      log.info('Connected to ElasticSearch DORIAN');
    } catch (error) {
      log.error('ElasticSearch connection failed, retrying in 5 seconds...', error);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}
