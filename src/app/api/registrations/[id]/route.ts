import { NextRequest, NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const { status, notes, in_whatsapp_group } = body;

    const updates: string[] = [];
    const values: any[] = [];

    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      values.push(notes || null);
    }
    if (in_whatsapp_group !== undefined) {
      updates.push('in_whatsapp_group = ?');
      values.push(in_whatsapp_group ? 1 : 0);
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update.' }, { status: 400 });
    }

    values.push(id);
    await pool.execute(
      `UPDATE registrations SET ${updates.join(', ')} WHERE id = ?`,
      values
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
    await initDB();
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const {
      full_name, name_with_initials, date_of_birth, gender,
      address, whatsapp_number, guardian_name, guardian_contact,
      ol_ict, other_computer_course, other_course_details,
      selected_courses,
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
          guardian_name = ?, guardian_contact = ?,
          ol_ict = ?, other_computer_course = ?, other_course_details = ?,
          selected_courses = ?
         WHERE id = ?`,
        [
          full_name,
          name_with_initials,
          date_of_birth,
          gender,
          address,
          whatsapp_number,
          guardian_name,
          guardian_contact,
          ol_ict || null,
          other_computer_course || null,
          other_computer_course === 'Yes' ? (other_course_details || null) : null,
          coursesStr,
          id,
        ]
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
    await initDB();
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
