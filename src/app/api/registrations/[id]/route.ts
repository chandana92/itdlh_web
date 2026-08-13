import { NextRequest, NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const { status, notes } = body;

    await pool.execute(
      'UPDATE registrations SET status = ?, notes = ? WHERE id = ?',
      [status, notes || null, id]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('PATCH /api/registrations/[id] error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.' }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const {
      full_name, name_with_initials, date_of_birth, gender,
      address, whatsapp_number, guardian_name, guardian_contact, selected_courses,
    } = body;

    const coursesArr: string[] = Array.isArray(selected_courses) ? selected_courses : [selected_courses];
    const coursesStr = coursesArr.join(', ');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.execute(
        `UPDATE registrations SET
          full_name = ?, name_with_initials = ?, date_of_birth = ?,
          gender = ?, address = ?, whatsapp_number = ?,
          guardian_name = ?, guardian_contact = ?, selected_courses = ?
         WHERE id = ?`,
        [full_name, name_with_initials, date_of_birth, gender, address, whatsapp_number, guardian_name, guardian_contact, coursesStr, id]
      );

      // Delete old course registrations and re-insert
      await conn.execute('DELETE FROM student_registered_courses WHERE registration_id = ?', [id]);

      for (const courseName of coursesArr) {
        const [courseRows]: any = await conn.execute(
          'SELECT id, fees FROM courses WHERE course_name = ? LIMIT 1',
          [courseName]
        );
        const courseId = courseRows.length > 0 ? courseRows[0].id : null;
        const fees = courseRows.length > 0 ? courseRows[0].fees : 0;
        await conn.execute(
          `INSERT INTO student_registered_courses (registration_id, course_id, course_name, fees)
           VALUES (?, ?, ?, ?)`,
          [id, courseId, courseName, fees]
        );
      }

      await conn.commit();
      return NextResponse.json({ success: true });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (error: any) {
    console.error('PUT /api/registrations/[id] error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.' }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pool = getDbPool();
    const { id } = await params;
    // Delete course registrations first (FK safety)
    await pool.execute('DELETE FROM student_registered_courses WHERE registration_id = ?', [id]);
    await pool.execute('DELETE FROM registrations WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE /api/registrations/[id] error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.' }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
