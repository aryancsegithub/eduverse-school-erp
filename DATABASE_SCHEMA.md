# EDUVERSE AI — Database Schema Design

Database: **PostgreSQL 16+** with **`pgvector`** extension (gracefully optional if vector extension is not enabled locally—JSONB embedding fallback supported for dev).
ORM: **Prisma**.

---

## 1. Core Multi-Tenancy, Identity & RBAC

| Entity | Key Fields & Purpose |
| :--- | :--- |
| `School` | `id`, `name`, `slug`, `logoUrl`, `primaryColor`, `board` (CBSE/ICSE/State), `address`, `phone`, `email`, `status` (`ACTIVE`/`SUSPENDED`), `config` (JSONB), `websiteConfig` (JSONB) |
| `SubscriptionPlan` | `id`, `name`, `code`, `monthlyPrice`, `annualPrice`, `maxStudents`, `aiTokenLimit`, `features` (JSONB) |
| `Subscription` | `id`, `schoolId`, `planId`, `status`, `currentPeriodStart`, `currentPeriodEnd`, `gatewayRef` |
| `User` | `id`, `email`, `phone`, `passwordHash`, `fullName`, `avatarUrl`, `isSuperAdmin`, `mfaEnabled`, `mfaSecret`, `locale` (`en`/`hi`), `isActive`, `lastLoginAt` |
| `Role` | `id`, `schoolId` (nullable for system roles), `name`, `code`, `description` |
| `Permission` | `id`, `code` (e.g. `students:read`, `finance:collect`), `module`, `description` |
| `RolePermission` | `roleId`, `permissionId` |
| `UserSchoolMembership` | `id`, `userId`, `schoolId`, `roleId`, `status` (unique `[userId, schoolId]`) |
| `Session` | `id`, `userId`, `tokenHash`, `expiresAt`, `ipAddress`, `userAgent` |
| `OtpToken` | `id`, `userId`, `target`, `codeHash`, `purpose`, `expiresAt`, `consumedAt` |
| `AuditLog` | `id`, `schoolId`, `userId`, `action`, `entityType`, `entityId`, `metadata` (JSONB), `ipAddress`, `createdAt` |

---

## 2. Academic Structure & Student Information System (SIS)

| Entity | Key Fields & Purpose |
| :--- | :--- |
| `AcademicYear` | `id`, `schoolId`, `name` (`2026-27`), `startDate`, `endDate`, `isCurrent` |
| `ClassLevel` | `id`, `schoolId`, `name` (`Grade 1`..`Grade 12`, `Nursery`), `numericOrder` |
| `Section` | `id`, `schoolId`, `classLevelId`, `name` (`A`, `B`), `capacity`, `classTeacherId` |
| `Subject` | `id`, `schoolId`, `name`, `code`, `classLevelId`, `isElective` |
| `AdmissionApplication` | `id`, `schoolId`, `applicationNo`, `applicantName`, `dob`, `gender`, `guardianName`, `guardianPhone`, `guardianEmail`, `targetClassId`, `documents` (JSONB), `status` (`ENQUIRY`/`SUBMITTED`/`UNDER_REVIEW`/`APPROVED`/`REJECTED`/`ENROLLED`), `reviewedById` |
| `Student` | `id`, `schoolId`, `userId`, `admissionNo`, `rollNo`, `academicYearId`, `classLevelId`, `sectionId`, `dob`, `gender`, `bloodGroup`, `address`, `emergencyContact`, `status` (`ACTIVE`/`TRANSFERRED`/`ALUMNI`), `qrCodeToken` |
| `ParentProfile` | `id`, `schoolId`, `userId`, `occupation`, `address` |
| `ParentStudentLink` | `id`, `schoolId`, `parentId`, `studentId`, `relationship`, `isPrimary` |
| `TeacherProfile` | `id`, `schoolId`, `userId`, `employeeCode`, `qualification`, `specialization`, `joiningDate` |
| `StaffProfile` | `id`, `schoolId`, `userId`, `employeeCode`, `department`, `designation`, `joiningDate`, `baseSalary` |
| `Certificate` | `id`, `schoolId`, `studentId`, `type` (`BONAFIDE`/`TC`/`MERIT`), `certificateNo`, `issuedAt`, `verificationCode`, `payload` (JSONB) |

