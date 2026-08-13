import { NextRequest, NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const { batch_year, batch_number, label, whatsapp_link, is_active } = body;

    // If activating this batch, deactivate all others first
    if (is_active === 1 || is_active === true) {
      await pool.execute('UPDATE registration_batches SET is_active = 0');
    }

    await pool.execute(
      `UPDATE registration_batches SET
        batch_year = COALESCE(?, batch_year),
        batch_number = COALESCE(?, batch_number),
        label = COALESCE(?, label),
        whatsapp_link = ?,
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        batch_year ?? null,
        batch_number ?? null,
        label ?? null,
        whatsapp_link !== undefined ? (whatsapp_link || null) : undefined,
        is_active !== undefined ? (is_active ? 1 : 0) : null,
        id,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('PATCH /api/registration-batches/[id] error:', error);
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
    await pool.execute('DELETE FROM registration_batches WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE /api/registration-batches/[id] error:', error);
    if (error?.code === 'ECONNREFUSED' || error?.errno === -111) {
      return NextResponse.json({ success: false, error: 'Database not available.' }, { status: 503 });
    }
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
