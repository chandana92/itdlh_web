import { NextRequest, NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const { year, batch, course_name, fees, is_active } = body;

    const updates: string[] = [];
    const values: any[] = [];

    if (year !== undefined) {
      updates.push('year = ?');
      values.push(year);
    }
    if (batch !== undefined) {
      updates.push('batch = ?');
      values.push(batch);
    }
    if (course_name !== undefined) {
      updates.push('course_name = ?');
      values.push(course_name);
    }
    if (fees !== undefined) {
      updates.push('fees = ?');
      values.push(parseFloat(fees));
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update.' }, { status: 400 });
    }

    values.push(id);
    await pool.execute(
      `UPDATE courses SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('PATCH /api/courses/[id] error:', error);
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
    await pool.execute('DELETE FROM courses WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE /api/courses/[id] error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.' }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
