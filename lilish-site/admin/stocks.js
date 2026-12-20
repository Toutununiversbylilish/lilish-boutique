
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

const stockList = document.getElementById("stockList");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  try {
    const adminDoc = await getDoc(doc(db, "admins", user.uid));

    if (!adminDoc.exists() || adminDoc.data().role !== "admin") {
      await signOut(auth);
      window.location.href = "./index.html";
      return;
    }

    await chargerStocks();

  } catch (error) {
    stockList.textContent = "Erreur : " + error.message;
  }
});

async function chargerStocks() {
  stockList.textContent = "Chargement des stocks...";

  try {
    const resultat = await getDocs(collection(db, "produits"));

    stockList.replaceChildren();

    if (resultat.empty) {
      stockList.textContent = "Aucun produit enregistré.";
      return;
    }

    resultat.forEach((element) => {
      const produit = element.data();
      const quantite = Number(produit.stock || 0);

      const carte = document.createElement("article");
      carte.className = "product";

      const infos = document.createElement("div");
      infos.className = "product-info";

      const nom = document.createElement("strong");
      nom.textContent = produit.nom || "Produit sans nom";

      const etat = document.createElement("p");

      if (quantite === 0) {
        etat.textContent = "Rupture de stock";
        etat.className = "out";
      } else if (quantite <= 5) {
        etat.textContent = "Stock faible : " + quantite;
        etat.className = "low";
      } else {
        etat.textContent = "Disponible : " + quantite;
      }

      infos.append(nom, etat);

      const zone = document.createElement("div");
      zone.className = "quantity";

      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.step = "1";
      input.value = quantite;
      input.setAttribute("aria-label", "Nouvelle quantité");

      const bouton = document.createElement("button");
      bouton.textContent = "Enregistrer";

      bouton.addEventListener("click", async () => {
        const nouvelleQuantite = Number(input.value);

        if (!Number.isSafeInteger(nouvelleQuantite) ||
            nouvelleQuantite < 0) {
          alert("Entre une quantité valide.");
          return;
        }

        bouton.disabled = true;
        bouton.textContent = "Enregistrement...";

        try {
          await updateDoc(doc(db, "produits", element.id), {
            stock: nouvelleQuantite
          });

          await chargerStocks();

        } catch (error) {
          alert("Erreur : " + error.message);
          bouton.disabled = false;
          bouton.textContent = "Enregistrer";
        }
      });

      zone.append(input, bouton);
      carte.append(infos, zone);
      stockList.appendChild(carte);
    });

  } catch (error) {
    stockList.textContent = "Erreur de chargement : " + error.message;
  }
}
