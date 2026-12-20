
import { db } from "../firebase.js";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

// Ajouter un produit
export async function ajouterProduit(produit) {
  return await addDoc(collection(db, "produits"), {
    nom: produit.nom,
    description: produit.description,
    prix: Number(produit.prix),
    imageUrl: produit.imageUrl,
    stock: Number(produit.stock),
    actif: true,
    dateCreation: serverTimestamp()
  });
}

// Récupérer tous les produits
export async function obtenirProduits() {
  const resultat = await getDocs(collection(db, "produits"));

  return resultat.docs.map(element => ({
    id: element.id,
    ...element.data()
  }));
}

// Supprimer un produit
export async function supprimerProduit(id) {
  return await deleteDoc(doc(db, "produits", id));
}

// Modifier le stock
export async function modifierStock(id, nouvelleQuantite) {
  return await updateDoc(doc(db, "produits", id), {
    stock: Number(nouvelleQuantite)
  });
}

// Modifier un produit
export async function modifierProduit(id, modifications) {
  return await updateDoc(doc(db, "produits", id), modifications);
}
