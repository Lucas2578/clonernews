import { getDatas } from "./services/getDatas.js"
import vars from "./utils/variables.js"
import { startLiveUpdates } from "./services/liveData.js"
import { allPosts, setAllPosts, addPosts, clearPosts } from "./utils/state.js"

// Fonction principale pour afficher la liste des posts dans le tableau HTML
async function addList(append = false) {
  const filterType = document.querySelector("#filterType")
  const selectedValue = filterType.value || "story"
  const loading = document.getElementById("loading")
  const tbody = document.querySelector("#postsTable tbody")

  loading.style.display = "block"
  
  if (!append) {
    clearDisplayDatas()
    clearPosts()
  }
  
  try {
    // Récupère les posts via la fonction getDatas selon le type sélectionné
    const newPosts = await getDatas(selectedValue, !append)
    
    if (append) {
      addPosts(newPosts)
    } else {
      setAllPosts(newPosts)
    }
    
    console.log(allPosts)
    
    loading.style.display = "none"

    // Pour chaque post, création d'une ligne dans le tableau HTML
    newPosts.forEach(post => {
      const tr = document.createElement("tr")
      const tdAuthor = document.createElement("td")
      tdAuthor.textContent = post.by

      const tdTitle = document.createElement("td")
      //tdTitle.textContent = post.title
      const tdLink = document.createElement('a')
      tdLink.textContent = post.title
      tdLink.href = "#"
      tdTitle.appendChild(tdLink)

      // define click event
      tdLink.addEventListener('click', () => {
        displayPostInfo(post);
      });

      const tdType = document.createElement("td")
      tdType.textContent = post.type

      // Si c'est un dummy, indique qu'il s'agit d'un exemple
      if (post.isDummy) {
          tdType.textContent += " (exemple)"
          tbody.innerHTML = '<tr><td colspan="3">Aucune donnée trouvée</td></tr>' + `(${vars.MAX_ATTEMPT_GET_ITEM} tentatives)`
      }

      tr.appendChild(tdAuthor)
      tr.appendChild(tdTitle)
      tr.appendChild(tdType)

      tr.setAttribute('id', post.id)
      tr.setAttribute('class', 'post')


      tbody.appendChild(tr)
    })
    
  } catch (error) {
    loading.style.display = "none"
    
    if (error.message === "trop de tentatives") {
      if (!append) {
        tbody.innerHTML = '<tr><td colspan="3">Aucune donnée trouvée</td></tr>' + `(${vars.MAX_ATTEMPT_GET_ITEM} tentatives)`
      }
    } else {
      if (!append) {
        tbody.innerHTML = '<tr><td colspan="3">Erreur lors du chargement des données</td></tr>'
      }
      console.error('Erreur:', error)
    }
  }
}

// Fonction pour afficher les détails d'un post sélectionné
function displayPostInfo(post) {
  console.log(`displaying info of post ${post.id}`);

  // unhide post div
  const postDiv = document.getElementById('postInfos');
  postDiv.classList.remove('hidden');

  // hide rest of page
  const postsTable = document.getElementById('postsTable');
  postsTable.classList.add('hidden');
  const chargerPlus = document.getElementById('chargerPlus');
  chargerPlus.setAttribute('disabled', '');
  const filterType = document.getElementById('filterType');
  filterType.classList.add('hidden');
  

  // fetch and inject post data into post div
  fetch(`https://hacker-news.firebaseio.com/v0/item/${post.id}.json`)
    .then(response => {
      if (!response.ok) {
        throw `Response status : ${response.status}`;        
      }
      return response.json();
    })
    .then(data => {
        let postBase = `
    <button id="closeBtn" >close</button>
    <div class="title"><a href="#" id="story-title">${data.title}</a></div>
    <div class="info">
    by <span id="story-author">${data.by}</span> | Score: <span id="story-score">${data.score}</span> | type: <span id="type">${data.type}</span>
    </div>
    `
        let commentPart = `
        <div id="comments">
        <h2>COMMENTS</h2>
        </div>
        `

        let pollPart = `
            <div id="pollsopt">
            <h2>Options</h2>
            </div>
        `
      
      let URLpart = `<a href="${post.url}">URL</a>`;

      // WIP post type switch-case
      switch (post.type) {
        case 'story':
          postDiv.innerHTML = postBase + "<br>" + URLpart + "<br>" + commentPart;
          break;
        case 'job':
          postDiv.innerHTML = postBase + "<br>" + URLpart;
          break;
        case 'poll':
          postDiv.innerHTML = postBase + "<br>" + pollPart + "<br>" + commentPart;
          break;
      }
        
      document.getElementById('closeBtn').addEventListener('click', () => {
        postDiv.classList.add('hidden');
        postsTable.classList.remove('hidden');  
        chargerPlus.removeAttribute('disabled');
        filterType.classList.remove('hidden');
      })

      getComments(data.kids)
      getPollData(data.parts)
    })
}

// for testing purpose
window.ShowPost = async function (id) {
  const response = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  const data = await response.json();
  displayPostInfo(data);
};


function clearDisplayDatas() {
  const tbody = document.querySelector("tbody")
  tbody.innerHTML = ''
}

// Wait to dom loaded for get datas and add list
document.addEventListener("DOMContentLoaded", () => {
    addList(false)
    startLiveUpdates(); 
    const filterType = document.querySelector("#filterType")
    filterType.addEventListener("change", () => {
      addList(false);
      startLiveUpdates();
    });
});

// Charger plus : on ajoute au contenu existant
const button = document.getElementById("chargerPlus")
button.addEventListener("click", () => addList(true))