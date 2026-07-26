import api from "./api";

export const getInvoices = () => api.get("/api/invoices");
export const createInvoice = (invoiceData) => api.post("/api/invoices", invoiceData);
export const recordPayment = (id, paymentData) => api.post(`/api/invoices/${id}/payment`, paymentData);
export const deleteInvoice = (id) => api.delete(`/api/invoices/${id}`);
