import dotenv from 'dotenv';

dotenv.config({});

class Config {
    public NODE_ENV: string | undefined;
    public CLIENT_URL: string | undefined;
    public RABBITMQ_URL: string | undefined;
    public SENDER_EMAIL: string | undefined;
    public SENDER_EMAIL_PASSWORD: string | undefined;
    public ELASTIC_SEARCH_URL: string | undefined;

    constructor() {
        this.NODE_ENV = process.env.NODE_ENV || 'development';
        this.CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
        this.RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
        this.SENDER_EMAIL = process.env.SENDER_EMAIL || '';
        this.SENDER_EMAIL_PASSWORD = process.env.SENDER_EMAIL_PASSWORD || '';
        this.ELASTIC_SEARCH_URL = process.env.ELASTIC_SEARCH_URL || 'http://localhost:9200';
    }
}

export const config: Config = new Config();