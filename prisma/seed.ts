import { PrismaClient, RoleCode } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding EDUVERSE AI database...");

  const demoPasswordHash = await bcrypt.hash("Demo@1234", 10);

  // 1. Subscription Plans
  const starterPlan = await prisma.subscriptionPlan.upsert({
    where: { code: "STARTER" },
    update: {},
    create: {
      code: "STARTER",
      name: "Starter Campus",
      description: "Core School ERP + LMS for growing schools",
      monthlyPrice: 9999,
      annualPrice: 99990,
      maxStudents: 500,
      aiTokenLimit: 500000,
      features: ["ERP Core", "Attendance", "Fees", "Parent Portal"],
    },
  });

  const proPlan = await prisma.subscriptionPlan.upsert({
    where: { code: "PRO_AI" },
    update: {},
    create: {
      code: "PRO_AI",
      name: "Eduverse Pro AI",
      description: "Full ERP + LMS + AI Tutor + Smart Classroom + Virtual Labs",
      monthlyPrice: 24999,
      annualPrice: 249990,
      maxStudents: 2500,
      aiTokenLimit: 5000000,
      features: [
        "All ERP Modules",
        "AI Tutor (RAG)",
        "AI Smart Classroom",
        "AI Kids Studio",
        "Virtual Science Labs",
        "Principal & Teacher AI",
      ],
    },
  });

  // 2. Demo Schools (2 schools for multi-tenant isolation)
  const sunriseSchool = await prisma.school.upsert({
    where: { slug: "sunrise-valley" },
    update: {},
    create: {
      name: "Sunrise Valley Public School (Demo)",
      slug: "sunrise-valley",
      code: "SVPS-001",
      board: "CBSE",
      primaryColor: "#2563eb",
      accentColor: "#0f172a",
      address: "Sector 14, Knowledge Park",
      city: "Gurugram",
      state: "Haryana",
      phone: "+91-124-4001200",
      email: "office@sunrise.eduverse.ai",
      status: "ACTIVE",
      config: {
        currency: "INR",
        timezone: "Asia/Kolkata",
        demoBanner: true,
      },
    },
  });

  const oakridgeSchool = await prisma.school.upsert({
    where: { slug: "oakridge-intl" },
    update: {},
    create: {
      name: "Oakridge International Academy (Demo Tenant 2)",
      slug: "oakridge-intl",
      code: "OIA-002",
      board: "ICSE",
      primaryColor: "#059669",
      accentColor: "#064e3b",
      address: "42 Park Avenue",
      city: "Bengaluru",
      state: "Karnataka",
      phone: "+91-80-4009900",
      email: "office@oakridge.eduverse.ai",
      status: "ACTIVE",
    },
  });

  // Subscriptions
  const existingSub = await prisma.subscription.findFirst({
    where: { schoolId: sunriseSchool.id },
  });
  if (!existingSub) {
    await prisma.subscription.create({
      data: {
        schoolId: sunriseSchool.id,
        planId: proPlan.id,
        status: "ACTIVE",
        currentPeriodStart: new Date("2026-04-01"),
        currentPeriodEnd: new Date("2027-03-31"),
      },
    });
  }

  const existingSub2 = await prisma.subscription.findFirst({
    where: { schoolId: oakridgeSchool.id },
  });
  if (!existingSub2) {
    await prisma.subscription.create({
      data: {
        schoolId: oakridgeSchool.id,
        planId: starterPlan.id,
        status: "TRIALING",
        currentPeriodStart: new Date("2026-04-01"),
        currentPeriodEnd: new Date("2027-03-31"),
      },
    });
  }

  // 3. School Roles
  const roleCodes: { code: RoleCode; name: string }[] = [
    { code: "PRINCIPAL", name: "Principal" },
    { code: "SCHOOL_ADMIN", name: "School Administrator" },
    { code: "TEACHER", name: "Teacher" },
    { code: "STUDENT", name: "Student" },
    { code: "PARENT", name: "Parent" },
  ];

  const sunriseRoles: Record<string, string> = {};
  for (const r of roleCodes) {
    const role = await prisma.role.upsert({
      where: {
        schoolId_code: { schoolId: sunriseSchool.id, code: r.code },
      },
      update: {},
      create: {
        schoolId: sunriseSchool.id,
        code: r.code,
        name: r.name,
      },
    });
    sunriseRoles[r.code] = role.id;
  }

  // 4. Demo Users
  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@eduverse.ai" },
    update: {},
    create: {
      email: "superadmin@eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Platform Super Admin (Demo)",
      isSuperAdmin: true,
      isDemo: true,
    },
  });

  const principalUser = await prisma.user.upsert({
    where: { email: "principal@sunrise.eduverse.ai" },
    update: {},
    create: {
      email: "principal@sunrise.eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Dr. Meera Deshmukh (Demo Principal)",
      isDemo: true,
    },
  });

  const teacherUser = await prisma.user.upsert({
    where: { email: "ananya.teacher@sunrise.eduverse.ai" },
    update: {},
    create: {
      email: "ananya.teacher@sunrise.eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Ananya Sharma (Demo Teacher)",
      isDemo: true,
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: "aarav.student@sunrise.eduverse.ai" },
    update: {},
    create: {
      email: "aarav.student@sunrise.eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Aarav Verma (Demo Student)",
      isDemo: true,
    },
  });

  const studentUser2 = await prisma.user.upsert({
    where: { email: "diya.student@sunrise.eduverse.ai" },
    update: {},
    create: {
      email: "diya.student@sunrise.eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Diya Verma (Demo Kids Student)",
      isDemo: true,
    },
  });

  const parentUser = await prisma.user.upsert({
    where: { email: "rajesh.parent@sunrise.eduverse.ai" },
    update: {},
    create: {
      email: "rajesh.parent@sunrise.eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Rajesh Verma (Demo Parent)",
      isDemo: true,
    },
  });

  const tutorUser = await prisma.user.upsert({
    where: { email: "vikram.tutor@eduverse.ai" },
    update: {},
    create: {
      email: "vikram.tutor@eduverse.ai",
      passwordHash: demoPasswordHash,
      fullName: "Vikram Nair (Demo Home Tutor)",
      isDemo: true,
    },
  });

  // Memberships
  const memberships: { userId: string; roleCode: RoleCode }[] = [
    { userId: principalUser.id, roleCode: "PRINCIPAL" },
    { userId: teacherUser.id, roleCode: "TEACHER" },
    { userId: studentUser.id, roleCode: "STUDENT" },
    { userId: studentUser2.id, roleCode: "STUDENT" },
    { userId: parentUser.id, roleCode: "PARENT" },
  ];

  for (const m of memberships) {
    await prisma.userSchoolMembership.upsert({
      where: {
        userId_schoolId: { userId: m.userId, schoolId: sunriseSchool.id },
      },
      update: {},
      create: {
        userId: m.userId,
        schoolId: sunriseSchool.id,
        roleId: sunriseRoles[m.roleCode]!,
      },
    });
  }

  // 5. Academic Year, Classes, Sections, Subjects
  const ay = await prisma.academicYear.upsert({
    where: {
      schoolId_name: { schoolId: sunriseSchool.id, name: "2026-27" },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      name: "2026-27",
      startDate: new Date("2026-04-01"),
      endDate: new Date("2027-03-31"),
      isCurrent: true,
    },
  });

  const grade1 = await prisma.classLevel.upsert({
    where: {
      schoolId_name: { schoolId: sunriseSchool.id, name: "Grade 1" },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      name: "Grade 1",
      numericOrder: 1,
    },
  });

  const grade10 = await prisma.classLevel.upsert({
    where: {
      schoolId_name: { schoolId: sunriseSchool.id, name: "Grade 10" },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      name: "Grade 10",
      numericOrder: 10,
    },
  });

  const sec1A = await prisma.section.upsert({
    where: {
      schoolId_classLevelId_name: {
        schoolId: sunriseSchool.id,
        classLevelId: grade1.id,
        name: "A",
      },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      classLevelId: grade1.id,
      name: "A",
      capacity: 30,
    },
  });

  const sec10A = await prisma.section.upsert({
    where: {
      schoolId_classLevelId_name: {
        schoolId: sunriseSchool.id,
        classLevelId: grade10.id,
        name: "A",
      },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      classLevelId: grade10.id,
      name: "A",
      capacity: 40,
    },
  });

  const mathSub = await prisma.subject.upsert({
    where: {
      schoolId_classLevelId_code: {
        schoolId: sunriseSchool.id,
        classLevelId: grade10.id,
        code: "MATH-10",
      },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      classLevelId: grade10.id,
      name: "Mathematics",
      code: "MATH-10",
    },
  });

  const sciSub = await prisma.subject.upsert({
    where: {
      schoolId_classLevelId_code: {
        schoolId: sunriseSchool.id,
        classLevelId: grade10.id,
        code: "SCI-10",
      },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      classLevelId: grade10.id,
      name: "Science",
      code: "SCI-10",
    },
  });

  // 6. Profiles (Teacher, Students, Parent, Home Tutor)
  const teacherProfile = await prisma.teacherProfile.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      userId: teacherUser.id,
      employeeCode: "TCH-101",
      qualification: "M.Sc. Mathematics, B.Ed.",
      specialization: "Mathematics & Physics",
    },
  });

  const student1 = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      userId: studentUser.id,
      admissionNo: "SVPS-2026-001",
      rollNo: "01",
      academicYearId: ay.id,
      classLevelId: grade10.id,
      sectionId: sec10A.id,
      dob: new Date("2011-05-14"),
      gender: "Male",
      bloodGroup: "O+",
      address: "B-12, Palm Grove, Gurugram",
      emergencyContact: "+91-9810011223",
      points: 420,
    },
  });

  const student2 = await prisma.student.upsert({
    where: { userId: studentUser2.id },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      userId: studentUser2.id,
      admissionNo: "SVPS-2026-002",
      rollNo: "02",
      academicYearId: ay.id,
      classLevelId: grade1.id,
      sectionId: sec1A.id,
      dob: new Date("2020-08-22"),
      gender: "Female",
      bloodGroup: "O+",
      address: "B-12, Palm Grove, Gurugram",
      emergencyContact: "+91-9810011223",
      points: 180,
    },
  });

  const parentProfile = await prisma.parentProfile.upsert({
    where: { userId: parentUser.id },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      userId: parentUser.id,
      occupation: "Software Architect",
      address: "B-12, Palm Grove, Gurugram",
    },
  });

  await prisma.parentStudentLink.upsert({
    where: {
      parentId_studentId: { parentId: parentProfile.id, studentId: student1.id },
    },
    update: {},
    create: {
      parentId: parentProfile.id,
      studentId: student1.id,
      relationship: "Father",
      isPrimary: true,
    },
  });

  await prisma.parentStudentLink.upsert({
    where: {
      parentId_studentId: { parentId: parentProfile.id, studentId: student2.id },
    },
    update: {},
    create: {
      parentId: parentProfile.id,
      studentId: student2.id,
      relationship: "Father",
      isPrimary: true,
    },
  });

  await prisma.tutorProfile.upsert({
    where: { userId: tutorUser.id },
    update: {},
    create: {
      userId: tutorUser.id,
      bio: "IIT Delhi alumnus with 8+ years of CBSE/ICSE Mathematics & Physics coaching experience.",
      subjects: ["Mathematics", "Physics", "Science"],
      classes: ["Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"],
      city: "Gurugram",
      hourlyRate: 800,
      isVerified: true,
      ratingAvg: 4.9,
      reviewCount: 24,
    },
  });

  // 7. Sample ERP & LMS Records (Attendance, Homework, Fee Invoice, Announcement, Virtual Labs)
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  await prisma.attendanceRecord.upsert({
    where: {
      schoolId_date_studentId: {
        schoolId: sunriseSchool.id,
        date: today,
        studentId: student1.id,
      },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      academicYearId: ay.id,
      date: today,
      studentId: student1.id,
      sectionId: sec10A.id,
      status: "PRESENT",
      source: "MANUAL",
      markedById: teacherUser.id,
    },
  });

  const existingAssignment = await prisma.assignment.findFirst({
    where: { schoolId: sunriseSchool.id },
  });
  if (!existingAssignment) {
    await prisma.assignment.create({
      data: {
        schoolId: sunriseSchool.id,
        sectionId: sec10A.id,
        subjectId: mathSub.id,
        teacherId: teacherProfile.id,
        title: "Quadratic Equations — Practice Set 4.2",
        description:
          "Solve questions 1 to 10 using factorization and the quadratic formula. Show all intermediate steps.",
        type: "HOMEWORK",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        maxMarks: 20,
      },
    });
  }

  await prisma.feeInvoice.upsert({
    where: {
      schoolId_invoiceNo: {
        schoolId: sunriseSchool.id,
        invoiceNo: "INV-2026-0001",
      },
    },
    update: {},
    create: {
      schoolId: sunriseSchool.id,
      studentId: student1.id,
      invoiceNo: "INV-2026-0001",
      title: "Q3 Tuition & Smart Lab Fee (2026-27)",
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      subtotal: 18500,
      discount: 1000,
      fine: 0,
      totalAmount: 17500,
      paidAmount: 0,
      status: "UNPAID",
    },
  });

  const existingAnnouncement = await prisma.announcement.findFirst({
    where: { schoolId: sunriseSchool.id },
  });
  if (!existingAnnouncement) {
    await prisma.announcement.create({
      data: {
        schoolId: sunriseSchool.id,
        title: "Annual Science & AI Innovation Fair — Next Friday",
        body: "Parents and students are invited to showcase NCERT AI Labs projects in the Main Auditorium at 10:00 AM.",
        publishedById: principalUser.id,
      },
    });
  }

  // 8. Built-in Virtual Lab Experiments
  const labs = [
    {
      slug: "ohms-law-circuit",
      title: "Verification of Ohm's Law (V = I × R)",
      subject: "Physics",
      classLevel: "Grade 10",
      simulationType: "OHMS_LAW",
      instructions: [
        "Adjust the battery voltage slider from 2V to 12V.",
        "Set the resistor value (Ω) and observe the ammeter current (I).",
        "Record at least 4 (V, I) pairs and verify that V/I remains constant.",
      ],
    },
    {
      slug: "acid-base-ph-titration",
      title: "Acid-Base pH & Indicator Simulation",
      subject: "Chemistry",
      classLevel: "Grade 10",
      simulationType: "TITRATION",
      instructions: [
        "Add NaOH base drops to 25ml HCl solution.",
        "Watch the pH meter and phenolphthalein indicator color transition.",
        "Identify the equivalence point around pH 7.0.",
      ],
    },
    {
      slug: "photosynthesis-light-rate",
      title: "Rate of Photosynthesis vs Light & CO2",
      subject: "Biology",
      classLevel: "Grade 10",
      simulationType: "PHOTOSYNTHESIS",
      instructions: [
        "Vary light intensity and CO2 concentration.",
        "Count oxygen bubbles released per minute.",
        "Determine the limiting factor at high light intensity.",
      ],
    },
  ];

  for (const lab of labs) {
    await prisma.virtualLabExperiment.upsert({
      where: { slug: lab.slug },
      update: {},
      create: lab,
    });
  }

  // 9. Sample Curriculum RAG Document
  const existingDoc = await prisma.aIDocument.findFirst({
    where: { schoolId: sunriseSchool.id },
  });
  if (!existingDoc) {
    const doc = await prisma.aIDocument.create({
      data: {
        schoolId: sunriseSchool.id,
        classLevelId: grade10.id,
        subjectId: sciSub.id,
        title: "CBSE Class 10 Science — Chapter 12: Electricity (Ohm's Law)",
        content:
          "Ohm's Law states that the electric current flowing through a metallic conductor is directly proportional to the potential difference V across its ends, provided its temperature remains constant: V = I * R. The SI unit of resistance is the Ohm (Ω).",
        status: "INDEXED",
      },
    });

    await prisma.aIDocumentChunk.create({
      data: {
        documentId: doc.id,
        chunkIndex: 0,
        content: doc.content,
      },
    });
  }

  console.log("Seed completed successfully! SuperAdmin:", superAdmin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
