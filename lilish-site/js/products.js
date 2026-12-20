/* =====================================================================
   TES INFORMATIONS ET TES ARTICLES
   C'est le seul fichier à modifier pour changer le numéro, les prix
   ou ajouter des articles.
   ===================================================================== */

/* ---------- Numéro de téléphone ---------- */
export const CONFIG = {
  phone: "22776404811",          // pour WhatsApp et l'appel : indicatif + numéro, sans « + » ni espaces
  phoneText: "+227 76 40 48 11"  // tel qu'il est affiché sur le site
};

/* ---------- Catégories (les boutons au-dessus des articles) ---------- */
export const CATEGORIES = ["Tous", "Chaussures", "Gloss", "Divers"];

/* ---------- Articles ----------
   Pour AJOUTER un article : copie une ligne { ... }, colle-la, puis change :
     name     : le nom de l'article
     category : "Chaussures", "Gloss" ou "Divers"
     price    : le prix, par exemple "7 500 FCFA"  (laisse "" si pas encore de prix)
     image    : le nom de ta photo, par exemple "images/escarpins.jpg"
                (laisse "" pour garder le dessin en attendant)
     drawing  : le dessin utilisé sans photo : "shoe", "sneaker", "gloss" ou "bag"
     tone     : la couleur de fond : "mist", "sand", "sage" ou "ivory"

   Pour les PHOTOS : mets-les dans le dossier « images ».
   Pour SUPPRIMER un article : efface sa ligne.
*/
export const PRODUCTS = [
  { name: "Escarpins élégants",  category: "Chaussures", price: "", image: "", drawing: "shoe",    tone: "mist"  },
  { name: "Sandales d’été",      category: "Chaussures", price: "", image: "", drawing: "shoe",    tone: "sand"  },
  { name: "Baskets confort",     category: "Chaussures", price: "", image: "", drawing: "sneaker", tone: "sage"  },
  { name: "Mules tendance",      category: "Chaussures", price: "", image: "", drawing: "shoe",    tone: "ivory" },
  { name: "Gloss rose brillant", category: "Gloss",      price: "", image: "", drawing: "gloss",   tone: "mist"  },
  { name: "Gloss nude",          category: "Gloss",      price: "", image: "", drawing: "gloss",   tone: "sand"  },
  { name: "Gloss volume",        category: "Gloss",      price: "", image: "", drawing: "gloss",   tone: "sage"  },
  { name: "Sac à main",          category: "Divers",     price: "", image: "", drawing: "bag",     tone: "ivory" }
];
