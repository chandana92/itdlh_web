import { NextRequest, NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const pool = getDbPool();
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === '1';

    const [rows] = await pool.execute(
      includeAll
        ? 'SELECT * FROM courses ORDER BY is_active DESC, year DESC, batch DESC, id ASC'
        : 'SELECT * FROM courses WHERE is_active = 1 ORDER BY year DESC, batch ASC, id ASC'
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('GET /api/courses error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json(
        {
          success: false,
          error: 'Database not available. Please ensure MySQL is running and .env credentials are correct.',
          data: [],
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Database error', data: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const pool = getDbPool();
    const body = await req.json();
    const { year, batch, course_name, fees } = body;
    if (!year || !batch || !course_name || fees === undefined) {
      return NextResponse.json({ success: false, error: 'All fields required.' }, { status: 400 });
    }
    const [result]: any = await pool.execute(
      'INSERT INTO courses (year, batch, course_name, fees) VALUES (?, ?, ?, ?)',
      [year, batch, course_name, parseFloat(fees)]
    );
    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/courses error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json(
        { success: false, error: 'Database not available. Please ensure MySQL is running.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
