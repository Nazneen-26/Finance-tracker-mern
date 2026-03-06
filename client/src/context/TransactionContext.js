import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const TransactionContext = createContext();

const initialState = {
  transactions: [],
  loading: false,
  error: null,
  stats: { income: 0, expense: 0, balance: 0, incomeCount: 0, expenseCount: 0 },
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "SET_TRANSACTIONS":
      return { ...state, transactions: action.payload, loading: false };
    case "SET_STATS":
      return { ...state, stats: action.payload };
    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case "UPDATE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t._id === action.payload._id ? action.payload : t
        ),
      };
    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((t) => t._id !== action.payload),
      };
    default:
      return state;
  }
}

export function TransactionProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchTransactions = useCallback(async (filters = {}) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const params = new URLSearchParams(filters).toString();
      const { data } = await axios.get(`/api/transactions?${params}`);
      dispatch({ type: "SET_TRANSACTIONS", payload: data.data });
    } catch (err) {
      dispatch({ type: "SET_ERROR", payload: err.message });
      toast.error("Failed to load transactions");
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/transactions/stats/summary");
      dispatch({ type: "SET_STATS", payload: data.data });
    } catch (err) {
      console.error("Failed to fetch stats:", err.message);
    }
  }, []);

  const addTransaction = async (formData) => {
    try {
      const { data } = await axios.post("/api/transactions", formData);
      dispatch({ type: "ADD_TRANSACTION", payload: data.data });
      fetchStats();
      toast.success("Transaction added successfully!");
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add transaction");
      throw err;
    }
  };

  const updateTransaction = async (id, formData) => {
    try {
      const { data } = await axios.put(`/api/transactions/${id}`, formData);
      dispatch({ type: "UPDATE_TRANSACTION", payload: data.data });
      fetchStats();
      toast.success("Transaction updated!");
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update transaction");
      throw err;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`/api/transactions/${id}`);
      dispatch({ type: "DELETE_TRANSACTION", payload: id });
      fetchStats();
      toast.success("Transaction deleted");
    } catch (err) {
      toast.error("Failed to delete transaction");
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchStats();
  }, [fetchTransactions, fetchStats]);

  return (
    <TransactionContext.Provider
      value={{
        ...state,
        fetchTransactions,
        fetchStats,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) throw new Error("useTransactions must be used within TransactionProvider");
  return context;
};
