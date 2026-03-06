import React, { useState, useCallback } from "react";
import { PlusCircle, Search, Edit3, Trash2, Filter } from "lucide-react";
import { useTransactions } from "../context/TransactionContext";
import Modal from "../components/Modal";
import TransactionForm from "../components/TransactionForm";

const CATEGORIES_ALL = ["All", "Housing", "Food", "Transport", "Entertainment", "Utilities", "Health", "Education", "Shopping", "Travel", "Salary", "Freelance", "Investment", "Business", "Gift", "Rental", "Other"];
const formatCurrency = (n) => `$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

export default function Transactions() {
  const { transactions, loading, addTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date_desc");

  const handleAdd = useCallback(async (data) => { await addTransaction(data); }, [addTransaction]);
  const handleUpdate = useCallback(async (data) => { await updateTransaction(editing._id, data); }, [updateTransaction, editing]);
  const handleDelete = async (id) => { await deleteTransaction(id); setConfirmDelete(null); };

  const filtered = transactions
    .filter((t) => filter === "all" || t.type === filter)
    .filter((t) => category === "All" || t.category === category)
    .filter((t) => {
      const q = search.toLowerCase();
      return !q || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || String(t.amount).includes(q);
    })
    .sort((a, b) => {
      if (sortBy === "date_desc") return new Date(b.date) - new Date(a.date);
      if (sortBy === "date_asc")  return new Date(a.date) - new Date(b.date);
      if (sortBy === "amount_desc") return b.amount - a.amount;
      if (sortBy === "amount_asc")  return a.amount - b.amount;
      return 0;
    });

  const totalFiltered = {
    income: filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    expense: filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
  };

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">{transactions.length} total transactions</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
          <PlusCircle size={16} /> Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: "20px", padding: "16px 20px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
          {/* Search */}
          <div style={{ position: "relative", flex: "1", minWidth: "200px" }}>
            <Search size={15} style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
            <input
              className="form-input"
              style={{ paddingLeft: "34px" }}
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Type filter */}
          <div style={{ display: "flex", gap: "4px", background: "#f1f5f9", padding: "3px", borderRadius: "10px" }}>
            {["all", "income", "expense"].map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                style={{
                  padding: "6px 14px", borderRadius: "8px", border: "none", cursor: "pointer",
                  fontSize: "12px", fontWeight: 600, fontFamily: "inherit", transition: "all 0.2s",
                  background: filter === f ? "white" : "transparent",
                  color: filter === f ? (f === "income" ? "#16a34a" : f === "expense" ? "#dc2626" : "#4f46e5") : "#64748b",
                  boxShadow: filter === f ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                }}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Category filter */}
          <div style={{ position: "relative" }}>
            <Filter size={14} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
            <select className="form-select" style={{ paddingLeft: "30px", minWidth: "140px" }} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES_ALL.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Sort */}
          <div style={{ position: "relative" }}>
            <select className="form-select" style={{ minWidth: "160px" }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Summary row */}
        {filtered.length > 0 && (
          <div style={{ display: "flex", gap: "20px", marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #f1f5f9", fontSize: "13px" }}>
            <span style={{ color: "#64748b" }}><b>{filtered.length}</b> results</span>
            <span style={{ color: "#16a34a" }}>Income: <b>{formatCurrency(totalFiltered.income)}</b></span>
            <span style={{ color: "#dc2626" }}>Expense: <b>{formatCurrency(totalFiltered.expense)}</b></span>
          </div>
        )}
      </div>

      {/* Transactions list */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 12, flexShrink: 0 }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div className="skeleton" style={{ height: 13, width: "40%" }} />
                  <div className="skeleton" style={{ height: 11, width: "25%" }} />
                </div>
                <div className="skeleton" style={{ height: 16, width: 80 }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
            <p style={{ fontSize: "32px", marginBottom: "10px" }}>📭</p>
            <p style={{ fontWeight: 600, fontSize: "16px", color: "#475569", marginBottom: "4px" }}>No transactions found</p>
            <p style={{ fontSize: "13px" }}>Try adjusting your filters or add a new transaction.</p>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: "12px", padding: "12px 20px", borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Description</span>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Date</span>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Amount</span>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Actions</span>
            </div>
            {filtered.map((t, i) => (
              <div key={t._id} className="slide-in" style={{
                display: "flex", alignItems: "center", gap: "14px", padding: "13px 20px",
                borderBottom: i < filtered.length - 1 ? "1px solid #f8fafc" : "none",
                transition: "background 0.15s",
              }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#fafafa"}
                onMouseLeave={(e) => e.currentTarget.style.background = "white"}
              >
                {/* Icon */}
                <div style={{
                  width: "40px", height: "40px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center",
                  background: t.type === "income" ? "#dcfce7" : "#fee2e2",
                  color: t.type === "income" ? "#16a34a" : "#dc2626",
                  fontSize: "11px", fontWeight: 800, flexShrink: 0,
                }}>
                  {t.category.slice(0, 2).toUpperCase()}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {t.description}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px" }}>
                    <span className={`badge badge-${t.type}`}>{t.type}</span>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>{t.category}</span>
                    {t.notes && <span style={{ fontSize: "12px", color: "#94a3b8" }}>· {t.notes.slice(0, 40)}</span>}
                  </div>
                </div>

                {/* Date */}
                <span style={{ fontSize: "13px", color: "#64748b", whiteSpace: "nowrap", minWidth: "90px" }}>
                  {new Date(t.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>

                {/* Amount */}
                <span style={{ fontWeight: 700, fontSize: "15px", color: t.type === "income" ? "#16a34a" : "#dc2626", whiteSpace: "nowrap", minWidth: "90px", textAlign: "right" }}>
                  {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                </span>

                {/* Actions */}
                <div style={{ display: "flex", gap: "4px" }}>
                  <button className="btn-icon edit" onClick={() => { setEditing(t); setShowForm(true); }} title="Edit">
                    <Edit3 size={15} />
                  </button>
                  <button className="btn-icon delete" onClick={() => setConfirmDelete(t)} title="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal show={showForm} onClose={() => { setShowForm(false); setEditing(null); }}>
        <TransactionForm
          initial={editing}
          onSubmit={editing ? handleUpdate : handleAdd}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal show={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <div style={{ padding: "28px 24px", textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🗑️</div>
          <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#1e293b", marginBottom: "8px" }}>Delete Transaction?</h3>
          <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "24px" }}>
            "<b>{confirmDelete?.description}</b>" will be permanently removed.
          </p>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="btn btn-danger" style={{ flex: 1, background: "#ef4444", color: "white" }} onClick={() => handleDelete(confirmDelete._id)}>Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
