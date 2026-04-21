// services/transactionService.js — Transaction and analytics API calls
//
// All functions return the `.data` from Axios responses (i.e. the JSON body).

import api from './api'

// ── CRUD ──────────────────────────────────────────────────────────────────────

/**
 * Fetch a paginated, filtered list of transactions.
 *
 * @param {Object} params - Query params (type, category, date_from, date_to,
 *                          search, sort_by, order, page, per_page)
 * @returns {Promise<{ items, total, page, per_page, total_pages }>}
 */
export async function getTransactions(params = {}) {
  const res = await api.get('/transactions/', { params })
  return res.data
}

/**
 * Get a single transaction by ID.
 */
export async function getTransaction(id) {
  const res = await api.get(`/transactions/${id}`)
  return res.data
}

/**
 * Create a new transaction.
 * @param {{ type, amount, category, description, date }} data
 */
export async function createTransaction(data) {
  const res = await api.post('/transactions/', data)
  return res.data
}

/**
 * Update an existing transaction (partial update — only send changed fields).
 */
export async function updateTransaction(id, data) {
  const res = await api.put(`/transactions/${id}`, data)
  return res.data
}

/**
 * Delete a transaction by ID.
 */
export async function deleteTransaction(id) {
  await api.delete(`/transactions/${id}`)
}

/**
 * Download all (filtered) transactions as a CSV file.
 * Triggers a browser file download.
 */
export async function exportCsv(params = {}) {
  const res = await api.get('/transactions/export/csv', {
    params,
    responseType: 'blob', // Important: receive binary data
  })
  // Create a temporary <a> tag to trigger the download
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', 'transactions.csv')
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

// ── Analytics ─────────────────────────────────────────────────────────────────

/** Financial summary: total income, expenses, balance, counts. */
export async function getSummary() {
  const res = await api.get('/analytics/summary')
  return res.data
}

/** Expense totals grouped by category. */
export async function getByCategory() {
  const res = await api.get('/analytics/by-category')
  return res.data
}

/** Monthly income vs expenses data for charts. */
export async function getMonthly() {
  const res = await api.get('/analytics/monthly')
  return res.data
}
