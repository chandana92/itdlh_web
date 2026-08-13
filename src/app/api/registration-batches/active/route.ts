import { NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function GET() {
  try {
    await initDB();
    const pool = getDbPool();
    const [rows]: any = await pool.execute(
      'SELECT * FROM registration_batches WHERE is_active = 1 LIMIT 1'
    );
    if (rows.length === 0) {
      return NextResponse.json({ success: true, data: null });
    }
    return NextResponse.json({ success: true, data: rows[0] });
  } catch (error: any) {
    console.error('GET /api/registration-batches/active error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: true, data: null });
    }
    return NextResponse.json({ success: true, data: null });
  }
}
