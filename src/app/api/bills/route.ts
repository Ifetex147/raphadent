import { NextRequest, NextResponse } from 'next/server';
import { prisma, retryOnUniqueConflict } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { generateBillNumber } from '@/lib/utils';

type BillItemInput = {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  treatmentId?: string | null;
};

function handleAuthError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
  }
  return null;
}

export async function GET() {
  try {
    await requireRole('ADMIN', 'RECEPTIONIST');

    const bills = await prisma.bill.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            fileNumber: true,
            phone: true,
          },
        },
        items: {
          select: {
            id: true,
            description: true,
            quantity: true,
            unitPrice: true,
            totalPrice: true,
          },
        },
      },
    });

    return NextResponse.json({ bills });
  } catch (error: unknown) {
    const authResponse = handleAuthError(error);
    if (authResponse) return authResponse;

    console.error('GET bills error:', error);
    return NextResponse.json(
      { error: 'Failed to load bills' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole('ADMIN', 'RECEPTIONIST');

    const body = await request.json();
    const items = Array.isArray(body.items) ? (body.items as BillItemInput[]) : [];

    if (!body.patientId || items.length === 0) {
      return NextResponse.json(
        { error: 'Patient and at least one bill item are required' },
        { status: 400 }
      );
    }

    const totalAmount = items.reduce(
      (sum: number, item: BillItemInput) => sum + Number(item.totalPrice),
      0
    );
    const paidAmount = Number(body.paidAmount) || 0;

    const bill = await retryOnUniqueConflict(
      () =>
        prisma.bill.create({
          data: {
            patientId: body.patientId,
            billNumber: generateBillNumber(),
            totalAmount,
            paidAmount,
            status: paidAmount >= totalAmount ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'UNPAID',
            notes: body.notes || null,
            items: {
              create: items.map((item: BillItemInput) => ({
                description: item.description,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unitPrice),
                totalPrice: Number(item.totalPrice),
                treatmentId: item.treatmentId || null,
              })),
            },
          },
          include: {
            patient: {
              select: {
                firstName: true,
                lastName: true,
                fileNumber: true,
              },
            },
            items: true,
          },
        }),
      'billNumber'
    );

    return NextResponse.json({ bill }, { status: 201 });
  } catch (error: unknown) {
    const authResponse = handleAuthError(error);
    if (authResponse) return authResponse;

    console.error('POST bill error:', error);
    return NextResponse.json(
      { error: 'Failed to create bill' },
      { status: 500 }
    );
  }
}
