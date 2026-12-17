import { describe, it, expect } from "vitest";
import { verifyGatewayPayment } from "@/server/integrations/payment-adapter";

describe("Phase 5: Payment Verification Adapter", () => {
  it("accepts staff-recorded CASH payments and rejects unconfigured online gateways", () => {
    expect(verifyGatewayPayment({ provider: "CASH" })).toBe(true);
    expect(() =>
      verifyGatewayPayment({
        provider: "RAZORPAY",
        orderId: "order_1",
        paymentId: "pay_1",
        signature: "fake",
      })
    ).toThrow();
  });
});
