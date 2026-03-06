import React from "react";
import { DollarSign, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";
import { useTransactions } from "../context/TransactionContext";
import StatCard from "../components/StatCard";

const COLORS = ["#4f46e5", "#7c3aed", "#ec4899", "#ef4444", "#f97316", "#f59e0b", "#22c55e", "#06b6d4", "#3b82f6"];
const formatCurrency = (n) => `$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px 16px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "13px" }}>
        <p style={{ fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: ${p.value.toFixed(2)}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { transactions, loading } = useTransactions();

  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? (((income - expense) / income) * 100).toFixed(1) : 0;

  // Monthly bar chart data
  const monthly = {};
  transactions.forEach((t) => {
    const key = t.date ? new Date(t.date).toISOString().slice(0, 7) : "Unknown";
    if (!monthly[key]) monthly[key] = { month: key.slice(5) + "/" + key.slice(2, 4), income: 0, expense: 0 };
    monthly[key][t.type] += t.amount;
  });
  const barData = Object.values(monthly).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);

  // Pie chart data
  const catMap = {};
  transactions.filter((t) => t.type === "expense").forEach((t) => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const pieData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  // Recent transactions
  const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  if (loading) {
    return (
      <div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card">
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 14 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="skeleton" style={{ height: 12, width: "60%" }} />
                <div className="skeleton" style={{ height: 22, width: "80%" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's your financial overview.</p>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard icon={Wallet} label="Net Balance" value={formatCurrency(balance)} color={balance >= 0 ? "indigo" : "red"} sub={balance >= 0 ? "You're in the green 🎉" : "Expenses exceed income"} />
        <StatCard icon={TrendingUp} label="Total Income" value={formatCurrency(income)} color="green" sub={`${transactions.filter((t) => t.type === "income").length} transactions`} />
        <StatCard icon={TrendingDown} label="Total Expenses" value={formatCurrency(expense)} color="red" sub={`${transactions.filter((t) => t.type === "expense").length} transactions`} />
        <StatCard icon={DollarSign} label="Savings Rate" value={`${savingsRate}%`} color="amber" sub="of income saved" />
      </div>


      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" }}>
        {/* Bar Chart */}
        <div className="card">
          <p className="card-title">Monthly Overview</p>
          {barData.length === 0 ? (
            <div style={{ textAlign: "center", color: "#94a3b8", fontSize: "14px", padding: "40px 0" }}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={barData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="income" fill="#22c55e" radius={[6, 6, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#f43f5e" radius={[6, 6, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card">
          <p className="card-title">Expense Breakdown</p>
          {pieData.length === 0 ? (
            <div style={{ textAlign: "center", color: "#94a3b8", fontSize: "14px", padding: "40px 0" }}>No expense data</div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "13px" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <p className="card-title">Recent Transactions</p>
        {recent.length === 0 ? (
          <div style={{ textAlign: "center", color: "#94a3b8", fontSize: "14px", padding: "32px 0" }}>
            No transactions yet. Add your first one!
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {recent.map((t) => (
              <div key={t._id} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
                <div style={{
                  width: "38px", height: "38px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center",
                  background: t.type === "income" ? "#dcfce7" : "#fee2e2",
                  color: t.type === "income" ? "#16a34a" : "#dc2626",
                  fontSize: "11px", fontWeight: 800, flexShrink: 0,
                }}>
                  {t.category.slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.description}</p>
                  <p style={{ fontSize: "12px", color: "#94a3b8" }}>{t.category} · {new Date(t.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                </div>
                <span style={{ fontWeight: 700, fontSize: "14px", color: t.type === "income" ? "#16a34a" : "#dc2626", whiteSpace: "nowrap" }}>
                  {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
