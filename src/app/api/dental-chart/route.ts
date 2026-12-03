import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { normalizeToothCode } from '@/lib/dental';

export async function GET(request: NextRequest) {
  try {
    await requireRole('ADMIN', 'DENTIST');

    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

    const charts = await prisma.dentalChart.findMany({
      where: { patientId },
      orderBy: { tooth: 'asc' },
    });

    return NextResponse.json({ charts });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (error.message === 'Forbidden') {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
    }
    console.error('GET dental chart error:', error);
    return NextResponse.json(
      { error: 'Failed to load dental chart' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole('ADMIN', 'DENTIST');

    const body = await request.json();

    const toothCode = Number(body.tooth);

    if (!body.patientId || !Number.isInteger(toothCode) || !body.condition) {
      return NextResponse.json(
        { error: 'Patient ID, valid tooth code, and condition are required' },
        { status: 400 }
      );
    }

    // Upsert: match either exact quadrant code or legacy Universal code for the same tooth
    const patientCharts = await prisma.dentalChart.findMany({
      where: { patientId: body.patientId },
    });
    const existing =
      patientCharts.find((c) => c.tooth === toothCode) ||
      patientCharts.find((c) => normalizeToothCode(c.tooth) === normalizeToothCode(toothCode));

    let chart;
    if (existing) {
      chart = await prisma.dentalChart.update({
        where: { id: existing.id },
        data: {
          tooth: toothCode,
          condition: body.condition,
          notes: body.notes || null,
        },
      });
    } else {
      chart = await prisma.dentalChart.create({
        data: {
          patientId: body.patientId,
          tooth: toothCode,
          condition: body.condition,
          notes: body.notes || null,
        },
      });
    }

    return NextResponse.json({ chart }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (error.message === 'Forbidden') {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
    }
    console.error('POST dental chart error:', error);
    return NextResponse.json(
      { error: 'Failed to save dental chart' },
      { status: 500 }
    );
  }
}