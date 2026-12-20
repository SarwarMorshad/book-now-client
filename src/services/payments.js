import api from "./api";

export const createPaymentIntent = async (bookingId) =>
  (await api.post("/payments/create-payment-intent", { bookingId })).data.clientSecret;
export const recordPayment = (bookingId, paymentIntentId) =>
  api.post("/payments/confirm-payment", { bookingId, paymentIntentId });
export const getPayments = async () => (await api.get("/payments/transactions")).data.transactions;
