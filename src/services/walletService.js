import { apiFetch } from "./api";

export const getWallet = async () =>
  apiFetch("/api/Wallet/Balance");

export const rechargeWallet = async (amount, paymentMethod = "Card") =>
  apiFetch("/api/Wallet/Recharge", {
    method: "POST",
    body: JSON.stringify({ amount, paymentMethod }),
  });

export const getTransactions = async () =>
  apiFetch("/api/Wallet/Transactions");
