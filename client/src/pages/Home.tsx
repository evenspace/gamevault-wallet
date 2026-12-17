/**
 * GameVault – My Wallet
 * Design: Premium dark-purple, Inter font, card-based layout
 * Market: Philippines (PHP), Settlement rate 1 Diamond = ₱0.58
 * Tabs: Top Up / Income / Withdraw
 * Modals: Bill Confirmation → Cashier | Withdraw Confirmation → Account Mgmt → Add Account
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  LayoutDashboard,
  ShoppingBag,
  LifeBuoy,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  CreditCard,
  Building2,
  Smartphone,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = "topup" | "income" | "withdraw";
type DrawerType = "topup" | "income" | "withdraw";
type DrawerFilter = "all" | "success" | "pending" | "failed";
type PayMethod = "gcash" | "maya" | "card";
type AccountType = "bank" | "gcash" | "maya";
type ModalStep =
  | "none"
  | "bill"
  | "cashier"
  | "withdraw-confirm"
  | "account-mgmt"
  | "add-account";

interface CoinPack {
  coins: number;
  actual: number;
}

interface PayoutAccount {
  id: string;
  type: AccountType;
  label: string;
  masked: string;
  isDefault: boolean;
}

interface HistoryRow {
  status: "success" | "pending" | "failed";
  cells: string[];
}

// ─── Static data ──────────────────────────────────────────────────────────────

const COIN_PACKS: CoinPack[] = [
  { coins: 100, actual: 65 },
  { coins: 500, actual: 300 },
  { coins: 1000, actual: 600 },
  { coins: 3000, actual: 1790 },
  { coins: 5000, actual: 2980 },
];

const INITIAL_ACCOUNTS: PayoutAccount[] = [
  { id: "acc1", type: "gcash", label: "GCash", masked: "•••• •••• 8821", isDefault: true },
  { id: "acc2", type: "bank", label: "BDO Savings", masked: "•••• •••• 3340", isDefault: false },
];

const TOPUP_HISTORY: HistoryRow[] = [
  { status: "success", cells: ["2026-06-28 14:32", "500 Coins Pack", "₱300", "+500 🪙", "Success"] },
  { status: "success", cells: ["2026-06-20 09:15", "100 Coins Pack", "₱65", "+100 🪙", "Success"] },
  { status: "failed",  cells: ["2026-06-15 21:04", "1,000 Coins Pack", "₱600", "—", "Failed"] },
  { status: "success", cells: ["2026-06-08 18:55", "3,000 Coins Pack", "₱1,790", "+3,000 🪙", "Success"] },
  { status: "success", cells: ["2026-05-22 11:30", "500 Coins Pack", "₱300", "+500 🪙", "Success"] },
  { status: "pending", cells: ["2026-05-10 09:00", "1,000 Coins Pack", "₱600", "+1,000 🪙", "Processing"] },
  { status: "success", cells: ["2026-04-30 20:14", "500 Coins Pack", "₱300", "+500 🪙", "Success"] },
];

const INCOME_HISTORY: HistoryRow[] = [
  { status: "success", cells: ["2026-06-28 20:14", "#ORD-88421", "PlayerX99", "1h Session", "+120 💎", "Released"] },
  { status: "success", cells: ["2026-06-27 18:30", "#ORD-88390", "StarGamer", "2h Session", "+240 💎", "Released"] },
  { status: "success", cells: ["2026-06-26 15:00", "#ORD-88301", "NightOwl", "1h Session", "+120 💎", "Released"] },
  { status: "success", cells: ["2026-06-25 22:45", "#ORD-88250", "CoolDude88", "3h Session", "+360 💎", "Released"] },
  { status: "pending", cells: ["2026-06-24 19:10", "#ORD-88190", "GamerKing", "1h Session", "+120 💎", "Pending"] },
  { status: "pending", cells: ["2026-06-24 16:30", "#ORD-88175", "ProPlayer", "2h Session", "+200 💎", "Pending"] },
];

const WITHDRAW_HISTORY: HistoryRow[] = [
  { status: "success", cells: ["2026-06-25 10:00", "💎 3,448", "₱49.60", "₱1,950.24", "Completed"] },
  { status: "success", cells: ["2026-06-10 16:45", "💎 882", "₱23.16", "₱488.40", "Completed"] },
  { status: "pending", cells: ["2026-05-30 08:22", "💎 1,724", "₱32.99", "₱966.93", "Processing"] },
  { status: "success", cells: ["2026-05-15 14:00", "💎 1,379", "₱28.00", "₱772.82", "Completed"] },
  { status: "success", cells: ["2026-04-28 09:30", "💎 2,586", "₱40.00", "₱1,459.88", "Completed"] },
  { status: "failed",  cells: ["2026-04-10 17:45", "💎 1,655", "—", "—", "Failed"] },
];

// ─── Helper components ────────────────────────────────────────────────────────

function StatusBadge({ status, label }: { status: string; label: string }) {
  const map: Record<string, string> = {
    Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Released: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Failed: "bg-red-50 text-red-600 border-red-200",
    Processing: "bg-amber-50 text-amber-700 border-amber-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
  };
  const Icon =
    status === "success" ? CheckCircle2 : status === "failed" ? XCircle : Clock;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${map[label] ?? "bg-gray-50 text-gray-600 border-gray-200"}`}
    >
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

function ModalOverlay({
  open,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(15,15,30,0.65)", backdropFilter: "blur(6px)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className={`bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col ${wide ? "w-full max-w-3xl" : "w-full max-w-lg"}`}
            style={{ maxHeight: "92vh" }}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 flex-shrink-0">
      <h2 className="text-lg font-extrabold text-gray-900">{title}</h2>
      <button
        onClick={onClose}
        className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center hover:bg-purple-100 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

// ─── Drawer (History) ─────────────────────────────────────────────────────────

function HistoryDrawer({
  open,
  onClose,
  type,
}: {
  open: boolean;
  onClose: () => void;
  type: DrawerType;
}) {
  const [filter, setFilter] = useState<DrawerFilter>("all");

  const config = {
    topup: {
      title: "Top-Up History",
      heads: ["Date", "Package", "Paid", "Coins Added", "Status"],
      rows: TOPUP_HISTORY,
    },
    income: {
      title: "Income History",
      heads: ["Date", "Order ID", "User", "Service", "Diamonds", "Status"],
      rows: INCOME_HISTORY,
    },
    withdraw: {
      title: "Withdrawal History",
      heads: ["Date", "Diamonds", "Fee", "Amount Received", "Status"],
      rows: WITHDRAW_HISTORY,
    },
  }[type];

  const statusMap: Record<DrawerFilter, string> = {
    all: "all",
    success: "success",
    pending: "pending",
    failed: "failed",
  };

  const filtered =
    filter === "all" ? config.rows : config.rows.filter((r) => r.status === statusMap[filter]);

  const lastCellIdx = config.heads.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40"
            style={{ background: "rgba(15,15,30,0.45)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 bottom-0 z-50 bg-white flex flex-col"
            style={{ width: "min(680px, 95vw)" }}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            {/* Head */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-lg font-extrabold text-gray-900">{config.title}</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center hover:bg-purple-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Filter chips */}
            <div className="flex gap-2 px-6 py-4 border-b border-gray-50">
              {(["all", "success", "pending", "failed"] as DrawerFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    filter === f
                      ? "bg-purple-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {f === "all" ? "All" : f === "success" ? "Success" : f === "pending" ? "Processing" : "Failed"}
                </button>
              ))}
            </div>
            {/* Table */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-3 text-gray-400">
                  <Clock className="w-10 h-10 opacity-30" />
                  <p className="text-sm font-medium">No records found</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {config.heads.map((h) => (
                        <th key={h} className="text-left py-2 px-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((row, i) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        {row.cells.map((cell, j) => (
                          <td key={j} className={`py-3 px-2 ${j === lastCellIdx ? "" : "text-gray-700"}`}>
                            {j === lastCellIdx ? (
                              <StatusBadge status={row.status} label={cell} />
                            ) : (
                              <span
                                className={
                                  cell.startsWith("+") && cell.includes("🪙")
                                    ? "text-purple-600 font-semibold"
                                    : cell.startsWith("+") && cell.includes("💎")
                                    ? "text-blue-600 font-semibold"
                                    : cell.startsWith("₱") && j === lastCellIdx - 1
                                    ? "text-emerald-600 font-semibold"
                                    : ""
                                }
                              >
                                {cell}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Bill Confirmation Modal ──────────────────────────────────────────────────

function BillModal({
  open,
  pack,
  onClose,
  onCheckout,
}: {
  open: boolean;
  pack: CoinPack | null;
  onClose: () => void;
  onCheckout: (method: PayMethod) => void;
}) {
  const [method, setMethod] = useState<PayMethod>("gcash");
  if (!pack) return null;

  const methods: { id: PayMethod; name: string; detail: string; icon: string }[] = [
    { id: "gcash", name: "GCash", detail: `₱${pack.actual.toLocaleString()} · E-Wallet`, icon: "💚" },
    { id: "maya", name: "Maya", detail: "E-Wallet · Instant", icon: "💙" },
    { id: "card", name: "Credit / Debit Card", detail: "Visa · Mastercard · JCB", icon: "💳" },
  ];

  return (
    <ModalOverlay open={open} onClose={onClose}>
      <ModalHeader title="Confirm Payment" onClose={onClose} />
      <div className="overflow-y-auto px-6 py-5 flex flex-col gap-4">
        {/* Order summary */}
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Coins Recharge</p>
          <div className="flex items-center gap-4 pb-4 border-b border-gray-100 mb-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600 to-purple-400 flex items-center justify-center text-2xl flex-shrink-0">
              🪙
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-900">GameVault Coins</p>
              <p className="text-xs text-gray-400 mt-0.5">Top-up · Non-refundable</p>
            </div>
            <span className="font-extrabold text-purple-600 text-lg">
              {pack.coins.toLocaleString()} Coins
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Final Price:</span>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-purple-600">🪙 {pack.coins.toLocaleString()}</span>
              <span className="text-xl font-extrabold text-gray-900">₱{pack.actual.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Payment method */}
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Payment Method</p>
          <div className="flex flex-col gap-3">
            {methods.map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left ${
                  method === m.id
                    ? "border-purple-600 bg-purple-50"
                    : "border-gray-200 hover:border-purple-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      method === m.id ? "border-purple-600 bg-purple-600" : "border-gray-300"
                    }`}
                  >
                    {method === m.id && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{m.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{m.detail}</p>
                  </div>
                </div>
                <span className="text-lg">{m.icon}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="px-6 pb-6 flex-shrink-0">
        <button
          onClick={() => onCheckout(method)}
          className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl py-4 font-bold text-base flex items-center justify-between px-5 shadow-lg shadow-purple-200 hover:opacity-90 active:scale-[0.98] transition-all"
        >
          <span>Checkout</span>
          <span className="text-lg font-extrabold">₱{pack.actual.toLocaleString()}</span>
        </button>
      </div>
    </ModalOverlay>
  );
}

// ─── Cashier Modal ────────────────────────────────────────────────────────────

function CashierModal({
  open,
  pack,
  payMethod,
  onClose,
  onBack,
}: {
  open: boolean;
  pack: CoinPack | null;
  payMethod: PayMethod;
  onClose: () => void;
  onBack: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  if (!pack) return null;

  const orderId = `GV-${Date.now().toString().slice(-8)}`;

  const handlePay = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onClose();
      toast.success(`Payment successful! ${pack.coins.toLocaleString()} Coins added to your account.`);
    }, 1800);
  };

  return (
    <ModalOverlay open={open} onClose={onClose} wide>
      <div className="flex items-center gap-3 px-7 py-4 border-b border-gray-100 flex-shrink-0">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center hover:bg-purple-100 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-extrabold text-gray-800">⚡ Haipay</span>
      </div>
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        {/* Left */}
        <div className="w-72 flex-shrink-0 bg-gray-50 border-r border-gray-100 p-7 overflow-y-auto flex flex-col gap-4">
          <p className="text-base font-extrabold text-gray-900">Order Summary</p>
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-400 flex items-center justify-center text-xl flex-shrink-0">
              🪙
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                GameVault {pack.coins.toLocaleString()} Coins
              </p>
              <p className="text-xs text-gray-400 mt-0.5">Order #{orderId}</p>
            </div>
            <span className="text-sm font-bold text-gray-700 flex-shrink-0">₱{pack.actual.toLocaleString()} ×1</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>Subtotal</span>
            <span className="font-semibold text-gray-800">₱{pack.actual.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-100">
            <span>Total</span>
            <span>₱{pack.actual.toLocaleString()} PHP</span>
          </div>
          <p className="text-xs text-gray-400 mt-auto pt-4 border-t border-gray-100">
            Privacy · Powered by ⚡ Haipay
          </p>
        </div>
        {/* Right */}
        <div className="flex-1 p-7 overflow-y-auto flex flex-col gap-5">
          <p className="text-base font-extrabold text-gray-900">
            {payMethod === "gcash" ? "GCash Payment" : payMethod === "maya" ? "Maya Payment" : "Card Payment"}
          </p>
          {(payMethod === "gcash" || payMethod === "maya") ? (
            <div className="flex flex-col items-center gap-5 py-6">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl bg-gray-50 border border-gray-100">
                {payMethod === "gcash" ? "💚" : "💙"}
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900 text-base">
                  {payMethod === "gcash" ? "GCash" : "Maya"} E-Wallet
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  You will be redirected to {payMethod === "gcash" ? "GCash" : "Maya"} to complete payment
                </p>
              </div>
              <div className="bg-purple-50 rounded-xl px-6 py-3 text-center">
                <p className="text-xs text-gray-400">Amount to pay</p>
                <p className="text-2xl font-extrabold text-purple-700 mt-0.5">
                  ₱{pack.actual.toLocaleString()}
                </p>
              </div>
              <button
                onClick={handlePay}
                disabled={submitting}
                className="w-full max-w-xs bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl py-3.5 font-bold text-sm shadow-lg shadow-purple-200 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                {submitting ? "Processing..." : `Open ${payMethod === "gcash" ? "GCash" : "Maya"} App`}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2 mb-1">
                {["VISA", "MC", "JCB"].map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded text-xs font-extrabold bg-gray-100 text-gray-600">
                    {c}
                  </span>
                ))}
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Card Number</label>
                <input
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="1234 1234 1234 1234"
                  maxLength={19}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-500">MM / Year</label>
                  <input
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="MM / Year"
                    maxLength={7}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-500">CVC</label>
                  <input
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="•••"
                    maxLength={4}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Cardholder Name</label>
                <input
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="Full name on card"
                />
              </div>
              <button
                onClick={handlePay}
                disabled={submitting}
                className="mt-2 w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl py-3.5 font-bold text-sm flex items-center justify-between px-5 shadow-lg shadow-purple-200 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                <span>{submitting ? "Processing..." : "Pay Now"}</span>
                <span className="font-extrabold">₱{pack.actual.toLocaleString()}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </ModalOverlay>
  );
}

// ─── Withdraw Confirmation Modal ──────────────────────────────────────────────

const DIAMOND_BALANCE = 2148;
const SETTLEMENT_RATE = 0.58; // 1 Diamond = ₱0.58
const FEE_PCT = 0.015; // 1.5%
const FEE_FIXED = 15; // ₱15

function calcWithdraw(diamonds: number) {
  const gross = diamonds * SETTLEMENT_RATE;
  const feePct = gross * FEE_PCT;
  const feeFixed = FEE_FIXED;
  const totalFee = feePct + feeFixed;
  const net = Math.max(0, gross - totalFee);
  return { gross, feePct, feeFixed, totalFee, net };
}

function WithdrawConfirmModal({
  open,
  onClose,
  onConfirm,
  onChangeAccount,
  defaultAccount,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onChangeAccount: () => void;
  defaultAccount: PayoutAccount | null;
}) {
  const { gross, feePct, feeFixed, totalFee, net } = calcWithdraw(DIAMOND_BALANCE);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onConfirm();
    }, 1600);
  };

  return (
    <ModalOverlay open={open} onClose={onClose}>
      <ModalHeader title="Confirm Withdrawal" onClose={onClose} />
      <div className="overflow-y-auto px-6 py-5 flex flex-col gap-4">
        {/* Amount breakdown */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-100 rounded-2xl p-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Withdrawal Details</p>
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Diamonds to withdraw</span>
              <span className="font-extrabold text-blue-600 text-base">💎 {DIAMOND_BALANCE.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Settlement rate</span>
              <span className="font-semibold text-gray-700">1 💎 = ₱{SETTLEMENT_RATE.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Gross amount</span>
              <span className="font-semibold text-gray-700">₱{gross.toFixed(2)}</span>
            </div>
            <div className="border-t border-blue-100 pt-3 flex flex-col gap-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fee Breakdown</p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Processing fee (1.5%)</span>
                <span className="text-sm text-red-500 font-semibold">−₱{feePct.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Fixed fee</span>
                <span className="text-sm text-red-500 font-semibold">−₱{feeFixed.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Total fee</span>
                <span>₱{totalFee.toFixed(2)}</span>
              </div>
            </div>
            <div className="border-t border-blue-200 pt-3 flex justify-between items-center">
              <span className="font-bold text-gray-800">Estimated payout</span>
              <span className="font-extrabold text-emerald-600 text-xl">₱{net.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payout account */}
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Payout Account</p>
            <button
              onClick={onChangeAccount}
              className="text-xs font-bold text-purple-600 hover:text-purple-700 transition-colors"
            >
              Change
            </button>
          </div>
          {defaultAccount ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center flex-shrink-0">
                {defaultAccount.type === "bank" ? (
                  <Building2 className="w-5 h-5 text-purple-600" />
                ) : (
                  <Smartphone className="w-5 h-5 text-purple-600" />
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{defaultAccount.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{defaultAccount.masked}</p>
              </div>
              <span className="ml-auto px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
                Default
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-medium">No payout account set</span>
            </div>
          )}
        </div>
      </div>
      <div className="px-6 pb-6 flex-shrink-0">
        <button
          onClick={handleConfirm}
          disabled={submitting || !defaultAccount}
          className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl py-4 font-bold text-base shadow-lg shadow-purple-200 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Confirm Withdrawal"}
        </button>
      </div>
    </ModalOverlay>
  );
}

// ─── Account Management Modal ─────────────────────────────────────────────────

function AccountMgmtModal({
  open,
  accounts,
  onClose,
  onAddAccount,
  onSetDefault,
  onDelete,
}: {
  open: boolean;
  accounts: PayoutAccount[];
  onClose: () => void;
  onAddAccount: () => void;
  onSetDefault: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const typeIcon = (type: AccountType) =>
    type === "bank" ? (
      <Building2 className="w-5 h-5 text-purple-600" />
    ) : (
      <Smartphone className="w-5 h-5 text-purple-600" />
    );

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  const confirmDelete = () => {
    if (confirmDeleteId) {
      onDelete(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  return (
    <>
      <ModalOverlay open={open} onClose={onClose}>
        <ModalHeader title="Payout Accounts" onClose={onClose} />
        <div className="overflow-y-auto px-6 py-5 flex flex-col gap-3 flex-1">
          {accounts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-400">
              <CreditCard className="w-12 h-12 opacity-30" />
              <p className="text-sm font-medium">No payout accounts added yet</p>
            </div>
          ) : (
            accounts.map((acc) => (
              <div
                key={acc.id}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  acc.isDefault ? "border-purple-300 bg-purple-50" : "border-gray-100 bg-gray-50"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                  {typeIcon(acc.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 text-sm">{acc.label}</p>
                    {acc.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-600 text-white text-xs font-bold">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{acc.masked}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!acc.isDefault && (
                    <button
                      onClick={() => onSetDefault(acc.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-purple-600 bg-purple-50 hover:bg-purple-100 transition-colors"
                    >
                      <Star className="w-3 h-3" />
                      Set Default
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(acc.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}

          {accounts.length < 3 && (
            <button
              onClick={onAddAccount}
              className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 font-semibold text-sm hover:border-purple-400 hover:bg-purple-50 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Payout Account
            </button>
          )}

          {accounts.length >= 3 && (
            <p className="text-xs text-gray-400 text-center py-2">
              Maximum 3 accounts allowed. Remove one to add a new account.
            </p>
          )}
        </div>
        <div className="px-6 pb-6 flex-shrink-0">
          <button
            onClick={onClose}
            className="w-full bg-gray-100 text-gray-700 rounded-xl py-3.5 font-semibold text-sm hover:bg-gray-200 transition-colors"
          >
            Done
          </button>
        </div>
      </ModalOverlay>

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            style={{ background: "rgba(15,15,30,0.7)", backdropFilter: "blur(4px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            >
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base">Remove this account?</h3>
                  <p className="text-sm text-gray-400 mt-1.5">
                    This action cannot be undone. You can add it again later.
                  </p>
                </div>
                <div className="flex gap-3 w-full mt-1">
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Add Account Modal ────────────────────────────────────────────────────────

const BANK_LIST = [
  "BDO Unibank", "BPI (Bank of the Philippine Islands)", "Metrobank",
  "UnionBank", "Security Bank", "Landbank", "PNB", "RCBC", "EastWest Bank",
];

function AddAccountModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (acc: Omit<PayoutAccount, "id" | "isDefault">) => void;
}) {
  const [accType, setAccType] = useState<AccountType>("gcash");
  const [phone, setPhone] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountNumberConfirm, setAccountNumberConfirm] = useState("");
  const [accountName, setAccountName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const reset = () => {
    setAccType("gcash");
    setPhone("");
    setBankName("");
    setAccountNumber("");
    setAccountNumberConfirm("");
    setAccountName("");
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (accType === "gcash" || accType === "maya") {
      if (!phone.trim()) e.phone = "Phone number is required";
      else if (!/^09\d{9}$/.test(phone.replace(/\s/g, "")))
        e.phone = "Enter a valid PH mobile number (09XXXXXXXXX)";
    }
    if (accType === "bank") {
      if (!bankName) e.bankName = "Please select a bank";
      if (!accountNumber.trim()) e.accountNumber = "Account number is required";
      else if (accountNumber !== accountNumberConfirm)
        e.accountNumberConfirm = "Account numbers do not match";
      if (!accountName.trim()) e.accountName = "Account holder name is required";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    let label = "";
    let masked = "";
    if (accType === "gcash") {
      label = "GCash";
      masked = phone.replace(/(\d{4})(\d{3})(\d{4})/, "•••• ••• $3");
    } else if (accType === "maya") {
      label = "Maya";
      masked = phone.replace(/(\d{4})(\d{3})(\d{4})/, "•••• ••• $3");
    } else {
      label = bankName;
      masked = accountNumber.replace(/.(?=.{4})/g, "•").replace(/(.{4})/g, "$1 ").trim();
    }
    onSave({ type: accType, label, masked });
    reset();
  };

  const typeOptions: { id: AccountType; label: string; icon: React.ReactNode }[] = [
    { id: "gcash", label: "GCash", icon: <span className="text-lg">💚</span> },
    { id: "maya", label: "Maya", icon: <span className="text-lg">💙</span> },
    { id: "bank", label: "Bank Account", icon: <Building2 className="w-5 h-5" /> },
  ];

  return (
    <ModalOverlay open={open} onClose={handleClose}>
      <ModalHeader title="Add Payout Account" onClose={handleClose} />
      <div className="overflow-y-auto px-6 py-5 flex flex-col gap-5">
        {/* Type selector */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Account Type</p>
          <div className="grid grid-cols-3 gap-2">
            {typeOptions.map((t) => (
              <button
                key={t.id}
                onClick={() => { setAccType(t.id); setErrors({}); }}
                className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border-2 transition-all ${
                  accType === t.id
                    ? "border-purple-600 bg-purple-50 text-purple-700"
                    : "border-gray-200 text-gray-500 hover:border-purple-300"
                }`}
              >
                {t.icon}
                <span className="text-xs font-semibold">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* GCash / Maya form */}
        {(accType === "gcash" || accType === "maya") && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">
              {accType === "gcash" ? "GCash" : "Maya"} Mobile Number
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${
                errors.phone ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-purple-500"
              }`}
              placeholder="09XXXXXXXXX"
              maxLength={11}
            />
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
          </div>
        )}

        {/* Bank form */}
        {accType === "bank" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500">Bank Name</label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className={`border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors bg-white ${
                  errors.bankName ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-purple-500"
                }`}
              >
                <option value="">Select a bank</option>
                {BANK_LIST.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              {errors.bankName && <p className="text-xs text-red-500 mt-1">{errors.bankName}</p>}
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500">Account Number</label>
              <input
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className={`border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${
                  errors.accountNumber ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-purple-500"
                }`}
                placeholder="Enter account number"
              />
              {errors.accountNumber && <p className="text-xs text-red-500 mt-1">{errors.accountNumber}</p>}
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500">Confirm Account Number</label>
              <input
                value={accountNumberConfirm}
                onChange={(e) => setAccountNumberConfirm(e.target.value)}
                className={`border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${
                  errors.accountNumberConfirm ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-purple-500"
                }`}
                placeholder="Re-enter account number"
              />
              {errors.accountNumberConfirm && (
                <p className="text-xs text-red-500 mt-1">{errors.accountNumberConfirm}</p>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500">Account Holder Name</label>
              <input
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className={`border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${
                  errors.accountName ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-purple-500"
                }`}
                placeholder="Full name as on bank account"
              />
              {errors.accountName && <p className="text-xs text-red-500 mt-1">{errors.accountName}</p>}
            </div>
          </div>
        )}
      </div>
      <div className="px-6 pb-6 flex-shrink-0 flex gap-3">
        <button
          onClick={handleClose}
          className="flex-1 py-3.5 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-white font-bold text-sm shadow-lg shadow-purple-200 hover:opacity-90 active:scale-[0.98] transition-all"
        >
          Save Account
        </button>
      </div>
    </ModalOverlay>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("topup");
  const [selectedPack, setSelectedPack] = useState<number | null>(null);
  const [modalStep, setModalStep] = useState<ModalStep>("none");
  const [payMethod, setPayMethod] = useState<PayMethod>("gcash");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<DrawerType>("topup");
  const [accounts, setAccounts] = useState<PayoutAccount[]>(INITIAL_ACCOUNTS);
  const [incomeMonth, setIncomeMonth] = useState("Jun, 2026");

  const defaultAccount = accounts.find((a) => a.isDefault) ?? accounts[0] ?? null;

  const openDrawer = useCallback((type: DrawerType) => {
    setDrawerType(type);
    setDrawerOpen(true);
  }, []);

  const handleWithdrawAll = () => {
    if (DIAMOND_BALANCE < 1000) {
      toast.error("Minimum withdrawal is 1,000 Diamonds.");
      return;
    }
    setModalStep("withdraw-confirm");
  };

  const handleWithdrawConfirm = () => {
    setModalStep("none");
    toast.success("Withdrawal request submitted! Processing time: 1–3 business days.");
  };

  const handleSetDefault = (id: string) => {
    setAccounts((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    toast.success("Default account updated.");
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      // If deleted was default, auto-assign to first remaining
      if (prev.find((a) => a.id === id)?.isDefault && next.length > 0) {
        next[0].isDefault = true;
        toast("Default account changed to " + next[0].label);
      } else {
        toast.success("Account removed.");
      }
      return next;
    });
  };

  const handleAddAccount = (acc: Omit<PayoutAccount, "id" | "isDefault">) => {
    const newAcc: PayoutAccount = {
      ...acc,
      id: `acc${Date.now()}`,
      isDefault: accounts.length === 0,
    };
    setAccounts((prev) => [...prev, newAcc]);
    toast.success("Payout account added successfully.");
    setModalStep("account-mgmt");
  };

  const months = ["Apr, 2026", "May, 2026", "Jun, 2026"];
  const monthIdx = months.indexOf(incomeMonth);

  return (
    <div className="min-h-screen flex" style={{ background: "#f4f5f9", color: "#1a1a2e" }}>
      {/* ── Sidebar ── */}
      <aside
        className="w-[220px] min-h-screen flex-shrink-0 flex flex-col"
        style={{ background: "#fff", borderRight: "1px solid #ebebf0" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-[22px]" style={{ borderBottom: "1px solid #f0f0f5" }}>
          <div
            className="w-9 h-9 rounded-[9px] flex items-center justify-center text-white font-black text-xs flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#6c3de8,#a855f7)" }}
          >
            <Wallet className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-[17px] font-extrabold text-gray-900 tracking-tight">GameVault</span>
        </div>
        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
          <p className="px-2.5 py-2 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Menu</p>
          {[
            { icon: LayoutDashboard, label: "My Profile", active: false },
            { icon: Wallet, label: "Wallet", active: true },
            { icon: ShoppingBag, label: "Orders", active: false },
            { icon: LifeBuoy, label: "Support", active: false },
          ].map(({ icon: Icon, label, active }) => (
            <button
              key={label}
              onClick={() => !active && toast(`${label} — coming soon`)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
                active
                  ? "text-white shadow-md"
                  : "text-gray-500 hover:bg-purple-50 hover:text-purple-700"
              }`}
              style={
                active
                  ? { background: "linear-gradient(135deg,#6c3de8,#8b5cf6)", boxShadow: "0 4px 12px rgba(108,61,232,.25)" }
                  : {}
              }
            >
              <Icon className="w-[18px] h-[18px] flex-shrink-0" />
              {label}
            </button>
          ))}
          <div className="mt-auto pt-4">
            <button
              onClick={() => toast("Logged out")}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all w-full"
            >
              <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
              Log Out
            </button>
          </div>
        </nav>
      </aside>

      {/* ── Content ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header
          className="fixed top-0 right-0 h-[58px] flex items-center justify-between px-9 z-30"
          style={{
            left: 220,
            background: "rgba(255,255,255,.92)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid #ebebf0",
          }}
        >
          <nav className="flex gap-7">
            {["Home", "Explore", "Leaderboard"].map((n) => (
              <button key={n} onClick={() => toast(`${n} — coming soon`)} className="text-[13.5px] text-gray-500 font-medium hover:text-purple-700 transition-colors">
                {n}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3.5">
            {/* Coin pill */}
            <button
              onClick={() => setActiveTab("topup")}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-[13px] transition-all"
              style={{ background: "#fffbeb", border: "1.5px solid #fde68a", color: "#d97706" }}
            >
              🪙 350
              <span className="w-[18px] h-[18px] rounded-full bg-amber-400 text-white flex items-center justify-center text-sm font-extrabold ml-0.5">+</span>
            </button>
            {/* Diamond pill */}
            <div
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-[13px]"
              style={{ background: "#eff6ff", border: "1.5px solid #bfdbfe", color: "#2563eb" }}
            >
              💎 2,148
            </div>
            <button
              onClick={() => toast("Notifications — coming soon")}
              className="w-[34px] h-[34px] rounded-full flex items-center justify-center transition-colors"
              style={{ background: "#f3f0ff" }}
            >
              <Bell className="w-4 h-4 text-purple-600" />
            </button>
            <div
              className="w-[34px] h-[34px] rounded-full cursor-pointer"
              style={{ background: "linear-gradient(135deg,#6c3de8,#ec4899)", border: "2px solid #e8e0ff" }}
            />
          </div>
        </header>

        {/* Main */}
        <main className="mt-[58px] px-10 py-8 pb-12 flex flex-col gap-6">
          {/* Page header */}
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Wallet</h1>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3.5">
            {[
              {
                cls: "from-purple-700 to-purple-500",
                label: "Coins Balance",
                icon: "🪙",
                amount: "350",
                unit: "Coins",
                sub: "1 Coin = $0.01 USD",
                btn: "＋ Top Up",
                onClick: () => setActiveTab("topup"),
              },
              {
                cls: "from-sky-600 to-sky-400",
                label: "Diamond Balance",
                icon: "💎",
                amount: "2,148",
                unit: "Diamonds",
                sub: "1 Diamond = ₱0.58",
                btn: "↑ Withdraw",
                onClick: () => setActiveTab("withdraw"),
              },
              {
                cls: "from-amber-600 to-amber-400",
                label: "Pending Settlement",
                icon: "⏳",
                amount: "320",
                unit: "Diamonds",
                sub: "Expected release within 24h",
                btn: "View Details",
                onClick: () => setActiveTab("income"),
              },
            ].map(({ cls, label, icon, amount, unit, sub, btn, onClick }) => (
              <div
                key={label}
                className={`bg-gradient-to-br ${cls} rounded-[18px] p-6 relative overflow-hidden flex flex-col gap-2`}
              >
                <p className="text-[11px] font-bold text-white/75 uppercase tracking-[.8px]">{label}</p>
                <div className="text-[32px] font-black text-white leading-tight tracking-tight">
                  {icon} <span>{amount}</span>{" "}
                  <span className="text-sm font-semibold opacity-80">{unit}</span>
                </div>
                <p className="text-[11.5px] text-white/70">{sub}</p>
                <button
                  onClick={onClick}
                  className="mt-1 self-start flex items-center gap-1.5 px-4 py-1.5 rounded-[9px] text-white font-bold text-[12.5px] transition-all hover:opacity-90"
                  style={{ background: "rgba(255,255,255,.2)", border: "1.5px solid rgba(255,255,255,.35)" }}
                >
                  {btn}
                </button>
                <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full pointer-events-none" style={{ background: "rgba(255,255,255,.07)" }} />
                <div className="absolute right-8 -bottom-8 w-16 h-16 rounded-full pointer-events-none" style={{ background: "rgba(255,255,255,.05)" }} />
              </div>
            ))}
          </div>

          {/* Tab card */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-gray-100 px-2">
              {(["topup", "income", "withdraw"] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-6 py-3.5 text-sm font-semibold transition-all border-b-[3px] -mb-px ${
                    activeTab === t
                      ? "text-purple-700 border-purple-600"
                      : "text-gray-400 border-transparent hover:text-purple-600"
                  }`}
                >
                  {t === "topup" ? "Top Up" : t === "income" ? "Income" : "Withdraw"}
                </button>
              ))}
            </div>

            {/* ── TOP UP ── */}
            <AnimatePresence mode="wait">
              {activeTab === "topup" && (
                <motion.div
                  key="topup"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="p-7"
                >
                  {/* Account card */}
                  <div className="flex items-center gap-4 bg-gray-50 border border-gray-100 rounded-2xl p-4 mb-6">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-extrabold flex-shrink-0" style={{ background: "linear-gradient(135deg,#6c3de8,#ec4899)" }}>
                      G
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">GamerPro_88</p>
                      <p className="text-xs text-gray-400 mt-0.5">ID: 10248576</p>
                    </div>
                    <div className="ml-auto text-right">
                      <p className="text-[10.5px] text-gray-400 uppercase tracking-wide mb-1">Coins</p>
                      <p className="text-xl font-extrabold text-purple-700">🪙 350</p>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Select a package</p>
                  <div className="grid grid-cols-5 gap-3 mb-6">
                    {COIN_PACKS.map((p, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedPack(i)}
                        className={`relative flex flex-col items-center gap-1.5 py-5 px-2 rounded-2xl border-2 transition-all ${
                          selectedPack === i
                            ? "border-purple-600 bg-purple-50 shadow-md shadow-purple-100"
                            : "border-gray-200 hover:border-purple-300 hover:-translate-y-0.5"
                        }`}
                      >
                        <span className="text-[26px]">🪙</span>
                        <span className="text-2xl font-black text-purple-700 leading-none">{p.coins.toLocaleString()}</span>
                        <span className="text-[11px] text-gray-400 font-semibold">Coins</span>
                        <span className="text-[15px] font-bold text-gray-900 mt-1">₱{p.actual.toLocaleString()}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      disabled={selectedPack === null}
                      onClick={() => selectedPack !== null && setModalStep("bill")}
                      className="px-10 py-3.5 rounded-xl font-bold text-base text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98]"
                      style={{ background: "linear-gradient(135deg,#6c3de8,#a855f7)", boxShadow: "0 4px 14px rgba(108,61,232,.3)", minWidth: 220 }}
                    >
                      {selectedPack !== null
                        ? `Pay Now — ₱${COIN_PACKS[selectedPack].actual.toLocaleString()}`
                        : "Select a package to continue"}
                    </button>
                    <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
                      By completing this purchase, you agree to our Top-Up Terms. Coins are non-refundable.
                    </p>
                  </div>

                  {/* Recent history */}
                  <div className="flex items-center justify-between mt-7 mb-3">
                    <p className="text-sm font-bold text-gray-700">Recent Top-Up History</p>
                    <button onClick={() => openDrawer("topup")} className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors">
                      View All ›
                    </button>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {["Date", "Package", "Paid", "Coins Added", "Status"].map((h) => (
                          <th key={h} className="text-left py-2 px-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {TOPUP_HISTORY.slice(0, 3).map((row, i) => (
                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          {row.cells.map((cell, j) => (
                            <td key={j} className="py-3 px-2 text-gray-700">
                              {j === 4 ? <StatusBadge status={row.status} label={cell} /> : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}

              {/* ── INCOME ── */}
              {activeTab === "income" && (
                <motion.div
                  key="income"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="p-7"
                >
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {[
                      { label: "This Month Earned", value: "💎 1,240", sub: "From 18 completed orders", color: "text-blue-600" },
                      { label: "Pending Release", value: "⏳ 320", sub: "3 orders in progress", color: "text-amber-600" },
                      { label: "All-Time Earned", value: "💎 12,480", sub: "Since account creation", color: "text-emerald-600" },
                    ].map(({ label, value, sub, color }) => (
                      <div key={label} className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
                        <p className="text-xs text-gray-400 font-semibold mb-2">{label}</p>
                        <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
                        <p className="text-xs text-gray-400 mt-1">{sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* Month selector */}
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => monthIdx > 0 && setIncomeMonth(months[monthIdx - 1])}
                        disabled={monthIdx === 0}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="px-4 py-1.5 rounded-lg bg-gray-100 text-sm font-semibold text-gray-700 min-w-[110px] text-center">
                        {incomeMonth}
                      </span>
                      <button
                        onClick={() => monthIdx < months.length - 1 && setIncomeMonth(months[monthIdx + 1])}
                        disabled={monthIdx === months.length - 1}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {["Date", "Order ID", "User", "Service", "Diamonds Earned", "Status"].map((h) => (
                          <th key={h} className="text-left py-2 px-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {INCOME_HISTORY.map((row, i) => (
                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          {row.cells.map((cell, j) => (
                            <td key={j} className="py-3 px-2 text-gray-700">
                              {j === 5 ? (
                                <StatusBadge status={row.status} label={cell} />
                              ) : j === 4 ? (
                                <span className="text-blue-600 font-semibold">{cell}</span>
                              ) : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex justify-end mt-4">
                    <button onClick={() => openDrawer("income")} className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors">
                      View All Income ›
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── WITHDRAW ── */}
              {activeTab === "withdraw" && (
                <motion.div
                  key="withdraw"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="p-7"
                >
                  {/* Withdraw card */}
                  <div
                    className="rounded-2xl p-6 mb-6"
                    style={{ background: "linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#4c1d95 100%)" }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-bold text-white/60 uppercase tracking-widest">Available for Withdrawal</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-white">💎 2,148</span>
                          <span className="text-lg font-semibold text-purple-300">Diamonds</span>
                        </div>
                        <p className="text-sm text-purple-200">
                          Settlement rate: 1 Diamond = ₱0.58 &nbsp;·&nbsp; Fee: 1.5% + ₱15
                        </p>
                        <p className="text-base font-bold text-emerald-300">≈ ₱1,221.84 estimated payout</p>
                        <p className="text-xs text-white/40">Minimum withdrawal: 1,000 Diamonds</p>
                      </div>
                      <button
                        onClick={handleWithdrawAll}
                        className="flex-shrink-0 px-6 py-3 rounded-xl font-bold text-sm text-white transition-all hover:opacity-90 active:scale-[0.97]"
                        style={{ background: "rgba(255,255,255,.15)", border: "1.5px solid rgba(255,255,255,.3)" }}
                      >
                        Withdraw All
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/10">
                      {[
                        { label: "Pending", value: "⏳ 320" },
                        { label: "All-Time Earned", value: "💎 12,480" },
                        { label: "Total Withdrawn", value: "₱3,760.00" },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <p className="text-[11px] text-white/40 font-semibold uppercase tracking-wide mb-1">{label}</p>
                          <p className="text-base font-bold text-white">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent history */}
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-gray-700">Recent Withdrawal History</p>
                    <button onClick={() => openDrawer("withdraw")} className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors">
                      View All ›
                    </button>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {["Date", "Diamonds", "Fee", "Amount Received", "Status"].map((h) => (
                          <th key={h} className="text-left py-2 px-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {WITHDRAW_HISTORY.slice(0, 3).map((row, i) => (
                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          {row.cells.map((cell, j) => (
                            <td key={j} className="py-3 px-2 text-gray-700">
                              {j === 4 ? (
                                <StatusBadge status={row.status} label={cell} />
                              ) : j === 3 && cell !== "—" ? (
                                <span className="text-emerald-600 font-semibold">{cell}</span>
                              ) : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* ── Modals ── */}
      <BillModal
        open={modalStep === "bill"}
        pack={selectedPack !== null ? COIN_PACKS[selectedPack] : null}
        onClose={() => setModalStep("none")}
        onCheckout={(m) => { setPayMethod(m); setModalStep("cashier"); }}
      />
      <CashierModal
        open={modalStep === "cashier"}
        pack={selectedPack !== null ? COIN_PACKS[selectedPack] : null}
        payMethod={payMethod}
        onClose={() => setModalStep("none")}
        onBack={() => setModalStep("bill")}
      />
      <WithdrawConfirmModal
        open={modalStep === "withdraw-confirm"}
        onClose={() => setModalStep("none")}
        onConfirm={handleWithdrawConfirm}
        onChangeAccount={() => setModalStep("account-mgmt")}
        defaultAccount={defaultAccount}
      />
      <AccountMgmtModal
        open={modalStep === "account-mgmt"}
        accounts={accounts}
        onClose={() => setModalStep("withdraw-confirm")}
        onAddAccount={() => setModalStep("add-account")}
        onSetDefault={handleSetDefault}
        onDelete={handleDeleteAccount}
      />
      <AddAccountModal
        open={modalStep === "add-account"}
        onClose={() => setModalStep("account-mgmt")}
        onSave={handleAddAccount}
      />

      {/* ── History Drawer ── */}
      <HistoryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        type={drawerType}
      />
    </div>
  );
}
