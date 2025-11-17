import vars from "../utils/variables.js"
import { getDatas } from "../services/getDatas.js"
import { allPosts, prependPosts, updatePost } from "../utils/state.js"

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
    // Nouveaux posts
    const latestPosts = await getDatas(selectedValue, false);
    const existingIds = allPosts.map(p => p.id);
    const newPosts = latestPosts.filter(post => !existingIds.includes(post.id));

    if (newPosts.length) {
      // Mettre à jour allPosts
      prependPosts(newPosts);
      hasUpdate = true;

      // Compter combien de posts sont actuellement affichés
      const currentDisplayCount = tbody.querySelectorAll(".post").length;

      // Vider le tbody
      tbody.innerHTML = '';

      // Ré-afficher seulement les X premiers posts (même nombre qu'avant)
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

    // Posts modifiés
    const updatesResp = await fetch(vars.BASE_API + vars.UPDATES_API);
    if (updatesResp.ok) {
      const updatesData = await updatesResp.json();
      const updatedIds = updatesData.items.filter(id => allPosts.find(p => p.id === id));

      if (updatedIds.length) {
        const updatedPosts = await Promise.all(updatedIds.map(id => 
          fetch(`${vars.BASE_API}/item/${id}.json`).then(r => r.json())
        ));

        updatedPosts.forEach(post => {
          updatePost(post.id, post);

          const tr = document.getElementById(post.id);
          if (tr) {
            tr.children[0].textContent = post.by;
            tr.children[1].querySelector("a").textContent = post.title;
            tr.children[2].textContent = post.type;
          }
        });
        hasUpdate = true;
      }
    }

    if (hasUpdate) {
      const notification = document.getElementById('liveNotification');
      if (!notification) {
        const div = document.createElement('div');
        div.id = 'liveNotification';
        div.textContent = 'Content updated with latest posts';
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

export function startLiveUpdates() {
  if (updateInterval) clearInterval(updateInterval);
  updateInterval = setInterval(updateData, 5000);
}