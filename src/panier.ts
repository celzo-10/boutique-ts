import type { LignePanier, Produit } from "./types.ts";

// Ces fonctions ne modifient jamais le tableau reçu : elles en renvoient un nouveau.

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  if (quantiteDans(panier, produit.id) >= produit.stock) return panier;
  const existe = panier.some((ligne) => ligne.produit.id === produit.id);
  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }
  return panier.map((ligne) =>
    ligne.produit.id === produit.id ? { ...ligne, quantite: ligne.quantite + 1 } : ligne,
  );
}

export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
}
export function quantiteDans(panier:LignePanier[], idProduit: number): number {
  return panier.find((l) => l.produit.id === idProduit)?.quantite ?? 0;
}
export function changeQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
   .map((l) =>
    l.produit.id === idProduit
      ? { ...l, quantite: Math.min(l.quantite + ecart, l.produit.stock) }
      : l,
  )
  .filter((l) => l.quantite > 0);
   
}
