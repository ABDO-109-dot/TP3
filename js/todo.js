const bienvenue = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const nouvelleTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll("[data-filtre]");
const boutonSupprimerTerminees = document.querySelector("#supprimer-terminees");
const boutonDeconnexion = document.querySelector("#deconnexion");

const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username || !username.trim()) {
  window.location.href = "login.html";
}

const nomUtilisateur = username.trim();
bienvenue.textContent = `Bienvenue, ${nomUtilisateur} !`;

let taches = [];
let filtreActuel = "toutes";

async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");
    if (!reponse.ok) {
      throw new Error("Erreur lors du chargement des tâches.");
    }
    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    message.classList.add("erreur");
    message.textContent = "Impossible de charger les tâches.";
  } finally {
    chargement.hidden = true;
  }
}

function obtenirTachesFiltrees() {
  if (filtreActuel === "afaire") {
    return taches.filter(tache => !tache.terminee);
  }
  if (filtreActuel === "terminees") {
    return taches.filter(tache => tache.terminee);
  }
  return taches;
}

function mettreAJourCompteur() {
  const nbTerminees = taches.reduce((total, t) => (t.terminee ? total + 1 : total), 0);
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

function afficherTaches() {
  liste.innerHTML = "";

  const tachesAffichees = obtenirTachesFiltrees();

  tachesAffichees.forEach(tache => {
    const li = document.createElement("li");
    if (tache.terminee) {
      li.classList.add("terminee");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = tache.terminee;
    checkbox.dataset.index = taches.indexOf(tache);

    const span = document.createElement("span");
    span.textContent = tache.texte;

    li.appendChild(checkbox);
    li.appendChild(span);
    liste.appendChild(li);
  });

  mettreAJourCompteur();
}

formTache.addEventListener("submit", e => {
  e.preventDefault();

  const texte = nouvelleTache.value.trim();
  if (!texte) {
    return;
  }

  const existeDeja = taches.find(t => t.texte.toUpperCase() === texte.toUpperCase());
  if (existeDeja) {
    message.classList.add("erreur");
    message.textContent = "Cette tâche existe déjà.";
    return;
  }

  taches.push({
    texte,
    terminee: false
  });

  nouvelleTache.value = "";
  message.classList.remove("erreur");
  message.textContent = "Tâche ajoutée";
  afficherTaches();

  setTimeout(() => {
    message.textContent = "";
  }, 2000);
});

liste.addEventListener("change", e => {
  if (e.target.matches('input[type="checkbox"]')) {
    const index = Number(e.target.dataset.index);
    if (!Number.isNaN(index) && taches[index]) {
      taches[index].terminee = e.target.checked;
      afficherTaches();
    }
  }
});

boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    filtreActuel = bouton.dataset.filtre;
    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");
    afficherTaches();
  });
});

if (boutonSupprimerTerminees) {
  boutonSupprimerTerminees.addEventListener("click", () => {
    taches = taches.filter(tache => !tache.terminee);
    afficherTaches();
  });
}

if (boutonDeconnexion) {
  boutonDeconnexion.addEventListener("click", e => {
    e.preventDefault();
    message.classList.remove("erreur");
    message.textContent = `À bientôt, ${nomUtilisateur} !`;
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);
  });
}

chargerTaches();