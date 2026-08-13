import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;

function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || 'localhost',
      port: parseInt(process.env.MYSQL_PORT || '3306'),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'itdlh_registrations',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 5000,
    });
  }
  return pool;
}

export async function initDB() {
  const conn = await getPool().getConnection();
  try {
    // Courses table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        year VARCHAR(10) NOT NULL,
        batch VARCHAR(20) NOT NULL,
        course_name VARCHAR(300) NOT NULL,
        fees DECIMAL(10,2) NOT NULL DEFAULT 0,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default courses if table is empty
    const [rows]: any = await conn.execute('SELECT COUNT(*) as cnt FROM courses');
    if (rows[0].cnt === 0) {
      await conn.execute(`
        INSERT INTO courses (year, batch, course_name, fees) VALUES
        ('2026', '4', 'Certificate Course in Office Applications (Level1)', 3600),
        ('2026', '4', 'Advance Certificate Course in Office Applications (Level2)', 4500),
        ('2026', '4', 'Certificate in Fundamentals of Computer Programming with Python', 5000),
        ('2026', '4', 'Certificate in Graphics Designing (Photoshop/Illustrator)', 4800)
      `);
    }

    // Registration batches table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS registration_batches (
        id INT AUTO_INCREMENT PRIMARY KEY,
        batch_year VARCHAR(10) NOT NULL,
        batch_number VARCHAR(20) NOT NULL,
        label VARCHAR(200) NOT NULL,
        whatsapp_link VARCHAR(500) DEFAULT NULL,
        is_active TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert default batch if table is empty
    const [batchRows]: any = await conn.execute('SELECT COUNT(*) as cnt FROM registration_batches');
    if (batchRows[0].cnt === 0) {
      await conn.execute(`
        INSERT INTO registration_batches (batch_year, batch_number, label, is_active)
        VALUES ('2026', '4', 'After A/L Batch 2026', 1)
      `);
    }

    // Registrations table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        batch_year VARCHAR(10) NOT NULL,
        batch_id INT DEFAULT NULL,
        nic VARCHAR(12) NOT NULL UNIQUE,
        full_name VARCHAR(200) NOT NULL,
        name_with_initials VARCHAR(200) NOT NULL,
        date_of_birth DATE NOT NULL,
        gender ENUM('Male','Female') NOT NULL,
        address TEXT NOT NULL,
        whatsapp_number VARCHAR(10) NOT NULL,
        guardian_name VARCHAR(200) NOT NULL,
        guardian_contact VARCHAR(10) NOT NULL,
        selected_courses TEXT NOT NULL,
        status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Add batch_id column if it doesn't exist (migration for existing installs)
    try {
      await conn.execute(`ALTER TABLE registrations ADD COLUMN batch_id INT DEFAULT NULL`);
    } catch (e: any) {
      // Column already exists, ignore
    }

    // Student registered courses junction table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS student_registered_courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_id INT NOT NULL,
        course_id INT NOT NULL,
        course_name VARCHAR(300) NOT NULL,
        fees DECIMAL(10,2) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_reg_course (registration_id, course_id)
      )
    `);

  } finally {
    conn.release();
  }
}

export { getPool as default };
export function getDbPool() {
  return getPool();
}
