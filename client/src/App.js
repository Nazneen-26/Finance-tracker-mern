import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { TransactionProvider } from "./context/TransactionContext";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import { LayoutDashboard, List, DollarSign } from "lucide-react";
import "./App.css";

function Navbar() {
  const navItems = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/transactions", icon: List, label: "Transactions" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="brand-icon">
          <DollarSign size={20} color="white" />
        </div>
        <div>
          <span className="brand-title">FinanceTracker</span>
        </div>
      </div>
      <div className="navbar-links">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <TransactionProvider>
      <Router>
        <div className="app-layout">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              {/* <Route path="/analytics" element={<Analytics />} /> */}
            </Routes>
          </main>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: "12px", fontFamily: "Inter, sans-serif", fontSize: "14px" },
            success: { iconTheme: { primary: "#22c55e", secondary: "white" } },
            error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
          }}
        />
      </Router>
    </TransactionProvider>
  );
}
