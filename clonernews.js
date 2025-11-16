/* const topStoriesUrl = "https://hacker-news.firebaseio.com/v0/topstories.json" // Url de l' Api pour les top stories
/* const topStoriesUrl = "https://hacker-news.firebaseio.com/v0/topstories.json" // Url de l' Api pour les top stories
const numberOfPosts = 5

// Récupération de la liste d'ID
// .then, sert à enchaîner ce qu'on fait avec les données une fois qu'elles sont là , sans bloquer le reste du code (asynchrone)
fetch(topStoriesUrl)
    .then(response => response.json()) // On transforme la réponse en JSON
    .then(id => {
         const firstId = id.slice(0, numberOfPosts)

         // forEach sert à boucler sur tout un tableau sans gérer l'index
         firstId.forEach(id => {
      const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
      fetch(postUrl)
        .then(response => response.json())
        .then(post => {
          console.log(post.title)
        })
    })
    }) */

import { getDatas } from "./services/getDatas.js"
import vars from "./utils/variables.js"

let currentIndex = 0          // où commencer à récupérer les posts
const postsPerPage = 20       // nombre de posts à récupérer à chaque fois
let allIds = []               // tableau global des IDs

async function fetchNewStories() {
    if (allIds.length === 0) {
    const newStoriesUrl = "https://hacker-news.firebaseio.com/v0/newstories.json"
    const response = await fetch(newStoriesUrl)
    allIds = await response.json()
    }
    const idsToFetch = allIds.slice(currentIndex, currentIndex + postsPerPage)
    const postsPromises = idsToFetch.map(async (id) => {
    const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
    const res = await fetch(postUrl)
    return await res.json()
  })
  const cachedPosts = await Promise.all(postsPromises)
  currentIndex = currentIndex + postsPerPage
  return cachedPosts
}


/* const allPosts = await fetchNewStories()
//console.log(allPosts)

allPosts.forEach(post => {
  console.log(post.title + "  +  " + post.type )
  //console.log(post.type)
})

const container = document.getElementById("posts")
const ul = container.querySelector("ul")

allPosts.forEach(post => {
    const li = document.createElement("li")
    li.textContent = post.title + " - " + post.by
    ul.appendChild(li)
}) */

let allPosts = []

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
    const newPosts = await getDatas(selectedValue, !append)
    
    allPosts = [...allPosts, ...newPosts]
    
    loading.style.display = "none"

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

// Wait to dom loaded for get datas and add list
document.addEventListener("DOMContentLoaded", () => {
    addList(false)
    const filterType = document.querySelector("#filterType")
    filterType.addEventListener("change", () => addList(false))
})

// Charger plus : on ajoute au contenu existant
const button = document.getElementById("chargerPlus")
button.addEventListener("click", () => addList(true))