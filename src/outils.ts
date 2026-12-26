import type { LignePanier, Produit, Tri} from "./types.ts";
const formateur = new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF" });

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun": 
      return [...produits];
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
  }
}

export function estTri(valeur: string): valeur is Tri { 
 return ["aucun", "prix-croissant", "prix-decroissant", "nom"].includes(valeur);
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(panier.map((l) => ({ id: l.produit.id, quantite: l.quantite })));
}

export function texteVersPanier(texte: string | null, catalogue: Produit[]): LignePanier[] {
  if (texte === null) return [];
  try {
    const donnees: unknown = JSON.parse(texte);
    if (!Array.isArray(donnees)) return [];
    const panier: LignePanier[] = [];
    for (const element of donnees as unknown[]) {
      if (typeof element !== "object" || element === null) continue;
      if (!("id" in element) || !("quantite" in element)) continue;
      const { id, quantite } = element;
      if (typeof quantite !== "number" || !Number.isInteger(quantite) || quantite < 1) continue;
      const produit = catalogue.find((p) => p.id === id);
      if (!produit || produit.stock === 0) continue;
      if (panier.some((l) => l.produit.id === produit.id)) continue;
      panier.push({ produit, quantite: Math.min(quantite, produit.stock) });
    }
    return panier;
  } catch {
    return [];
  }
}
