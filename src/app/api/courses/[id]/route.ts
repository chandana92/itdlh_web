import { NextRequest, NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const { year, batch, course_name, fees, is_active } = body;
    await pool.execute(
      'UPDATE courses SET year = ?, batch = ?, course_name = ?, fees = ?, is_active = ? WHERE id = ?',
      [year, batch, course_name, parseFloat(fees), is_active ? 1 : 0, id]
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
