const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
const logger = require('./logger');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'secureops_db',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60000,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  multipleStatements: true, // Required to run the schema.sql file
};

// Create the singleton pool
// We do not specify the database initially for schema creation if it doesn't exist, 
// but since the schema has "CREATE DATABASE IF NOT EXISTS secureops_db; USE secureops_db;"
// we can connect to MySQL server without specifying database first for the schema migration, 
// or specify it if we know it exists.
// A safer approach for initial migration is to omit database, run migration, then create a new pool with the database.
// However, mysql2 pool allows `multipleStatements` and `USE database` works.

const pool = mysql.createPool(dbConfig);

// Flag to track if migration has run
let migrationRun = false;

const connectDB = async (retries = 3, delayMs = 5000) => {
  while (retries > 0) {
    try {
      const connection = await pool.getConnection();
      logger.info('✅ Successfully connected to MySQL database.');

      // Run migration on first startup
      if (!migrationRun) {
        logger.info('Running database migrations...');
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = await fs.readFile(schemaPath, 'utf8');
        
        await connection.query(schema);
        logger.info('✅ Database schema verified/created successfully.');
        migrationRun = true;
      }

      connection.release();
      return true;
    } catch (err) {
      logger.error(`❌ Failed to connect to MySQL. Retries left: ${retries - 1}`, err);
      retries -= 1;
      if (retries === 0) {
        logger.error('Failed to connect to MySQL after all retries. Exiting...');
        process.exit(1); // Exit process if DB connection is critical
      }
      logger.info(`Waiting ${delayMs}ms before retrying...`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
};

module.exports = {
  pool,
  connectDB
};
