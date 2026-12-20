
import { auth, db } from "../firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

import {
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const orders = document.getElementById("orders");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  try {
    const adminRef = doc(db, "admins", user.uid);
    const adminDoc = await getDoc(adminRef);

    if (!adminDoc.exists() || adminDoc.data().role !== "admin") {
      await signOut(auth);
      window.location.href = "./index.html";
      return;
    }

    await chargerCommandes();

  } catch (error) {
    orders.textContent = "Erreur : " + error.message;
  }
});

function afficherValeur(valeur) {
  if (valeur === null || valeur === undefined) return "Non renseigné";

  if (typeof valeur === "object" && valeur.seconds) {
    return new Date(valeur.seconds * 1000).toLocaleString("fr-FR");
  }

  if (typeof valeur === "object") {
    return JSON.stringify(valeur, null, 2);
  }

  return String(valeur);
}

async function chargerCommandes() {
  orders.textContent = "Chargement des commandes...";

  try {
    const resultat = await getDocs(collection(db, "commandes"));

    orders.replaceChildren();

    if (resultat.empty) {
      orders.textContent = "Aucune commande pour le moment.";
      return;
    }

    resultat.forEach((element) => {
      const commande = element.data();

      const carte = document.createElement("article");
      carte.className = "order";

      const titre = document.createElement("h3");
      titre.textContent = "Commande #" + element.id.slice(0, 8);

      carte.appendChild(titre);

      Object.entries(commande).forEach(([cle, valeur]) => {
        const ligne = document.createElement("p");

        ligne.textContent =
          cle + " : " + afficherValeur(valeur);

        carte.appendChild(ligne);
      });
const statut = document.createElement("select");

const statuts = [
  "Nouvelle",
  "Confirmée",
  "En préparation",
  "Expédiée",
  "Livrée",
  "Annulée"
];

const statutActuel = commande.statut || "Nouvelle";

statuts.forEach((nomStatut) => {
  const option = document.createElement("option");
  option.value = nomStatut;
  option.textContent = nomStatut;
  statut.appendChild(option);
});

statut.value = statutActuel;

statut.addEventListener("change", async () => {
  try {
    await updateDoc(doc(db, "commandes", element.id), {
      statut: statut.value
    });

    alert("Statut de la commande mis à jour !");
  } catch (error) {
    alert("Erreur : " + error.message);
  }
});

carte.appendChild(statut);
      orders.appendChild(carte);
    });

  } catch (error) {
    orders.textContent =
      "Impossible de charger les commandes : " + error.message;
  }
}
