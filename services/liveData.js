import vars from "../utils/variables.js"
import { allPosts, prependPosts, updatePost } from "../utils/state.js"
import { displayPostInfo } from "./display.js"

let updating = false;
let updateInterval = null;
let lastCheckedId = null; // ID du post le plus récent connu

async function updateData() {
  if (updating) return; 
  updating = true;

  const filterType = document.querySelector("#filterType");
  const selectedValue = filterType.value || "story";
  const tbody = document.querySelector("#postsTable tbody");

  try {
    // 1. Vérifier les VRAIS nouveaux posts (seulement les tout premiers)
    let urlAPI = vars.BASE_API;
    
    switch (selectedValue) {
      case "story":
        urlAPI += vars.NEW_STORY_API;
        break;
      case "job":
        urlAPI += vars.NEW_JOB_API;
        break;
      case "poll":
        // Les polls n'ont pas d'endpoint dédié, on skip la vérification
        updating = false;
        return;
    }

    // Récupérer seulement les IDs (léger et rapide)
    const response = await fetch(urlAPI);
    const allIds = await response.json();
    
    // Prendre seulement les 10 premiers IDs (les plus récents)
    const recentIds = allIds.slice(0, vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT);
    
    // Si on a déjà un lastCheckedId, prendre seulement les IDs plus récents
    const existingIds = allPosts.map(p => p.id);
    let newIds = recentIds.filter(id => !existingIds.includes(id));
    
    // Si c'est la première vérification, on initialise mais on n'affiche rien
    if (lastCheckedId === null) {
      lastCheckedId = recentIds[0];
      updating = false;
      return;
    }
    
    urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API

    // Récupérer les détails des nouveaux posts
    if (newIds.length > 0) {
      const newPosts = await Promise.all(
        newIds.map(id => 
          fetch(`${vars.BASE_API}${vars.INDIVIDUAL_ITEM_API}${id}${vars.INDIVIDUAL_ITEM_API}`)
          .then(r => r.json())
        )
      );
      
      // Filtrer les posts valides (parfois l'API retourne null)
      const validNewPosts = newPosts.filter(post => post && post.title);
      
      if (validNewPosts.length > 0) {
        // Ajouter à l'encart de news
        validNewPosts.forEach(post => {
          addToNewsPanel(post, 'new');
        });
        
        // Ajouter à la liste principale (state)
        prependPosts(validNewPosts);
        
        // Ajouter visuellement au début du tableau
        addNewPostsToTable(tbody, validNewPosts);
        
        // Mettre à jour le dernier ID vérifié
        lastCheckedId = recentIds[0];
      }
    }

    // 2. Vérifier les posts modifiés ET nouveaux commentaires
    const updatesResp = await fetch(vars.BASE_API + vars.UPDATES_API);
    if (updatesResp.ok) {
      const updatesData = await updatesResp.json();
      const updatedIds = updatesData.items.filter(id => allPosts.find(p => p.id === id));

      if (updatedIds.length) {
        const updatedPosts = await Promise.all(updatedIds.map(id => 
          fetch(`${vars.BASE_API}${vars.INDIVIDUAL_ITEM_API}${id}${vars.RETURN_TYPE_API}`).then(r => r.json())
        ));

        updatedPosts.forEach(post => {
          if (!post) return; // Skip si null
          
          const oldPost = allPosts.find(p => p.id === post.id);
          
          const hasNewComments = oldPost && 
            (!oldPost.kids && post.kids) || 
            (oldPost.kids && post.kids && post.kids.length > oldPost.kids.length);
          
          const hasScoreChange = oldPost && oldPost.score !== post.score;
          const hasTitleChange = oldPost && oldPost.title !== post.title;
          
          if (hasNewComments || hasScoreChange || hasTitleChange) {
            // Ajouter à l'encart de news
            const updateType = hasNewComments ? 'comment' : (hasScoreChange ? 'score' : 'update');
            addToNewsPanel(post, updateType, oldPost);
            
            // Mettre à jour dans le state
            updatePost(post.id, post);

            // Mettre à jour l'affichage dans le tableau
            const tr = document.getElementById(post.id);
            if (tr) {
              tr.children[0].textContent = post.by;
              tr.children[1].querySelector("a").textContent = post.title;
              tr.children[2].textContent = post.type;
            }
          }
        });
      }
    }
    
  } catch (error) {
    console.error("Erreur Live Data:", error);
  }

  updating = false;
}

