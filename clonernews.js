import { getDatas } from "./services/getDatas.js"
import vars from "./utils/variables.js"

let currentIndex = 0          // où commencer à récupérer les posts
const postsPerPage = 20       // nombre de posts à récupérer à chaque fois
let allIds = []               // tableau global des IDs

// Fonction pour récupérer les dernières stories depuis Hacker News
// Retourne un tableau d'objets complets
async function fetchNewStories() {
    if (allIds.length === 0) {
    const newStoriesUrl = "https://hacker-news.firebaseio.com/v0/newstories.json"
    const response = await fetch(newStoriesUrl)
    allIds = await response.json()
    }

    // Sélection des IDs à récupérer pour la page courante
    const idsToFetch = allIds.slice(currentIndex, currentIndex + postsPerPage)

    // Récupération des objets complets pour chaque Id
    const postsPromises = idsToFetch.map(async (id) => {
    const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
    const res = await fetch(postUrl)
    return await res.json()
  })
  const cachedPosts = await Promise.all(postsPromises)
  currentIndex = currentIndex + postsPerPage
  return cachedPosts
}

let allPosts = []

// Fonction principale pour afficher la liste des posts dans le tableau HTML
async function addList(append = false) {
  const filterType = document.querySelector("#filterType")
  const selectedValue = filterType.value || "story"
  const loading = document.getElementById("loading")
  const tbody = document.querySelector("#postsTable tbody")

  loading.style.display = "block"
  
  if (!append) {
    clearDisplayDatas()
    allPosts = []
  }
  
  try {
    // Récupère les posts via la fonction getDatas selon le type sélectionné
    const newPosts = await getDatas(selectedValue, !append)
    
    allPosts = [...allPosts, ...newPosts]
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

//Fonction qui actualise les données
let updating = false; // throttling : empêche les requêtes multiples
let updateInterval = null;

async function updateData() {
  let hasUpdate = false;

  if (updating) return; 
  updating = true;

  const filterType = document.querySelector("#filterType");
  const selectedValue = filterType.value || "story";
  const tbody = document.querySelector("#postsTable tbody");

  try {
    //nouveaux posts
    //comparaison entre ids des posts actuels et des posts qu'on vient de fetch
    const latestPosts = await getDatas(selectedValue, false);
    const existingIds = allPosts.map(p => p.id);
    const newPosts = latestPosts.filter(post => !existingIds.includes(post.id));

    if (newPosts.length) {
      allPosts = [...newPosts, ...allPosts];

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

        tbody.prepend(tr); // on les met en haut
      });
    }

    //Posts modifiés
    const updatesResp = await fetch(vars.BASE_API + vars.UPDATES_API);
    if (updatesResp.ok) {
      //on regarde si il ya des ids identiques dans les updates et les posts actuels 
      const updatesData = await updatesResp.json();
      const updatedIds = updatesData.items.filter(id => allPosts.find(p => p.id === id));

      if (updatedIds.length) {
        const updatedPosts = await Promise.all(updatedIds.map(id => 
          fetch(`${vars.BASE_API}/v0/item/${id}.json`).then(r => r.json())
        ));

        updatedPosts.forEach(post => {
          const idx = allPosts.findIndex(p => p.id === post.id);
          if (idx > -1) allPosts[idx] = post;

          const tr = document.getElementById(post.id);
          if (tr) {
            tr.children[0].textContent = post.by;
            tr.children[1].querySelector("a").textContent = post.title;
            tr.children[2].textContent = post.type;
          }
        });
        hasUpdate = true;
      };
    }

    if (hasUpdate) {
      const notification = document.getElementById('liveNotification');
      if (!notification) {
          const div = document.createElement('div');
          div.id = 'liveNotification';
          div.textContent = 'Refresh the page to see the latest posts';
          div.style.background = '#fffa8a';
          div.style.padding = '10px';
          div.style.textAlign = 'center';
          div.style.fontWeight = 'bold';
          document.body.prepend(div);

          setTimeout(() => div.remove(), 5000);
      }
    }

    
  } catch (error) {
    console.error("Erreur Live Data:", error);
  }

  updating = false;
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

// Récupère les commentaires d'un post et les injecte dans le DOM
async function getComments(commentsIds) {
  if (!commentsIds) {
    return "";
  }

  const orderedIds = await sortIdsByNewest(commentsIds);

  for (let comment of orderedIds) {
    fetch(`https://hacker-news.firebaseio.com/v0/item/${comment}.json`)
      .then(response => {
        if (!response.ok) {
          throw `Response status : ${response.status}`;
        }

        return response.json();
      })
      .then(data => {
        let cmts = document.querySelector('#comments');
        let cmt = document.createElement('div');
        cmt.setAttribute('class', 'comment');
        if (!data.deleted && !data.dead) {          
          let cmtAuthor = document.createElement('p')
          cmtAuthor.setAttribute('class', 'comment-author');
          cmtAuthor.innerHTML = data.by;

          let cmtTime = document.createElement('p');
          cmtTime.setAttribute('class', 'comment-time');                
          cmtTime.innerHTML = getTimeBy(data.time) + " ago";

          let cmtText = document.createElement('p')
          cmtText.setAttribute('class', 'comment-text');
          cmtText.innerHTML = data.text
    
          cmt.innerHTML = "<br>";
          cmt.appendChild(cmtAuthor);
          cmt.appendChild(cmtTime);
          cmt.appendChild(cmtText);
          cmt.innerHTML = cmt.innerHTML + "<br>";

          cmts.append(cmt);
        }
      })
  }
}

async function fetchItem(id) {
  const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  if (!res.ok) throw new Error(`Failed to fetch item ${id}`);
  return res.json();
}

async function sortIdsByNewest(ids) {
  const items = await Promise.all(ids.map(fetchItem));
  const sorted = items
    .filter(item => item)
    .sort((a, b) => b.time - a.time);
  return sorted.map(item => item.id);
}

function getTimeBy(timeStamp) {
  let dateObj = new Date(timeStamp * 1000);
  let utcString = dateObj.toUTCString();  
  let endTime = new Date();
  const timeDiff = endTime - dateObj;
  const secDiff = Math.floor(timeDiff / 1000);

  if (secDiff < 60) {
    return secDiff + " second(s)";
  } else if (secDiff < 3600) {
    return Math.floor(secDiff / 60) + " minute(s)";
  } else if (secDiff < 86400) {
    return Math.floor(secDiff / 3600) + " hour(s)";
  } else {
    return Math.floor(secDiff / 86400) + " day(s)";
  }

}

function getPollData(pollID) {
  if (!pollID) {
    return;
  }

  let pollOptions = document.querySelector('#pollsopt');

  for (let options of pollID) {
    fetch(`https://hacker-news.firebaseio.com/v0/item/${options}.json`) 
      .then(response => {
        if (!response.ok) {
          throw `Response status : ${response.status}`;
        }

        return response.json();
      })
      .then(data => {
        let pollOpt = document.createElement('div')
        pollOpt.setAttribute('class', 'pollopt')
        if (!data.deleted) {         
          let pollOptAuthor = document.createElement('p');
          pollOptAuthor.setAttribute('class', 'pollopt-author');
          pollOptAuthor.innerHTML = data.by;

          let pollOptText = document.createElement('p');
          pollOptText.setAttribute('class', 'pollopt-text');          
          pollOptText.innerHTML = data.text;

          let pollOptScore = document.createElement('p');
          pollOptScore.setAttribute('class', 'pollopt-score');
          pollOptScore.innerHTML = data.score;


          pollOpt.innerHTML = "<br>";
          pollOpt.appendChild(pollOptAuthor);
          pollOpt.appendChild(pollOptText);
          pollOpt.appendChild(pollOptScore);
          pollOpt.innerHTML = pollOpt.innerHTML + "<br>";         
         
          pollOptions.append(pollOpt); 
        }
      })
  }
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

function startLiveUpdates() {
  if (updateInterval) clearInterval(updateInterval);
  updateInterval = setInterval(updateData, 5000);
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