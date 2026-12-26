import "./style.css";
import { catalogue } from "./catalogue.ts";
import {estTri, formatPrix, trierProduits, panierVersTexte, texteVersPanier } from "./outils.ts";
import type {Tri} from "./types.ts";
import { ajouterAuPanier, changerQuantite, nombreArticles, quantiteDans, retirerDuPanier,  codeValide, resumeCommande } from "./panier.ts";
import type { LignePanier, Produit } from "./types.ts";

// 1. Récupérer les éléments de la page. querySelector peut renvoyer null : on vérifie une fois pour toutes.
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider");

// 2. L'état de l'application : le contenu du panier
let panier: LignePanier[] = texteVersPanier(localStorage.getItem("boutique-panier"), catalogue);
let tri : Tri = "aucun";
const choixTri = trouver<HTMLSelectElement>("#tri");

const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCode = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLElement>("#message-promo");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
let codeApplique = "";

function afficherResume(): void {
  const resume = resumeCommande(panier, codeApplique);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
}

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  codeApplique = champCode.value;
  messagePromo.textContent = codeValide(codeApplique)
    ? "Code TERANGA10 appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherResume();
});

// 3. Le catalogue
function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);
  const stock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Ajouter au panier";

  if (produit.stock === 0) {
     stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if(reste === 0){
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent = reste <= 3 ? "Plus que " + reste  + " disponible(s)" : "En stock : " + reste;
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const filtres =  catalogue.filter((p) => {
    const bonneCategorie = categorie === "toutes" || p.categorie === categorie;
    const bonNom = p.nom.toLowerCase().includes(texte);
    return bonneCategorie && bonNom;
  });
  return trierProduits(filtres, tri);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

// 4. Le panier
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  const moins = document.createElement("button");
  moins.type = "button";
  moins.textContent = "-";
  moins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
  });

  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "+";
  plus.disabled = ligne.quantite >= ligne.produit.stock;
  plus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
  });

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.textContent = "Retirer";
  retirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  const texte = " " + ligne.produit.nom + " : " + formatPrix(ligne.produit.prix * ligne.quantite) + " ";
  li.append(moins, " " + ligne.quantite + " ", plus, texte, retirer);
  return li;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  afficherResume();
  compteur.textContent = String(nombreArticles(panier));
  messageVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  afficherCatalogue();
  localStorage.setItem("boutique-panier", panierVersTexte(panier));
}

// 5. Les filtres : on réaffiche le catalogue à chaque saisie ou changement de catégorie
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
boutonVider.addEventListener("click", () => {
  if (!confirm("Vider le panier ?")) return;
  panier = [];
  afficherPanier();
});
choixTri.addEventListener("change", () => {
  if (!estTri(choixTri.value)) return;
  tri = choixTri.value;
  afficherCatalogue();
});
afficherCatalogue();
afficherPanier();
