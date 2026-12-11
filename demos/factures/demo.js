import { extractInvoice, invoiceCsv } from "./extraction.js"

const english = document.documentElement.lang === "en"
const copy = english ? {
  values: ["Supplier", "Date", "Subtotal", "Tax", "Total due"],
  statuses: ["Valid", "Missing", "Conflicting values", "Invalid format", "Total mismatch"],
  headers: ["Field", "Extracted value", "Check"],
  review: "Manual review required.",
  success: "All fields passed validation.",
  mismatch: "The total differs from subtotal plus tax by",
  matched: "The total matches subtotal plus tax.",
  incomplete: "A valid subtotal, tax and total are required for the arithmetic check.",
} : {
  values: ["Fournisseur", "Date", "Total HT", "TVA", "Total TTC"],
  statuses: ["Valide", "Manquant", "Valeurs différentes", "Format invalide", "Total incohérent"],
  headers: ["Champ", "Valeur extraite", "Contrôle"],
  review: "Revue manuelle requise.",
  success: "Tous les champs sont valides.",
  mismatch: "Écart entre le total TTC et la somme du total HT et de la TVA",
  matched: "Le total TTC correspond à la somme du total HT et de la TVA.",
  incomplete: "Le contrôle du total nécessite un montant HT, une TVA et un total TTC valides.",
}
const labels = Object.fromEntries(
  ["supplier", "date", "subtotal", "tax", "total"].map((key, i) => [key, copy.values[i]]),
)
const statuses = Object.fromEntries(
  ["ok", "missing", "ambiguous", "invalid", "mismatch"].map((key, i) => [key, copy.statuses[i]]),
)
const form = document.querySelector("#invoice-form")
const input = document.querySelector("#invoice")
const table = document.querySelector("#extracted-fields")
const feedback = document.querySelector("#validation")
const download = document.querySelector("#download")
const reset = document.querySelector("#reset")
const example = input.value
let result

function analyze() {
  result = extractInvoice(input.value)
  table.replaceChildren()
  for (const [key, field] of Object.entries(result.fields)) {
    const row = table.insertRow()
    const heading = document.createElement("th")
    heading.scope = "row"
    heading.textContent = labels[key]
    row.append(heading)
    row.insertCell().textContent = field.value || "—"
    const check = row.insertCell()
    check.textContent = statuses[field.status]
    check.className = field.status === "ok" ? "valid" : "review"
  }
  const { difference, needsReview } = result
  let check = difference === null ? copy.incomplete : copy.matched
  if (difference !== null && difference !== 0n) {
    const absolute = difference < 0n ? -difference : difference
    const decimal = english ? "." : ","
    const amount = (absolute / 100n) + decimal + String(absolute % 100n).padStart(2, "0")
    check = english ? copy.mismatch + " " + amount + "." : copy.mismatch + " : " + amount + "."
  }
  feedback.className = needsReview ? "review" : "valid"
  feedback.textContent = (needsReview ? copy.review : copy.success) + " " + check
  download.disabled = false
}

form.addEventListener("submit", event => {
  event.preventDefault()
  analyze()
})
reset.addEventListener("click", () => {
  input.value = example
  analyze()
})
input.addEventListener("input", () => {
  download.disabled = true
  table.replaceChildren()
  feedback.className = ""
  feedback.textContent = english ? "Analyze the edited invoice to update the results."
    : "Analysez la facture modifiée pour actualiser les résultats."
})
download.addEventListener("click", () => {
  const csv = invoiceCsv(result.fields, labels, statuses, copy.headers)
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "facture-extraction.csv"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})
analyze()
