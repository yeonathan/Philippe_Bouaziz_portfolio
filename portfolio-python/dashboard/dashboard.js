const jeu = document.querySelector("#jeu");
const groupe = document.querySelector("#groupe");
const mesure = document.querySelector("#mesure");
const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

function somme(valeurs) {
  return valeurs.reduce((total, valeur) => total + valeur, 0);
}

function afficher(indicateurs, titre, barres, colonnes, lignes) {
  document.querySelector("#indicateurs").innerHTML = indicateurs.map(
    ([nom, valeur]) => `<div class="indicateur">${nom}<strong>${valeur}</strong></div>`
  ).join("");
  document.querySelector("#titre-graphique").textContent = titre;
  const max = Math.max(1, ...barres.map(([, valeur]) => valeur));
  document.querySelector("#barres").innerHTML = barres.map(
    ([nom, valeur, etiquette]) => `<div class="barre"><span>${nom}</span>
      <div class="piste" aria-hidden="true"><div class="remplissage" style="width:${100 * valeur / max}%"></div></div>
      <span class="valeur">${etiquette}</span></div>`
  ).join("");
  document.querySelector("#colonnes").innerHTML =
    `<tr>${colonnes.map(nom => `<th scope="col">${nom}</th>`).join("")}</tr>`;
  document.querySelector("#lignes").innerHTML = lignes.map(
    ligne => `<tr>${ligne.map(valeur => `<td>${valeur}</td>`).join("")}</tr>`
  ).join("");
}

function afficherIris() {
  const lignes = donnees.iris.filter(fleur => !groupe.value || fleur.groupe === groupe.value);
  const valeurs = lignes.map(fleur => fleur.dimensions[mesure.selectedIndex]);
  const distribution = Array.from({ length: 8 }, (_, index) => {
    const total = valeurs.filter(valeur => Math.floor(valeur) === index).length;
    return [`${index} à < ${index + 1} cm`, total, nombre.format(total)];
  }).filter(([, total]) => total > 0);
  afficher([
    ["Observations", lignes.length],
    ["Moyenne", `${nombre.format(somme(valeurs) / valeurs.length)} cm`],
    ["Minimum", `${nombre.format(Math.min(...valeurs))} cm`],
    ["Maximum", `${nombre.format(Math.max(...valeurs))} cm`],
  ], `Distribution · ${mesure.selectedOptions[0].textContent}`, distribution,
  ["Espèce", "Mesure (cm)"], lignes.map((fleur, index) => [fleur.groupe, nombre.format(valeurs[index])]));
}

function afficherVentes() {
  const lignes = donnees.ventes.filter(ligne => !groupe.value || ligne.produit === groupe.value);
  const parMois = new Map();
  for (const { mois, unites, prix } of lignes) {
    parMois.set(mois, (parMois.get(mois) ?? 0) + unites * Math.round(prix * 100));
  }
  const barres = [...parMois].map(([mois, centimes]) => [mois, centimes, euros.format(centimes / 100)]);
  afficher([
    ["Chiffre d’affaires", euros.format(somme([...parMois.values()]) / 100)],
    ["Unités vendues", nombre.format(somme(lignes.map(ligne => ligne.unites)))],
    ["Mois couverts", parMois.size],
  ], "Chiffre d’affaires mensuel", barres, ["Mois", "Produit", "Unités", "Chiffre d’affaires"],
  lignes.map(({ mois, produit, unites, prix }) => [mois, produit, unites, euros.format(unites * prix)]));
}

function actualiser() {
  if (jeu.value === "iris") afficherIris();
  else afficherVentes();
}

function changerJeu() {
  const iris = jeu.value === "iris";
  document.querySelector("#libelle-groupe").textContent = iris ? "Espèce" : "Produit";
  document.querySelector("#choix-mesure").hidden = !iris;
  document.querySelector("#source").textContent = iris ? "Mesures réelles · jeu Iris" : "Transactions simulées · année 2025";
  const groupes = new Set(donnees[jeu.value].map(ligne => iris ? ligne.groupe : ligne.produit));
  groupe.replaceChildren(new Option(iris ? "Toutes les espèces" : "Tous les produits", ""));
  for (const nom of groupes) groupe.add(new Option(nom, nom));
  actualiser();
}

jeu.addEventListener("change", changerJeu);
groupe.addEventListener("change", actualiser);
mesure.addEventListener("change", actualiser);
changerJeu();
