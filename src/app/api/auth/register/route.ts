import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@/server/auth/password";
import { createSession, SESSION_COOKIE_NAME } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const registerSchema = z.object({
  role: z.enum(["PRINCIPAL", "STUDENT", "PARENT", "HOME_TUTOR"]),
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  password: z.string().min(8).max(100),
  schoolName: z.string().min(2).max(150).optional(),
  schoolCode: z.string().max(30).optional(),
  city: z.string().max(80).optional(),
  hourlyRate: z.number().int().min(100).max(10000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);
    const email = data.email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, "EMAIL_EXISTS", "An account with this email already exists");
    }

    const passwordHash = await hashPassword(data.password);

    const result = await prisma.$transaction(async (tx) => {
      if (data.role === "HOME_TUTOR") {
        const user = await tx.user.create({
          data: {
            email,
            phone: data.phone ?? null,
            fullName: data.fullName.trim(),
            passwordHash,
            tutorProfile: {
              create: {
                bio: `${data.fullName.trim()} — Registered Home Tutor on EDUVERSE AI.`,
                subjects: ["Mathematics", "Science"],
                classes: ["Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"],
                city: data.city?.trim() || "Gurugram",
                hourlyRate: data.hourlyRate ?? 600,
                isVerified: false,
              },
            },
          },
        });
        return { user, schoolId: null as string | null, schoolName: null as string | null };
      }

      if (data.role === "PRINCIPAL") {
        const schoolName = data.schoolName?.trim() || `${data.fullName.trim()}'s Academy`;
        const slugBase = schoolName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
          .slice(0, 30);
        const suffix = Math.floor(100 + Math.random() * 900);
        const slug = `${slugBase || "school"}-${suffix}`;
        const code = `SCH-${suffix}`;

        const school = await tx.school.create({
          data: {
            name: schoolName,
            slug,
            code,
            board: "CBSE",
            city: data.city?.trim() || null,
            status: "ACTIVE",
          },
        });

        const ay = await tx.academicYear.create({
          data: {
            schoolId: school.id,
            name: "2026-27",
            startDate: new Date("2026-04-01"),
            endDate: new Date("2027-03-31"),
            isCurrent: true,
          },
        });

        const grade10 = await tx.classLevel.create({
          data: { schoolId: school.id, name: "Grade 10", numericOrder: 10 },
        });
        await tx.section.create({
          data: { schoolId: school.id, classLevelId: grade10.id, name: "A", capacity: 40 },
        });

        const roleCodes: { code: RoleCode; name: string }[] = [
          { code: "PRINCIPAL", name: "Principal" },
          { code: "SCHOOL_ADMIN", name: "School Administrator" },
          { code: "TEACHER", name: "Teacher" },
          { code: "STUDENT", name: "Student" },
          { code: "PARENT", name: "Parent" },
        ];
        let principalRoleId = "";
        for (const r of roleCodes) {
          const createdRole = await tx.role.create({
            data: { schoolId: school.id, code: r.code, name: r.name },
          });
          if (r.code === "PRINCIPAL") principalRoleId = createdRole.id;
        }

        const user = await tx.user.create({
          data: {
            email,
            phone: data.phone ?? null,
            fullName: data.fullName.trim(),
            passwordHash,
            memberships: {
              create: { schoolId: school.id, roleId: principalRoleId },
            },
          },
        });

        void ay;
        return { user, schoolId: school.id, schoolName: school.name };
      }

      // STUDENT or PARENT joining an existing school (by code, or default Sunrise Valley demo school)
      const school = data.schoolCode?.trim()
        ? await tx.school.findUnique({ where: { code: data.schoolCode.trim().toUpperCase() } })
        : await tx.school.findFirst({ where: { status: "ACTIVE" }, orderBy: { createdAt: "asc" } });

      if (!school) {
        throw new ApiError(404, "SCHOOL_NOT_FOUND", "No matching active school found for that code");
      }

      const targetRole = await tx.role.upsert({
        where: { schoolId_code: { schoolId: school.id, code: data.role } },
        update: {},
        create: {
          schoolId: school.id,
          code: data.role,
          name: data.role === "STUDENT" ? "Student" : "Parent",
        },
      });

      const user = await tx.user.create({
        data: {
          email,
          phone: data.phone ?? null,
          fullName: data.fullName.trim(),
          passwordHash,
          memberships: {
            create: { schoolId: school.id, roleId: targetRole.id },
          },
        },
      });

      if (data.role === "PARENT") {
        await tx.parentProfile.create({
          data: { schoolId: school.id, userId: user.id },
        });
      } else {
        const ay = await tx.academicYear.findFirst({
          where: { schoolId: school.id, isCurrent: true },
        });
        const section = await tx.section.findFirst({
          where: { schoolId: school.id },
          include: { classLevel: true },
        });
        if (ay && section) {
          const count = await tx.student.count({ where: { schoolId: school.id } });
          await tx.student.create({
            data: {
              schoolId: school.id,
              userId: user.id,
              admissionNo: `STU-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`,
              academicYearId: ay.id,
              classLevelId: section.classLevelId,
              sectionId: section.id,
              dob: new Date("2012-01-01"),
              gender: "Other",
            },
          });
        }
      }

      return { user, schoolId: school.id, schoolName: school.name };
    });

    const { token, expiresAt } = await createSession({
      userId: result.user.id,
      activeSchoolId: result.schoolId,
      ipAddress: req.headers.get("x-forwarded-for") ?? null,
      userAgent: req.headers.get("user-agent") ?? null,
    });

    await recordAuditLog({
      schoolId: result.schoolId,
      userId: result.user.id,
      action: "AUTH_REGISTER",
      entityType: "User",
      entityId: result.user.id,
      metadata: { role: data.role },
    });

    const response = NextResponse.json(
      {
        user: {
          id: result.user.id,
          email: result.user.email,
          fullName: result.user.fullName,
          roleCode: data.role,
          schoolId: result.schoolId,
          schoolName: result.schoolName,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
