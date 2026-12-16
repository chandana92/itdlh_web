import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;
let initPromise: Promise<void> | null = null;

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

async function runMigrations() {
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

    // Registrations table (composite unique on nic + batch_id)
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        batch_year VARCHAR(10) NOT NULL,
        batch_id INT DEFAULT NULL,
        nic VARCHAR(12) NOT NULL,
        full_name VARCHAR(200) NOT NULL,
        name_with_initials VARCHAR(200) NOT NULL,
        date_of_birth DATE NOT NULL,
        gender ENUM('Male','Female') NOT NULL,
        address TEXT NOT NULL,
        whatsapp_number VARCHAR(10) NOT NULL,
        guardian_name VARCHAR(200) NOT NULL,
        guardian_contact VARCHAR(10) NOT NULL,
        ol_ict VARCHAR(20) DEFAULT NULL,
        other_computer_course VARCHAR(20) DEFAULT NULL,
        other_course_details VARCHAR(300) DEFAULT NULL,
        in_whatsapp_group TINYINT(1) NOT NULL DEFAULT 0,
        selected_courses TEXT NOT NULL,
        status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_nic_batch (nic, batch_id)
      )
    `);

    // Safe column migrations for existing installs
    const columnMigrations = [
      `ALTER TABLE registrations ADD COLUMN batch_id INT DEFAULT NULL`,
      `ALTER TABLE registrations ADD COLUMN ol_ict VARCHAR(20) DEFAULT NULL`,
      `ALTER TABLE registrations ADD COLUMN other_computer_course VARCHAR(20) DEFAULT NULL`,
      `ALTER TABLE registrations ADD COLUMN other_course_details VARCHAR(300) DEFAULT NULL`,
      `ALTER TABLE registrations ADD COLUMN in_whatsapp_group TINYINT(1) NOT NULL DEFAULT 0`,
    ];
    for (const sql of columnMigrations) {
      try {
        await conn.execute(sql);
      } catch {
        // Column already exists, ignore
      }
    }

    // Backfill batch_id for legacy registrations where batch_id is NULL
    try {
      await conn.execute(`
        UPDATE registrations r
        SET r.batch_id = (
          SELECT MIN(rb.id) FROM registration_batches rb WHERE rb.batch_year = r.batch_year
        )
        WHERE r.batch_id IS NULL
      `);
    } catch {
      // Ignore if backfill not applicable
    }

    // Migrate old single-column UNIQUE(nic) index to composite UNIQUE(nic, batch_id)
    try {
      const [indexRows]: any = await conn.execute(
        `SHOW INDEX FROM registrations WHERE Non_unique = 0 AND Key_name != 'PRIMARY'`
      );
      const indexMap: Record<string, string[]> = {};
      for (const row of indexRows) {
        const keyName = row.Key_name;
        if (!indexMap[keyName]) indexMap[keyName] = [];
        indexMap[keyName].push(row.Column_name);
      }

      let hasCompositeUnique = false;
      for (const [keyName, cols] of Object.entries(indexMap)) {
        if (cols.length === 1 && cols[0] === 'nic') {
          const safeKey = keyName.replace(/[^a-zA-Z0-9_]/g, '');
          if (safeKey) {
            await conn.execute(`ALTER TABLE registrations DROP INDEX \`${safeKey}\``);
          }
        } else if (cols.length === 2 && cols.includes('nic') && cols.includes('batch_id')) {
          hasCompositeUnique = true;
        }
      }

      if (!hasCompositeUnique) {
        await conn.execute(`ALTER TABLE registrations ADD UNIQUE KEY unique_nic_batch (nic, batch_id)`);
      }
    } catch (err) {
      console.warn('Index migration warning:', err);
    }

    // Student registered courses junction table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS student_registered_courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_id INT NOT NULL,
        course_id INT DEFAULT NULL,
        course_name VARCHAR(300) NOT NULL,
        fees DECIMAL(10,2) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_reg_course (registration_id, course_id)
      )
    `);

    try {
      await conn.execute(`ALTER TABLE student_registered_courses MODIFY COLUMN course_id INT DEFAULT NULL`);
    } catch {
      // Ignore
    }
  } finally {
    conn.release();
  }
}

export async function initDB() {
  if (!initPromise) {
    initPromise = runMigrations().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export { getPool as default };
export function getDbPool() {
  return getPool();
}
