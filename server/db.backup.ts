// server/db.ts
import mysql from 'mysql2/promise';

// Creamos la piscina de conexiones usando la sintaxis de módulos de TypeScript (import/export)
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'phis_db',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function probarConexion(): Promise<void> {
  try {
    const conexion = await db.getConnection();
    console.log('✅ Conexión exitosa a MySQL en XAMPP (TypeScript)');
    conexion.release();
  } catch (error: any) {
    console.error('❌ Error al conectar con XAMPP:', error.message);
  }
}

probarConexion();

export default db;