
import { auth, db } from "../firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const form = document.getElementById("productForm");
const message = document.getElementById("message");
const productList = document.getElementById("productList");

let autorise = false;

// Vérifier que la personne connectée est administratrice
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  try {
    const adminRef = doc(db, "admins", user.uid);
    const adminSnap = await getDoc(adminRef);

    if (!adminSnap.exists() || adminSnap.data().role !== "admin") {
      await signOut(auth);
      window.location.href = "./index.html";
      return;
    }

    autorise = true;
    chargerProduits();

  } catch (error) {
    message.textContent = "Erreur de vérification : " + error.message;
  }
});

// Ajouter un produit
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!autorise) {
    message.textContent = "Accès administrateur non vérifié.";
    return;
  }

  const nom = document.getElementById("nom").value.trim();
const prix = Number(document.getElementById("prix").value);
const stock = Number(document.getElementById("stock").value);
const description = document.getElementById("description").value.trim();
const fichier = document.getElementById("imageFile").files[0];

if (!nom || !Number.isSafeInteger(prix) || prix < 0 ||
    !Number.isSafeInteger(stock) || stock < 0 || !fichier) {
  message.textContent = "Vérifie le nom, le prix, le stock et la photo.";
  return;
}

if (!fichier.type.startsWith("image/")) {
  message.textContent = "Choisis un fichier image valide.";
  return;
}

message.textContent = "Envoi de la photo en cours...";

try {
  const donnees = new FormData();
  donnees.append("file", fichier);
  donnees.append("upload_preset", "lilish_upload");

  const reponse = await fetch(
    "https://api.cloudinary.com/v1_1/tm8of87i/image/upload",
    {
      method: "POST",
      body: donnees
    }
  );

  if (!reponse.ok) {
    throw new Error("Impossible d'envoyer la photo.");
  }

  const resultatImage = await reponse.json();
  const imageUrl = resultatImage.secure_url;

  message.textContent = "Enregistrement du produit...";

  await addDoc(collection(db, "produits"), {
    nom,
    prix,
    stock,
    imageUrl,
    description,
    actif: true,
    dateCreation: serverTimestamp()
  });

  message.textContent = "Produit enregistré avec succès !";
  form.reset();
  imagePreview.style.display = "none";
  imagePreview.removeAttribute("src");

  await chargerProduits();

} catch (error) {
  message.textContent = "Erreur : " + error.message;
}
});

// Afficher les produits
async function chargerProduits() {
  productList.textContent = "Chargement...";

  try {
    const resultat = await getDocs(collection(db, "produits"));

    productList.replaceChildren();

    if (resultat.empty) {
      productList.textContent = "Aucun produit enregistré pour le moment.";
      return;
    }

    resultat.forEach((element) => {
      const produit = element.data();

      const ligne = document.createElement("div");
      ligne.className = "product";

      const image = document.createElement("img");
      image.src = produit.imageUrl || "";
      image.alt = produit.nom || "Produit";
      image.addEventListener("error", () => {
        image.style.visibility = "hidden";
      });

      const infos = document.createElement("div");
      infos.className = "product-info";

      const nom = document.createElement("strong");
      nom.textContent = produit.nom || "Sans nom";

      const details = document.createElement("p");
      details.textContent =
        `${Number(produit.prix || 0).toLocaleString("fr-FR")} FCFA · Stock : ${Number(produit.stock || 0)}`;

      infos.append(nom, details);

      const bouton = document.createElement("button");
      bouton.className = "delete";
      bouton.textContent = "Supprimer";

      bouton.addEventListener("click", async () => {
        if (!confirm("Veux-tu vraiment supprimer ce produit ?")) return;

        try {
          await deleteDoc(doc(db, "produits", element.id));
          await chargerProduits();
        } catch (error) {
          alert("Impossible de supprimer : " + error.message);
        }
      });

      const actions = document.createElement("div");
actions.style.display = "flex";
actions.style.gap = "8px";

const modifier = document.createElement("button");
modifier.textContent = "Modifier";
modifier.className = "edit";

modifier.addEventListener("click", async () => {
  const nouveauNom = prompt("Nouveau nom :", produit.nom);
  if (nouveauNom === null || !nouveauNom.trim()) return;

  const nouveauPrix = prompt("Nouveau prix en FCFA :", produit.prix);
  if (nouveauPrix === null) return;

  const nouveauStock = prompt("Nouveau stock :", produit.stock);
  if (nouveauStock === null) return;

  const prix = Number(nouveauPrix);
  const stock = Number(nouveauStock);

  if (!Number.isSafeInteger(prix) || prix < 0 ||
      !Number.isSafeInteger(stock) || stock < 0) {
    alert("Prix ou stock invalide.");
    return;
  }

  try {
    await updateDoc(doc(db, "produits", element.id), {
      nom: nouveauNom.trim(),
      prix,
      stock
    });

    alert("Produit modifié avec succès !");
    await chargerProduits();

  } catch (error) {
    alert("Erreur : " + error.message);
  }
});

actions.append(modifier, bouton);
ligne.append(image, infos, actions);
productList.appendChild(ligne);
    });

  } catch (error) {
    productList.textContent = "Erreur de chargement : " + error.message;
  }
}
const imageFile = document.getElementById("imageFile");
const imagePreview = document.getElementById("imagePreview");

imageFile.addEventListener("change", () => {
  const fichier = imageFile.files[0];

  if (fichier) {
    imagePreview.src = URL.createObjectURL(fichier);
    imagePreview.style.display = "block";
  } else {
    imagePreview.style.display = "none";
  }
});