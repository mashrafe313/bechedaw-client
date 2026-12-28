"use client";
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { EmptyState, StatCard, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";

export default function AdminTransactionsPage() {
  const [data, setData] = useState(null);
  const [revenue, setRevenue] = useState({ total: 0, count: 0 });
  useEffect(() => {
    api.get("/api/admin/transactions")
      .then((r) => { setData(r.data || []); setRevenue(r.revenue || { total: 0, count: 0 }); })
      .catch(() => setData([]));
  }, []);
  return (
    <DashboardShell role="admin" title="Transactions">
      <div className="grid gap-5 sm:grid-cols-2 max-w-2xl mb-8">
        <StatCard icon={Wallet} label="Platform revenue (paid)" value={taka(revenue.total)} />
        <StatCard icon={Wallet} label="Successful transactions" value={revenue.count} />
      </div>
      {data === null ? <div className="skeleton h-64 w-full" /> : data.length === 0 ? (
        <EmptyState title="No transactions yet" message="SSLCommerz payment records will appear here." />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[860px]">
            <thead><tr><th>Transaction ID</th><th>Order</th><th>Buyer</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {data.map((t) => (
                <tr key={t._id}>
                  <td className="font-mono text-xs">{t.transactionId}</td>
                  <td className="font-mono text-xs">…{String(t.orderId).slice(-8)}</td>
                  <td>{t.buyerEmail}</td>
                  <td className="font-bold">{taka(t.amount)}</td>
                  <td>{t.method}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td>{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
