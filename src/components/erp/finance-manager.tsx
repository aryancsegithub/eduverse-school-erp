"use client";

import React, { useEffect, useState } from "react";
import { Plus, Receipt, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StudentOption {
  id: string;
  admissionNo: string;
  user: { fullName: string };
}

export function FinanceManager({
  students,
  canWrite,
}: {
  students: StudentOption[];
  canWrite: boolean;
}) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    studentId: students[0]?.id ?? "",
    title: "Q4 Tuition Fee",
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    subtotal: 15000,
    discount: 0,
  });

  const load = async () => {
    const [invRes, expRes] = await Promise.all([
      fetch("/api/v1/finance/invoices"),
      fetch("/api/v1/finance/expenses"),
    ]);
    if (invRes.ok) setInvoices((await invRes.json()).invoices ?? []);
    if (expRes.ok) setExpenses((await expRes.json()).expenses ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const createInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/v1/finance/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        subtotal: Number(form.subtotal),
        discount: Number(form.discount),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Created Invoice ${data.invoice.invoiceNo}`);
      load();
    } else {
      setMsg(data?.error?.message ?? "Failed to create invoice");
    }
  };

  const recordCashPayment = async (invoiceId: string, amount: number) => {
    setMsg(null);
    const res = await fetch("/api/v1/finance/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId, amount, method: "CASH" }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Payment recorded! Receipt: ${data.payment.receiptNo}`);
      load();
    } else {
      setMsg(data?.error?.message ?? "Payment failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Fees, Invoices & Finance</h2>
        <p className="text-sm text-slate-500">
          Transactional fee invoicing, verified payment receipts, and expense tracking.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 text-sm">
          {msg}
        </div>
      )}

      {canWrite && (
        <Card>
          <CardHeader>
            <CardTitle>Generate Fee Invoice</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createInvoice} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <select
                className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.user.fullName} ({s.admissionNo})
                  </option>
                ))}
              </select>
              <Input
                placeholder="Invoice Title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Amount (INR)"
                required
                value={form.subtotal}
                onChange={(e) => setForm({ ...form, subtotal: Number(e.target.value) })}
              />
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
              <Button type="submit">
                <Plus className="h-4 w-4" />
                Generate Invoice
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Fee Invoices ({invoices.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                <th className="py-2 pr-4">Invoice No</th>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Total / Paid</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action / Receipt</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const balance = inv.totalAmount - inv.paidAmount;
                return (
                  <tr key={inv.id} className="border-b border-slate-100 dark:border-slate-800/60">
                    <td className="py-2.5 pr-4 font-mono text-xs">{inv.invoiceNo}</td>
                    <td className="py-2.5 pr-4 font-medium">{inv.student?.user?.fullName}</td>
                    <td className="py-2.5 pr-4">{inv.title}</td>
                    <td className="py-2.5 pr-4">
                      ₹{inv.totalAmount.toLocaleString("en-IN")} / ₹
                      {inv.paidAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge variant={inv.status === "PAID" ? "success" : "warning"}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="py-2.5">
                      {balance > 0 && canWrite ? (
                        <Button
                          size="sm"
                          onClick={() => recordCashPayment(inv.id, balance)}
                        >
                          <IndianRupee className="h-3.5 w-3.5" />
                          Collect ₹{balance.toLocaleString("en-IN")}
                        </Button>
                      ) : inv.payments?.length ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-mono">
                          <Receipt className="h-3.5 w-3.5" />
                          {inv.payments[0].receiptNo}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Online gateway ready</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {expenses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent School Expenses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {expenses.map((ex) => (
              <div key={ex.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span>{ex.title} ({ex.category})</span>
                <span className="font-semibold">₹{ex.amount.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
