const aliases = {
  supplier: ["fournisseur", "emetteur", "vendeur", "societe", "supplier", "vendor"],
  date: ["date", "date de facture", "emise le", "facture le", "invoice date"],
  subtotal: ["total ht", "sous-total", "montant ht", "subtotal"],
  tax: ["tva", "montant tva", "tax", "vat"],
  total: ["total ttc", "montant a regler", "net a payer", "total du", "total due", "amount due"],
}

export function extractInvoice(text) {
  const values = Object.fromEntries(Object.keys(aliases).map(key => [key, []]))
  for (const line of text.split(/\r?\n/)) {
    const separator = line.indexOf(":")
    if (separator < 0) continue
    const label = line.slice(0, separator).trim().normalize("NFD")
      .replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ")
    const value = line.slice(separator + 1).trim()
    const field = Object.keys(aliases).find(key => aliases[key].includes(label))
    if (field && value && !values[field].includes(value)) values[field].push(value)
  }

  const fields = Object.fromEntries(Object.entries(values).map(([key, matches]) => {
    const value = matches.join(" / ")
    const amount = ["subtotal", "tax", "total"].includes(key) ? toCents(value) : null
    let status = "ok"
    if (!matches.length) status = "missing"
    else if (matches.length > 1) status = "ambiguous"
    else if (key === "date" && !validDate(value)) status = "invalid"
    else if (["subtotal", "tax", "total"].includes(key) && amount === null) status = "invalid"
    return [key, { value, status, amount }]
  }))

  const { subtotal, tax, total } = fields
  const canCompare = [subtotal, tax, total].every(field => field.status === "ok")
  const difference = canCompare ? total.amount - subtotal.amount - tax.amount : null
  if (difference !== null && difference !== 0n) total.status = "mismatch"
  return { fields, difference, needsReview: Object.values(fields).some(field => field.status !== "ok") }
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + "T00:00:00Z")
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function toCents(value) {
  const amount = value.replace(/^(CHF|EUR|€)\s*|\s*(CHF|EUR|€)$/gi, "").trim()
  if (!/^(?:\d+|\d{1,3}(?:[\s'’]\d{3})+)(?:[.,]\d{1,2})?$/.test(amount)) return null
  const [whole, fraction = ""] = amount.replace(/[\s'’]/g, "").split(/[.,]/)
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"))
}

export function invoiceCsv(fields, labels, statuses, headers) {
  const rows = Object.entries(fields).map(([key, { value, status }]) => [
    labels[key], value, statuses[status],
  ])
  return [headers, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n"
}

function csvCell(value) {
  const safe = /^\s*[=+\-@]/.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}
