
import { CATEGORIES, CONFIG, PRODUCTS as LOCAL_PRODUCTS } from "./products.js";

/* ---------- Configuration ---------- */

let currentCategory = "Tous";
let PRODUCTS = [...LOCAL_PRODUCTS];

/* ---------- Utilitaires ---------- */

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function whatsappUrl(message) {
  const text = message ? "?text=" + encodeURIComponent(message) : "";
  return "https://wa.me/" + CONFIG.phone + text;
}

/* ---------- Animations ---------- */

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 })
  : null;

function reveal(element) {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("in");
}

/* ---------- Contact ---------- */

function setupContactLinks() {
  document.querySelectorAll("[data-whatsapp]").forEach(function (link) {
    link.href = whatsappUrl();
  });

  document.querySelectorAll("[data-tel]").forEach(function (link) {
    link.href = "tel:+" + CONFIG.phone;
  });

  document.querySelectorAll("[data-phone-text]").forEach(function (el) {
    el.textContent = CONFIG.phoneText;
  });
}

/* ---------- Bandeau défilant ---------- */

function setupMarquee() {
  const track = document.querySelector(".marquee__track");
  if (track) track.innerHTML = track.innerHTML.repeat(4);
}

/* ---------- Boutique ---------- */

function renderTabs() {
  const tabs = document.getElementById("tabs");
  if (!tabs) return;

  tabs.innerHTML = "";

  CATEGORIES.forEach(function (category) {
    const button = document.createElement("button");
    button.className = "tab";
    button.textContent = category;
    button.setAttribute("aria-pressed", category === currentCategory);

    button.addEventListener("click", function () {
      currentCategory = category;
      renderTabs();
      renderGrid();
    });

    tabs.appendChild(button);
  });
}

function productPhoto(product) {
  if (product.imageUrl || product.image) {
    return '<img src="' +
      escapeHtml(product.imageUrl || product.image) +
      '" alt="' + escapeHtml(product.nom || product.name) +
      '" loading="lazy">';
  }

  const drawing = product.drawing || "shoe";
  const box = drawing === "gloss" ? "60 120" : "120 100";

  return '<svg viewBox="0 ' + box +
    '" aria-hidden="true"><use href="#' +
    escapeHtml(drawing) + '"/></svg>';
}

function productCard(product) {
  const name = product.nom || product.name || "Produit";
  const category = product.categorie || product.category || "Divers";
  const price = Number(product.prix ?? 0);
  const stockValue = Number(product.stock);
  const stock = product.stock == null || !Number.isFinite(stockValue)
    ? null
    : stockValue;

  const formattedPrice = price > 0
    ? price.toLocaleString("fr-FR") + " FCFA"
    : "Demande le prix";

  let stockText = "";
  let stockClass = "";

  if (stock === null) {
    stockText = "Disponibilité à confirmer";
    stockClass = "unknown";
  } else if (stock <= 0) {
    stockText = "Rupture de stock";
    stockClass = "out";
  } else if (stock <= 5) {
    stockText = "Stock faible";
    stockClass = "low";
  } else {
    stockText = "Disponible";
    stockClass = "available";
  }

  const message = "Bonjour, je suis intéressé(e) par : " + name;
  const description = product.description
    ? '<p class="card__description">' + escapeHtml(product.description) + '</p>'
    : "";

  const card = document.createElement("article");
  card.className = "card reveal";

  card.innerHTML =
    '<div class="card__photo tone-' +
      escapeHtml(product.tone || "mist") + '">' +
      '<span class="card__tag">' + escapeHtml(category) + '</span>' +
      productPhoto(product) +
    '</div>' +
    '<h3>' + escapeHtml(name) + '</h3>' +
    description +
    '<div class="card__price">' + escapeHtml(formattedPrice) + '</div>' +
    '<div class="product-stock ' + stockClass + '">' +
      stockText +
    '</div>' +
    '<a class="btn btn--small" href="' +
      whatsappUrl(message) +
      '" target="_blank" rel="noopener">Commander</a>';

  if (stock !== null && stock <= 0) {
    const orderLink = card.querySelector(".btn");
    orderLink.removeAttribute("href");
    orderLink.setAttribute("aria-disabled", "true");
    orderLink.textContent = "Indisponible";
  }

  return card;
}

function renderGrid() {
  const grid = document.getElementById("grid");
  if (!grid) return;

  grid.innerHTML = "";

  const filteredProducts = PRODUCTS.filter(function (product) {
    const category = product.categorie || product.category || "Divers";

    return currentCategory === "Tous" ||
      category === currentCategory;
  });

  filteredProducts.forEach(function (product) {
    const card = productCard(product);
    grid.appendChild(card);
    reveal(card);
  });

  if (filteredProducts.length === 0) {
    grid.innerHTML = "<p>Aucun produit disponible dans cette catégorie.</p>";
  }
}

/* ---------- Chargement Firebase ---------- */

async function loadProducts() {
  const grid = document.getElementById("grid");
  const status = document.getElementById("catalogue-status");

  try {
    const { db } = await import("../firebase.js");
    const { collection, getDocs } = await import(
      "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js"
    );

    const snapshot = await getDocs(collection(db, "produits"));

    const remoteProducts = snapshot.docs
      .map(function (document) {
        return document.data();
      })
      .filter(function (product) {
        return product.actif === true;
      });

    if (remoteProducts.length > 0) {
      PRODUCTS = remoteProducts;
      if (status) status.textContent = "";
    } else if (status) {
      status.textContent = "Catalogue indicatif — écris-nous pour confirmer les disponibilités.";
    }

    renderGrid();

  } catch (error) {
    console.error("Erreur de chargement des produits :", error);

    if (status) {
      status.textContent = "Catalogue indicatif — écris-nous pour confirmer les disponibilités.";
    }
    if (grid && PRODUCTS.length === 0) {
      grid.innerHTML = "<p>Impossible de charger les produits. Réessaie plus tard.</p>";
    }
  }
}

/* ---------- Démarrage ---------- */

setupContactLinks();
setupMarquee();
document.querySelectorAll(".reveal:not(.card)").forEach(reveal);

renderTabs();
renderGrid();
loadProducts();
