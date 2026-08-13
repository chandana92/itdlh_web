import { NextRequest, NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function GET() {
  try {
    await initDB();
    const pool = getDbPool();
    const [rows] = await pool.execute(
      'SELECT * FROM registration_batches ORDER BY created_at DESC'
    );
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('GET /api/registration-batches error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.', data: [] }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error', data: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const pool = getDbPool();
    const body = await req.json();
    const { batch_year, batch_number, label, whatsapp_link } = body;
    if (!batch_year || !batch_number || !label) {
      return NextResponse.json({ success: false, error: 'batch_year, batch_number, and label are required.' }, { status: 400 });
    }
    const [result]: any = await pool.execute(
      'INSERT INTO registration_batches (batch_year, batch_number, label, whatsapp_link, is_active) VALUES (?, ?, ?, ?, 0)',
      [batch_year, batch_number, label, whatsapp_link || null]
    );
    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/registration-batches error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.' }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
