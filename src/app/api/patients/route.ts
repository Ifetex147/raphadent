import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma, retryOnUniqueConflict } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { generateFileNumber } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '25', 10) || 25));
    const q = (searchParams.get('q') || '').trim();

    const where: Prisma.PatientWhereInput = q
      ? {
          OR: [
            { firstName: { contains: q, mode: 'insensitive' } },
            { lastName: { contains: q, mode: 'insensitive' } },
            { fileNumber: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {};

    const [total, patients] = await Promise.all([
      prisma.patient.count({ where }),
      prisma.patient.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          fileNumber: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          gender: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      patients,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('GET patients error:', error);
    return NextResponse.json(
      { error: 'Failed to load patients' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();

    if (!body.firstName?.trim() || !body.lastName?.trim() || !body.phone?.trim()) {
      return NextResponse.json(
        { error: 'Surname, other names, and phone number are required' },
        { status: 400 }
      );
    }

    const patient = await retryOnUniqueConflict(
      () =>
        prisma.patient.create({
          data: {
            fileNumber: generateFileNumber(),
            firstName: body.firstName.trim(),
            lastName: body.lastName.trim(),
            email: body.email || null,
            phone: body.phone.trim(),
            dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
            gender: body.gender || null,
            address: body.address || null,
            occupation: body.occupation || null,
            emergencyName: body.emergencyName || null,
            emergencyPhone: body.emergencyPhone || null,
            medicalHistory: body.medicalHistory || null,
            allergies: body.allergies || null,
            medications: body.medications || null,
            bloodGroup: body.bloodGroup || null,
          },
        }),
      'fileNumber'
    );

    return NextResponse.json({ patient }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('POST patient error:', error);
    return NextResponse.json(
      { error: 'Failed to create patient' },
      { status: 500 }
    );
  }
}
