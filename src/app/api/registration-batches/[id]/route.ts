import { NextRequest, NextResponse } from 'next/server';
import { getDbPool, initDB } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const pool = getDbPool();
    const { id } = await params;
    const body = await req.json();
    const { batch_year, batch_number, label, whatsapp_link, is_active } = body;

    // If activating this batch, deactivate all others first
    if (is_active === 1 || is_active === true) {
      await pool.execute('UPDATE registration_batches SET is_active = 0');
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (batch_year !== undefined) {
      updates.push('batch_year = ?');
      values.push(batch_year);
    }
    if (batch_number !== undefined) {
      updates.push('batch_number = ?');
      values.push(batch_number);
    }
    if (label !== undefined) {
      updates.push('label = ?');
      values.push(label);
    }
    if (whatsapp_link !== undefined) {
      updates.push('whatsapp_link = ?');
      values.push(whatsapp_link || null);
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
      `UPDATE registration_batches SET ${updates.join(', ')} WHERE id = ?`,
      values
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
    await initDB();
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
