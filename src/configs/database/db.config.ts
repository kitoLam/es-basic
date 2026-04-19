import { DataSource } from 'typeorm';
import { envConfig } from '../env/env.config';

// The database connection URL from environment variables.
// Example: postgresql://username:password@localhost:5432/database_name
const DATABASE_URL = envConfig.db.uri;

/**
 * Configure the TypeORM DataSource for PostgreSQL using a connection URL.
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  url: DATABASE_URL,
  
  // IMPORTANT: Set to false in production to prevent unintended schema modifications
  synchronize: false,
  
  // Enable query logging during development
  logging: ['error'],
  
  // Adjust these paths based on where your TypeORM entities and migrations are stored
  entities: [__dirname + '/../../**/*.model{.ts,.js}'],
  migrations: [__dirname + '/../../migrations/*{.ts,.js}'],

  // Professional PostgreSQL connection pooling configuration
  extra: {
    max: 20, // Max number of active connections in the pool
    idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
    connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
    // Required for external cloud databases like Supabase, Neon, or Railway
    ssl: {
      rejectUnauthorized: false,
    },
  },
});

/**
 * Function to initialize and connect to the PostgreSQL database.
 * This should be called during your server's startup process.
 * 
 * @returns {Promise<void>}
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    if (!DATABASE_URL) {
      throw new Error('DATABASE_URL is not defined in the environment variables.');
    }

    // Check if it's already initialized to prevent multiple connections
    if (AppDataSource.isInitialized) {
      console.log('Database connection is already established.');
      return;
    }

    // Initialize the TypeORM DataSource
    await AppDataSource.initialize();
    console.log('✅ PostgreSQL database connected successfully via TypeORM.');
  } catch (error) {
    console.error('❌ Failed to connect to the PostgreSQL database:', error);
    
    // Non-fatal: Allow the application to start even if the database is down
    // this is useful for development when focusing on other services like Elasticsearch
    console.warn('⚠️ Application is continuing without a database connection.');
  }
};
