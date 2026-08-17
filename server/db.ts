import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'phis_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function probarConexion(): Promise<void> {
  try {
    const conexion = await db.getConnection();
    console.log('Conexión exitosa a MySQL');
    conexion.release();
  } catch (error: any) {
    console.error('Error de conexión a MySQL:', error.message);
  }
}

probarConexion();

export default db;
