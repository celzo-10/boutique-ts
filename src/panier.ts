import type { LignePanier, Produit, Resume} from "./types.ts";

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
export function changerQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
   .map((l) =>
    l.produit.id === idProduit
      ? { ...l, quantite: Math.min(l.quantite + ecart, l.produit.stock) }
      : l,
  )
  .filter((l) => l.quantite > 0);
   
}

export const CODE_PROMO = "TERANGA10";
export const POURCENTAGE_REMISE = 10;
export const SEUIL_LIVRAISON_OFFERTE = 30000;
export const FRAIS_LIVRAISON = 2000;

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function  resumeCommande(panier: LignePanier[], code: string): Resume {
  const sousTotal = totalPanier(panier);
  const remise = codeValide(code) ? Math.round((sousTotal * POURCENTAGE_REMISE) / 100) : 0;
  const apresRemise = sousTotal - remise;
  const livraison = 
     panier.length === 0 || apresRemise >= SEUIL_LIVRAISON_OFFERTE ? 0 : FRAIS_LIVRAISON;
  return { sousTotal, remise, livraison, total: apresRemise + livraison};
 
}



