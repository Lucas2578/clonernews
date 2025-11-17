import vars from "../utils/variables.js"
import { getDatas } from "../services/getDatas.js"
import { allPosts, prependPosts, updatePost } from "../utils/state.js"
import { displayPostInfo } from "./display.js"

let updating = false;
let updateInterval = null;

async function updateData() {
  let hasUpdate = false;

  if (updating) return; 
  updating = true;

  const filterType = document.querySelector("#filterType");
  const selectedValue = filterType.value || "story";
  const tbody = document.querySelector("#postsTable tbody");

  try {
    // 1. Vérifier les nouveaux posts
    const latestPosts = await getDatas(selectedValue, false);
    const existingIds = allPosts.map(p => p.id);
    const newPosts = latestPosts.filter(post => !existingIds.includes(post.id));

    // refresh tbody and display
    if (newPosts.length) {
      prependPosts(newPosts);
      hasUpdate = true;
      refreshDisplay(tbody);
    }

    // 2. Vérifier les posts modifiés ET nouveaux commentaires
    const updatesResp = await fetch(vars.BASE_API + vars.UPDATES_API);
    if (updatesResp.ok) {
      const updatesData = await updatesResp.json();
      const updatedIds = updatesData.items.filter(id => allPosts.find(p => p.id === id));

      if (updatedIds.length) {
        const updatedPosts = await Promise.all(updatedIds.map(id => 
          fetch(`${vars.BASE_API}/item/${id}.json`).then(r => r.json())
        ));

        updatedPosts.forEach(post => {
          // Find old post on list of all posts
          const oldPost = allPosts.find(p => p.id === post.id);
          
          // If have a new comments
          const hasNewComments = oldPost && 
            (!oldPost.kids && post.kids) || 
            (oldPost.kids && post.kids && post.kids.length > oldPost.kids.length);
          
          // If have a new score or title of this post, set on true
          const hasScoreChange = oldPost && oldPost.score !== post.score;
          const hasTitleChange = oldPost && oldPost.title !== post.title;
          
          if (hasNewComments || hasScoreChange || hasTitleChange) {
            // update post on state.js with new posts if have a update
            updatePost(post.id, post);
            hasUpdate = true;

            // Mettre à jour l'affichage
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

    // 3. Notifier l'utilisateur
    if (hasUpdate) {
      showNotification('Content updated with latest posts');
    }
    
  } catch (error) {
    console.error("Erreur Live Data:", error);
  }

  updating = false;
}

function refreshDisplay(tbody) {
  const currentDisplayCount = tbody.querySelectorAll(".post").length;
  tbody.innerHTML = '';
  
  const postsToShow = allPosts.slice(0, currentDisplayCount);
  
  postsToShow.forEach(post => {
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

    tbody.appendChild(tr);
  });
}

function showNotification(message) {
  const notification = document.getElementById('liveNotification');
  if (!notification) {
    const div = document.createElement('div');
    div.id = 'liveNotification';
    div.textContent = message;
    div.style.background = '#fffa8a';
    div.style.padding = '10px';
    div.style.textAlign = 'center';
    div.style.fontWeight = 'bold';
    document.body.prepend(div);

    setTimeout(() => div.remove(), 5000);
  }
}

export function startLiveUpdates() {
  if (updateInterval) clearInterval(updateInterval);
  updateInterval = setInterval(updateData, 5000);
}