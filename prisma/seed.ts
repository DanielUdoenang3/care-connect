import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding CareConnect demo data...');

  // ─── STAFF: 2 Doctors ──────────────────────────────────────────────────────
  const pw = await bcrypt.hash('CareConnect2026!', 10);

  const staffAdaeze = await prisma.staffUser.upsert({
    where: { email: 'adaeze@careconnect.clinic' },
    update: {},
    create: { email: 'adaeze@careconnect.clinic', passwordHash: pw, firstName: 'Adaeze', lastName: 'Okonkwo', role: 'DOCTOR' },
  });

  const staffEmeka = await prisma.staffUser.upsert({
    where: { email: 'emeka@careconnect.clinic' },
    update: {},
    create: { email: 'emeka@careconnect.clinic', passwordHash: pw, firstName: 'Emeka', lastName: 'Nwachukwu', role: 'DOCTOR' },
  });

  // ─── STAFF: Nurse, Admin, Manager ──────────────────────────────────────────
  await prisma.staffUser.upsert({
    where: { email: 'nurse@careconnect.clinic' },
    update: {},
    create: { email: 'nurse@careconnect.clinic', passwordHash: pw, firstName: 'Chioma', lastName: 'Eze', role: 'NURSE' },
  });

  await prisma.staffUser.upsert({
    where: { email: 'admin@careconnect.clinic' },
    update: {},
    create: { email: 'admin@careconnect.clinic', passwordHash: pw, firstName: 'Kemi', lastName: 'Afolabi', role: 'ADMIN' },
  });

  await prisma.staffUser.upsert({
    where: { email: 'manager@careconnect.clinic' },
    update: {},
    create: { email: 'manager@careconnect.clinic', passwordHash: pw, firstName: 'Tunde', lastName: 'Bello', role: 'MANAGER' },
  });

  // ─── DOCTORS ────────────────────────────────────────────────────────────────
  const doctorAdaeze = await prisma.doctor.upsert({
    where: { staffUserId: staffAdaeze.id },
    update: {},
    create: { staffUserId: staffAdaeze.id, specialty: 'General Practice', licenseNumber: 'MDCN-GP-001' },
  });

  const doctorEmeka = await prisma.doctor.upsert({
    where: { staffUserId: staffEmeka.id },
    update: {},
    create: { staffUserId: staffEmeka.id, specialty: 'Pediatrics', licenseNumber: 'MDCN-PED-002' },
  });

  // ─── PATIENTS ───────────────────────────────────────────────────────────────
  const patPw = await bcrypt.hash('Patient2026!', 10);

  const patients = await Promise.all([
    prisma.patient.upsert({ where: { email: 'ijeoma@example.com' }, update: {}, create: { email: 'ijeoma@example.com', passwordHash: patPw, firstName: 'Ijeoma', lastName: 'Chukwu', phone: '+234 803 111 0001', dateOfBirth: new Date('1990-05-14') } }),
    prisma.patient.upsert({ where: { email: 'tolu@example.com' }, update: {}, create: { email: 'tolu@example.com', passwordHash: patPw, firstName: 'Toluwanimi', lastName: 'Nwachukwu', phone: '+234 803 111 0002', dateOfBirth: new Date('1985-11-23') } }),
    prisma.patient.upsert({ where: { email: 'amaka@example.com' }, update: {}, create: { email: 'amaka@example.com', passwordHash: patPw, firstName: 'Amaka', lastName: 'Okafor', phone: '+234 803 111 0003', dateOfBirth: new Date('1995-03-07') } }),
    prisma.patient.upsert({ where: { email: 'segun@example.com' }, update: {}, create: { email: 'segun@example.com', passwordHash: patPw, firstName: 'Segun', lastName: 'Adeyemi', phone: '+234 803 111 0004', dateOfBirth: new Date('1978-09-30') } }),
    prisma.patient.upsert({ where: { email: 'ngozi@example.com' }, update: {}, create: { email: 'ngozi@example.com', passwordHash: patPw, firstName: 'Ngozi', lastName: 'Ibe', phone: '+234 803 111 0005', dateOfBirth: new Date('2000-01-18') } }),
  ]);

  // ─── APPOINTMENTS (today + future + past) ───────────────────────────────────
  const todayDate = new Date(); todayDate.setHours(0, 0, 0, 0);

  function daysFromToday(n: number) {
    const d = new Date(todayDate); d.setDate(d.getDate() + n); return d;
  }

  const apptDefs = [
    // TODAY
    { patientIdx: 0, doctorId: doctorAdaeze.id, date: todayDate, timeSlot: '09:00', status: 'CONFIRMED' as const },
    { patientIdx: 1, doctorId: doctorAdaeze.id, date: todayDate, timeSlot: '10:00', status: 'CONFIRMED' as const },
    { patientIdx: 2, doctorId: doctorEmeka.id, date: todayDate, timeSlot: '09:30', status: 'PENDING' as const },
    { patientIdx: 3, doctorId: doctorEmeka.id, date: todayDate, timeSlot: '11:00', status: 'PENDING' as const },
    // TOMORROW
    { patientIdx: 4, doctorId: doctorAdaeze.id, date: daysFromToday(1), timeSlot: '09:00', status: 'PENDING' as const },
    { patientIdx: 0, doctorId: doctorEmeka.id, date: daysFromToday(1), timeSlot: '10:30', status: 'PENDING' as const },
    // DAY AFTER
    { patientIdx: 1, doctorId: doctorAdaeze.id, date: daysFromToday(2), timeSlot: '14:00', status: 'PENDING' as const },
    // PAST (for history/records)
    { patientIdx: 0, doctorId: doctorAdaeze.id, date: daysFromToday(-7), timeSlot: '09:30', status: 'COMPLETED' as const },
    { patientIdx: 2, doctorId: doctorEmeka.id, date: daysFromToday(-5), timeSlot: '10:00', status: 'COMPLETED' as const },
    { patientIdx: 1, doctorId: doctorAdaeze.id, date: daysFromToday(-3), timeSlot: '11:30', status: 'CANCELLED' as const },
  ];

  const appointments = [];
  for (const def of apptDefs) {
    try {
      const a = await prisma.appointment.upsert({
        where: { doctorId_date_timeSlot: { doctorId: def.doctorId, date: def.date, timeSlot: def.timeSlot } },
        update: { status: def.status },
        create: { patientId: patients[def.patientIdx].id, doctorId: def.doctorId, date: def.date, timeSlot: def.timeSlot, status: def.status },
      });
      appointments.push({ ...def, id: a.id });
    } catch (e) {
      console.log('Appointment skip:', def.timeSlot, def.date);
    }
  }

  // ─── MEDICAL RECORDS (for completed appointments) ───────────────────────────
  const completedAppts = appointments.filter(a => a.status === 'COMPLETED');

  if (completedAppts[0]) {
    await prisma.medicalRecord.upsert({
      where: { appointmentId: completedAppts[0].id },
      update: {},
      create: {
        patientId: patients[0].id,
        appointmentId: completedAppts[0].id,
        diagnosis: 'Seasonal allergic rhinitis',
        prescription: 'Loratadine 10mg once daily for 14 days. Nasal saline rinse twice daily.',
        notes: 'Patient reports sneezing and nasal congestion for 2 weeks. Follow up in 2 weeks if no improvement.',
      },
    });
  }

  if (completedAppts[1]) {
    await prisma.medicalRecord.upsert({
      where: { appointmentId: completedAppts[1].id },
      update: {},
      create: {
        patientId: patients[2].id,
        appointmentId: completedAppts[1].id,
        diagnosis: 'Acute upper respiratory tract infection (common cold)',
        prescription: 'Paracetamol 500mg as needed. Vitamin C 1000mg daily. Adequate rest and hydration.',
        notes: 'Mild pharyngitis noted. No bacterial signs. Expected recovery in 7-10 days.',
      },
    });
  }

  console.log('\n✅ Seed complete! Demo credentials:\n');
  console.log('─── PATIENTS (password: Patient2026!) ───────────────────');
  console.log('  ijeoma@example.com');
  console.log('  tolu@example.com');
  console.log('  amaka@example.com');
  console.log('  segun@example.com');
  console.log('  ngozi@example.com');
  console.log('\n─── STAFF (password: CareConnect2026!) ──────────────────');
  console.log('  adaeze@careconnect.clinic  (DOCTOR — General Practice)');
  console.log('  emeka@careconnect.clinic   (DOCTOR — Pediatrics)');
  console.log('  nurse@careconnect.clinic   (NURSE)');
  console.log('  admin@careconnect.clinic   (ADMIN)');
  console.log('  manager@careconnect.clinic (MANAGER)');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
