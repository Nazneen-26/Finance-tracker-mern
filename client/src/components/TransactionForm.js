import React, { useState, useEffect } from "react";

const CATEGORIES = {
  expense: ["Housing", "Food", "Transport", "Entertainment", "Utilities", "Health", "Education", "Shopping", "Travel", "Other"],
  income: ["Salary", "Freelance", "Investment", "Business", "Gift", "Rental", "Other"],
};

const defaultForm = {
  description: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
};

export default function TransactionForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        description: initial.description || "",
        amount: initial.amount || "",
        type: initial.type || "expense",
        category: initial.category || "Food",
        date: initial.date ? new Date(initial.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        notes: initial.notes || "",
      });
    }
  }, [initial]);

  const set = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "type" ? { category: CATEGORIES[value][0] } : {}),
    }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0) newErrors.amount = "Enter a valid amount";
    if (!form.date) newErrors.date = "Date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({ ...form, amount: parseFloat(form.amount) });
      onClose();
    } catch {
      // error handled in context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="modal-header">
        <h2 className="modal-title">{initial ? "Edit Transaction" : "New Transaction"}</h2>
      </div>

      <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Type toggle */}
        <div style={{ display: "flex", gap: "8px" }}>
          {["expense", "income"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => set("type", t)}
              style={{
                flex: 1, padding: "10px", borderRadius: "12px", border: "none", cursor: "pointer",
                fontWeight: 700, fontSize: "14px", fontFamily: "inherit", transition: "all 0.2s",
                background: form.type === t ? (t === "income" ? "linear-gradient(135deg,#22c55e,#16a34a)" : "linear-gradient(135deg,#ef4444,#dc2626)") : "#f1f5f9",
                color: form.type === t ? "white" : "#64748b",
                boxShadow: form.type === t ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
              }}
            >
              {t === "income" ? "💰 Income" : "💸 Expense"}
            </button>
          ))}
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label">Description</label>
          <input
            className="form-input"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="e.g. Monthly Rent"
            style={errors.description ? { borderColor: "#ef4444" } : {}}
          />
          {errors.description && <span style={{ color: "#ef4444", fontSize: "12px" }}>{errors.description}</span>}
        </div>

        {/* Amount & Date */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div className="form-group">
            <label className="form-label">Amount ($)</label>
            <input
              type="number" min="0.01" step="0.01"
              className="form-input"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
              placeholder="0.00"
              style={errors.amount ? { borderColor: "#ef4444" } : {}}
            />
            {errors.amount && <span style={{ color: "#ef4444", fontSize: "12px" }}>{errors.amount}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              style={errors.date ? { borderColor: "#ef4444" } : {}}
            />
          </div>
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-select" value={form.category} onChange={(e) => set("category", e.target.value)}>
            {CATEGORIES[form.type].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Notes */}
        <div className="form-group">
          <label className="form-label">Notes (optional)</label>
          <textarea
            className="form-textarea"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Any additional details..."
            rows={2}
            style={{ resize: "vertical" }}
          />
        </div>
      </div>

      <div className="modal-footer">
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Saving..." : (initial ? "Save Changes" : "Add Transaction")}
        </button>
      </div>
    </>
  );
}
