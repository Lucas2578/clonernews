import vars from "../utils/variables.js"
import { getComments } from "./getComments.js";
import { getPollData } from "./getDatas.js"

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

export { clearDisplayDatas, displayPostInfo }