---

## 3. Attendance, Timetable, LMS & Examinations

| Entity | Key Fields & Purpose |
| :--- | :--- |
| `AttendanceRecord` | `id`, `schoolId`, `academicYearId`, `date`, `studentId` (nullable), `staffUserId` (nullable), `sectionId`, `status` (`PRESENT`/`ABSENT`/`LATE`/`HALF_DAY`), `source` (`MANUAL`/`QR`/`BIOMETRIC`), `markedById` |
| `LeaveRequest` | `id`, `schoolId`, `applicantUserId`, `studentId` (nullable), `fromDate`, `toDate`, `reason`, `status` (`PENDING`/`APPROVED`/`REJECTED`), `approvedById` |
| `TimetableSlot` | `id`, `schoolId`, `academicYearId`, `sectionId`, `subjectId`, `teacherId`, `dayOfWeek`, `startTime`, `endTime`, `room` |
| `LessonPlan` | `id`, `schoolId`, `subjectId`, `classLevelId`, `teacherId`, `title`, `objectives`, `content`, `status`, `scheduledDate` |
| `Assignment` | `id`, `schoolId`, `sectionId`, `subjectId`, `teacherId`, `title`, `description`, `type` (`HOMEWORK`/`ASSIGNMENT`), `dueDate`, `maxMarks`, `attachmentUrl` |
| `AssignmentSubmission` | `id`, `schoolId`, `assignmentId`, `studentId`, `content`, `fileUrl`, `submittedAt`, `marksObtained`, `feedback`, `gradedById` |
| `Examination` | `id`, `schoolId`, `academicYearId`, `name` (`Mid-Term`, `Finals`), `startDate`, `endDate`, `isPublished` |
| `ExamSchedule` | `id`, `schoolId`, `examinationId`, `classLevelId`, `subjectId`, `examDate`, `maxMarks`, `passingMarks`, `durationMins` |
| `QuestionBankItem` | `id`, `schoolId`, `subjectId`, `classLevelId`, `type` (`MCQ`/`SHORT`/`LONG`), `prompt`, `options` (JSONB), `correctAnswer`, `marks`, `difficulty` |
| `ExamMark` | `id`, `schoolId`, `examScheduleId`, `studentId`, `marksObtained`, `grade`, `remarks`, `enteredById` |
| `ReportCard` | `id`, `schoolId`, `examinationId`, `studentId`, `totalMarks`, `percentage`, `grade`, `rank`, `publishedAt`, `summary` (JSONB) |
| `LearningMaterial` | `id`, `schoolId`, `subjectId`, `classLevelId`, `title`, `type` (`PDF`/`VIDEO`/`NOTES`), `fileUrl`, `uploadedById` |
| `StudentBadge` | `id`, `schoolId`, `studentId`, `badgeCode`, `title`, `points`, `awardedAt` |

---

## 4. Finance, Communication, HR & Operations

| Entity | Key Fields & Purpose |
| :--- | :--- |
| `FeeCategory` | `id`, `schoolId`, `name` (`Tuition`, `Transport`, `Lab`), `description` |
| `FeeStructure` | `id`, `schoolId`, `academicYearId`, `classLevelId`, `feeCategoryId`, `amount`, `frequency` (`MONTHLY`/`QUARTERLY`/`ANNUAL`) |
| `FeeInvoice` | `id`, `schoolId`, `studentId`, `invoiceNo`, `dueDate`, `subtotal`, `discount`, `fine`, `totalAmount`, `paidAmount`, `status` (`UNPAID`/`PARTIAL`/`PAID`/`OVERDUE`) |
| `FeePayment` | `id`, `schoolId`, `invoiceId`, `amount`, `method` (`CASH`/`RAZORPAY`/`STRIPE`/`UPI`), `gatewayOrderId`, `gatewayPaymentId`, `verified`, `receiptNo`, `paidAt` |
| `Expense` | `id`, `schoolId`, `category`, `title`, `amount`, `expenseDate`, `vendor`, `recordedById` |
| `Announcement` | `id`, `schoolId`, `title`, `body`, `targetRoles` (JSONB), `publishedById`, `publishedAt` |
| `Message` | `id`, `schoolId`, `senderId`, `recipientId`, `subject`, `body`, `readAt`, `createdAt` |
| `Notification` | `id`, `schoolId`, `userId`, `title`, `body`, `channel`, `isRead`, `link`, `createdAt` |
| `PTAppointment` | `id`, `schoolId`, `parentId`, `teacherId`, `studentId`, `scheduledAt`, `status`, `notes` |
| `Vehicle` / `TransportRoute` / `StudentTransport` | Fleet, routes, stops, GPS adapter token, student route assignment |
| `LibraryBook` / `LibraryTransaction` | Catalog, ISBN, copies, issue/return, late fines |
| `InventoryItem` / `VisitorLog` / `MedicalRecord` / `SchoolEvent` / `MaintenanceTicket` / `SupportTicket` | Full operational tracking |
| `PayrollRun` / `PayrollSlip` | Monthly staff salary calculation, deductions, and disbursement records |