function addToNewsPanel(post, updateType, oldPost = null) {
  const newsPanel = document.getElementById('newsPanel');
  if (!newsPanel) return;

  // Créer l'élément de news
  const newsItem = document.createElement('div');
  newsItem.className = 'news-item';
  newsItem.setAttribute('data-id', post.id);
  
  let updateText = '';
  let icon = '';
  
  switch(updateType) {
    case 'new':
      icon = '🆕';
      updateText = 'Nouveau post';
      break;
    case 'comment':
      icon = '💬';
      const commentDiff = oldPost ? (post.kids?.length || 0) - (oldPost.kids?.length || 0) : 0;
      updateText = `${commentDiff} nouveau(x) commentaire(s)`;
      break;
    case 'score':
      icon = '⬆️';
      const scoreDiff = oldPost ? post.score - oldPost.score : 0;
      updateText = `Score: ${scoreDiff > 0 ? '+' : ''}${scoreDiff}`;
      break;
    case 'update':
      icon = '✏️';
      updateText = 'Post mis à jour';
      break;
  }

  newsItem.innerHTML = `
    <span class="news-icon">${icon}</span>
    <div class="news-content">
      <strong>${updateText}</strong>
      <a href="#" class="news-title">${post.title}</a>
      <span class="news-meta">par ${post.by}</span>
    </div>
    <button class="news-close">×</button>
  `;

  // Click sur le titre pour afficher le post
  newsItem.querySelector('.news-title').addEventListener('click', (e) => {
    e.preventDefault();
    displayPostInfo(post);
  });

  // Bouton pour fermer la news
  newsItem.querySelector('.news-close').addEventListener('click', () => {
    newsItem.remove();
    checkEmptyNewsPanel();
  });

  // Ajouter en haut du panel
  const newsContent = newsPanel.querySelector('.news-content-area');
  newsContent.insertBefore(newsItem, newsContent.firstChild);

  // Afficher le panel s'il était caché
  newsPanel.classList.remove('hidden');

  // Auto-remove après 30 secondes
  setTimeout(() => {
    if (newsItem.parentElement) {
      newsItem.remove();
      checkEmptyNewsPanel();
    }
  }, 30000);
}

function checkEmptyNewsPanel() {
  const newsPanel = document.getElementById('newsPanel');
  const newsContent = newsPanel.querySelector('.news-content-area');
  
  if (newsContent.children.length === 0) {
    newsPanel.classList.add('hidden');
  }
}

function addNewPostsToTable(tbody, newPosts) {
  // Créer les lignes pour les nouveaux posts
  const fragment = document.createDocumentFragment();
  
  newPosts.forEach(post => {
    const tr = document.createElement("tr");
    const tdAuthor = document.createElement("td");
    tdAuthor.textContent = post.by;

    const tdTitle = document.createElement("td");
    const tdLink = document.createElement("a");
    tdLink.textContent = post.title;
    tdLink.href = "#";
    tdTitle.appendChild(tdLink);

    tdLink.addEventListener("click", () => {
      displayPostInfo(post);
    });

    const tdType = document.createElement("td");
    tdType.textContent = post.type;

    tr.appendChild(tdAuthor);
    tr.appendChild(tdTitle);
    tr.appendChild(tdType);
    tr.setAttribute("id", post.id);
    tr.setAttribute("class", "post");

    fragment.appendChild(tr);
  });
  
  // Insérer au début du tbody
  tbody.insertBefore(fragment, tbody.firstChild);
}

export function startLiveUpdates() {
  if (updateInterval) clearInterval(updateInterval);
  // Réinitialiser lastCheckedId quand on redémarre
  lastCheckedId = null;
  updateInterval = setInterval(updateData, 5000);
}

export function clearNewsPanel() {
  const newsPanel = document.getElementById('newsPanel');
  if (newsPanel) {
    const newsContent = newsPanel.querySelector('.news-content-area');
    newsContent.innerHTML = '';
    newsPanel.classList.add('hidden');
  }
  // Réinitialiser aussi le tracking
  lastCheckedId = null;
}