import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { verifyGatewayPayment } from "@/server/integrations/payment-adapter";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const recordPaymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().int().min(1),
  method: z.enum(["CASH", "RAZORPAY", "STRIPE"]),
  gatewayOrderId: z.string().optional(),
  gatewayPaymentId: z.string().optional(),
  signature: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("finance:read");
    const body = await req.json();
    const data = recordPaymentSchema.parse(body);

    if (data.method === "CASH" && !session.permissions.includes("finance:write")) {
      throw new ApiError(
        403,
        "FORBIDDEN",
        "Only authorized school finance staff can record cash payments"
      );
    }

    const verified = verifyGatewayPayment({
      provider: data.method,
      orderId: data.gatewayOrderId,
      paymentId: data.gatewayPaymentId,
      signature: data.signature,
    });

    if (!verified) {
      throw new ApiError(400, "PAYMENT_VERIFICATION_FAILED", "Invalid payment signature");
    }

    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.feeInvoice.findFirst({
        where: { id: data.invoiceId, schoolId: session.schoolId },
      });
      if (!invoice) {
        throw new ApiError(404, "INVOICE_NOT_FOUND", "Fee invoice not found");
      }

      const remaining = invoice.totalAmount - invoice.paidAmount;
      if (data.amount > remaining) {
        throw new ApiError(400, "OVERPAYMENT", "Payment exceeds remaining balance");
      }

      const count = await tx.feePayment.count({
        where: { schoolId: session.schoolId },
      });
      const receiptNo = `RCP-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

      const payment = await tx.feePayment.create({
        data: {
          schoolId: session.schoolId,
          invoiceId: invoice.id,
          amount: data.amount,
          method: data.method,
          gatewayOrderId: data.gatewayOrderId ?? null,
          gatewayPaymentId: data.gatewayPaymentId ?? null,
          verified: true,
          receiptNo,
        },
      });

      const newPaid = invoice.paidAmount + data.amount;
      const newStatus = newPaid >= invoice.totalAmount ? "PAID" : "PARTIAL";

      const updatedInvoice = await tx.feeInvoice.update({
        where: { id: invoice.id },
        data: { paidAmount: newPaid, status: newStatus },
      });

      return { payment, invoice: updatedInvoice };
    });

    await recordAuditLog({
      schoolId: session.schoolId,
      userId: session.userId,
      action: "FEE_PAYMENT_RECORDED",
      entityType: "FeePayment",
      entityId: result.payment.id,
      metadata: { receiptNo: result.payment.receiptNo, amount: data.amount },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
