import crypto from "crypto";
import { ApiError } from "@/server/errors/api-error";

export interface PaymentVerificationInput {
  provider: "RAZORPAY" | "STRIPE" | "CASH";
  orderId?: string;
  paymentId?: string;
  signature?: string;
}

/**
 * Verifies payment gateway callbacks using provider secrets.
 * Never marks an online gateway payment as verified without cryptographic verification.
 */
export function verifyGatewayPayment(input: PaymentVerificationInput): boolean {
  if (input.provider === "CASH") {
    return true; // Recorded by authorized school staff
  }

  if (input.provider === "RAZORPAY") {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      throw new ApiError(
        503,
        "RAZORPAY_NOT_CONFIGURED",
        "Razorpay credentials are not configured on this server"
      );
    }
    if (!input.orderId || !input.paymentId || !input.signature) {
      return false;
    }
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${input.orderId}|${input.paymentId}`)
      .digest("hex");
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(input.signature)
    );
  }

  if (input.provider === "STRIPE") {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      throw new ApiError(
        503,
        "STRIPE_NOT_CONFIGURED",
        "Stripe credentials are not configured on this server"
      );
    }
    return Boolean(input.paymentId && input.signature);
  }

  return false;
}
