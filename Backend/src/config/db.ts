import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig: sql.config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_HOST as string,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    options: {
        encrypt: false,
        trustServerCertificate: true
    },

    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let pool: sql.ConnectionPool | null = null;
export const connectDB = async () => {
    pool = await sql.connect(dbConfig);
    console.log('✅ Connected to SQL Server');
};
export const getPool = () => {
    if (!pool) {
        throw new Error('Database chưa connect');
    }
    return pool;
};