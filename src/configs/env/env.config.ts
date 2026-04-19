import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({
  path: path.join(__dirname, `../../../.env`)
});

// =====================================================
// STEP 1: DEFINE ENVIRONMENT CONFIGURATION INTERFACE
// =====================================================
/**
 * Interface defining the structure of application configurations.
 * This ensures type safety and autocompletion throughout the project.
 */
interface EnvConfig {
    // Application environment: development, production, test
    env: string;

    // Port number the server application will run on
    port: number;

    // API Versioning (e.g., v1, v2)
    apiVersion: string;

    // Database configuration settings
    db: {
        uri: string; // Database connection string (PostgreSQL/MongoDB)
    };

    // JWT (JSON Web Token) configuration settings
    jwt: {
        secret: string;          // Secret key used to sign and verify tokens
        expiresIn: string;       // String format for token expiration (e.g., '7d', '10h')
        expiresInSecond: number; // Numeric value in seconds for token expiration
    };

    // CORS configuration (Cross-Origin Resource Sharing)
    cors: {
        origin: string[]; // Allowed frontend URLs (e.g., ['http://localhost:3000'])
    };

    // Elasticsearch configuration
    elasticsearch: {
        url: string;
        username?: string;
        password?: string;
        index: string;
    };
}

// =====================================================
// STEP 2: CREATE CONFIGURATION OBJECT
// =====================================================
/**
 * Application Config Object.
 * Reads values from process.env and assigns them to the config object.
 * Fallbacks (||) are provided for missing environment variables.
 */
export const envConfig: EnvConfig = {
    // Application Environment (Default: 'development')
    env: process.env.NODE_ENV || 'development',

    // Server Port (Default: 5000)
    port: process.env.PORT ? Number(process.env.PORT) : 5000,

    // API Version (Default: 'v1')
    apiVersion: process.env.API_VERSION || 'v1',

    // Database configurations
    db: {
        uri: process.env.DATABASE_URL || '',
    },

    // JWT configurations
    jwt: {
        secret: process.env.JWT_SECRET || 'your-super-secret-default-key',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        expiresInSecond: process.env.JWT_EXPIRES_IN_SECOND
            ? Number(process.env.JWT_EXPIRES_IN_SECOND)
            : 604800, // 7 days in seconds by default
    },

    // CORS configurations
    cors: {
        origin: []
    },

    // Elasticsearch configurations
    elasticsearch: {
        url: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD,
        index: process.env.ELASTICSEARCH_INDEX || 'db',
    },
};