---

## 5. AI Products, RAG, Labs & Home Tutor Marketplace

| Entity | Key Fields & Purpose |
| :--- | :--- |
| `AIDocument` | `id`, `schoolId` (nullable for global NCERT), `subjectId`, `classLevelId`, `title`, `sourceUrl`, `status` (`PENDING`/`INDEXED`/`FAILED`) |
| `AIDocumentChunk` | `id`, `documentId`, `schoolId`, `chunkIndex`, `content`, `embeddingJson` (JSONB) + optional `pgvector` column |
| `AIConversation` | `id`, `schoolId`, `userId`, `product` (`TUTOR`/`PRINCIPAL_AI`/`TEACHER_COPILOT`/`PARENT_AI`/`KIDS`), `title`, `metadata` (JSONB) |
| `AIMessage` | `id`, `conversationId`, `role` (`USER`/`ASSISTANT`), `content`, `citations` (JSONB), `createdAt` |
| `AIUsage` | `id`, `schoolId`, `userId`, `provider`, `model`, `feature`, `promptTokens`, `completionTokens`, `estimatedCostUsd`, `createdAt` |
| `SmartClassSession` | `id`, `schoolId`, `sectionId`, `subjectId`, `teacherId`, `title`, `status` (`SCHEDULED`/`LIVE`/`ENDED`), `whiteboardState` (JSONB), `aiSummary` |
| `SmartClassPoll` | `id`, `sessionId`, `question`, `options` (JSONB), `responses` (JSONB) |
| `VirtualLabExperiment` | `id`, `schoolId` (nullable for built-in NCERT), `subject`, `classLevel`, `slug`, `title`, `simulationType`, `instructions` (JSONB) |
| `LabSubmission` | `id`, `schoolId`, `experimentId`, `studentId`, `observations` (JSONB), `reportText`, `marks`, `feedback`, `gradedById` |
| `KidsProgress` | `id`, `schoolId`, `studentId`, `activityType` (`TRACING`/`PHONICS`/`MATH`/`STORY`), `itemKey`, `score`, `completedAt` |
| `TutorProfile` | `id`, `userId`, `bio`, `subjects` (JSONB), `classes` (JSONB), `city`, `hourlyRate`, `isVerified`, `ratingAvg` |
| `TutorBooking` | `id`, `tutorId`, `parentUserId`, `studentName`, `subject`, `scheduledAt`, `durationMins`, `status` (`PENDING`/`CONFIRMED`/`COMPLETED`/`CANCELLED`), `amount`, `reviewRating`, `reviewText` |
| `BackgroundJob` | `id`, `schoolId`, `type`, `payload` (JSONB), `status` (`QUEUED`/`PROCESSING`/`COMPLETED`/`FAILED`), `progress`, `result` (JSONB), `error` |

---

## 6. Indexing & Cascading Rules

- Composite indexes on `(schoolId, createdAt)`, `(schoolId, status)`, `(schoolId, academicYearId, classLevelId, sectionId)`, `(schoolId, studentId, date)`.
- Financial tables (`FeeInvoice`, `FeePayment`, `Expense`) use `onDelete: Restrict` to preserve accounting integrity and run inside `prisma.$transaction`.
- Every tenant table enforces `schoolId` foreign key to `School(id)`.
