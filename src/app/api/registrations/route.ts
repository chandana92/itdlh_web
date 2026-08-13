import { NextRequest, NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const pool = getDbPool();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const nic = searchParams.get('nic');
    const batch_year = searchParams.get('batch_year');

    // NIC lookup for registration check
    if (nic) {
      const [rows]: any = await pool.execute(
        'SELECT * FROM registrations WHERE nic = ?',
        [nic]
      );
      if (rows.length > 0) {
        // Also fetch registered courses
        const [courseRows]: any = await pool.execute(
          'SELECT * FROM student_registered_courses WHERE registration_id = ?',
          [rows[0].id]
        );
        return NextResponse.json({
          success: true,
          found: true,
          data: { ...rows[0], registered_courses: courseRows },
        });
      }
      return NextResponse.json({ success: true, found: false });
    }

    let query = `
      SELECT r.*,
        GROUP_CONCAT(src.course_name ORDER BY src.id SEPARATOR ', ') as courses_list
      FROM registrations r
      LEFT JOIN student_registered_courses src ON src.registration_id = r.id
      WHERE 1=1
    `;
    const params: (string | number)[] = [];

    if (status && status !== 'All') {
      query += ' AND r.status = ?';
      params.push(status);
    }
    if (search) {
      query += ' AND (r.full_name LIKE ? OR r.nic LIKE ? OR r.whatsapp_number LIKE ? OR r.name_with_initials LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (batch_year && batch_year !== 'All') {
      query += ' AND r.batch_year = ?';
      params.push(batch_year);
    }
    query += ' GROUP BY r.id ORDER BY r.created_at DESC';

    const [rows] = await pool.execute(query, params);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('GET /api/registrations error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json(
        { success: false, error: 'Database not available. Please ensure MySQL is running.', data: [] },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const pool = getDbPool();
    const body = await req.json();

    const {
      batch_year, batch_id, nic, full_name, name_with_initials, date_of_birth,
      gender, address, whatsapp_number, guardian_name, guardian_contact,
      selected_courses,
    } = body;

    const required = [batch_year, nic, full_name, name_with_initials, date_of_birth,
      gender, address, whatsapp_number, guardian_name, guardian_contact, selected_courses];
    if (required.some((v) => !v)) {
      return NextResponse.json({ success: false, error: 'All required fields must be filled.' }, { status: 400 });
    }

    const coursesArr: string[] = Array.isArray(selected_courses) ? selected_courses : [selected_courses];
    const coursesStr = coursesArr.join(', ');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result]: any = await conn.execute(
        `INSERT INTO registrations
          (batch_year, batch_id, nic, full_name, name_with_initials, date_of_birth, gender, address, whatsapp_number, guardian_name, guardian_contact, selected_courses)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [batch_year, batch_id || null, nic, full_name, name_with_initials, date_of_birth, gender, address, whatsapp_number, guardian_name, guardian_contact, coursesStr]
      );

      const registrationId = result.insertId;

      // Save to student_registered_courses junction table
      if (coursesArr.length > 0) {
        // Fetch course details for each selected course name
        for (const courseName of coursesArr) {
          const [courseRows]: any = await conn.execute(
            'SELECT id, fees FROM courses WHERE course_name = ? LIMIT 1',
            [courseName]
          );
          const courseId = courseRows.length > 0 ? courseRows[0].id : null;
          const fees = courseRows.length > 0 ? courseRows[0].fees : 0;
          await conn.execute(
            `INSERT INTO student_registered_courses (registration_id, course_id, course_name, fees)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE course_name = VALUES(course_name), fees = VALUES(fees)`,
            [registrationId, courseId, courseName, fees]
          );
        }
      }

      await conn.commit();
      return NextResponse.json({ success: true, id: registrationId }, { status: 201 });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (error: any) {
    console.error('POST /api/registrations error:', error);
    if (error?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ success: false, error: 'A registration with this NIC already exists.' }, { status: 409 });
    }
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json(
        { success: false, error: 'Database not available. Please ensure MySQL is running.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
