import { getDatas, getPollData } from "./services/getDatas.js"
import vars from "./utils/variables.js"
import { startLiveUpdates } from "./services/liveData.js"
import { allPosts, setAllPosts, addPosts, clearPosts } from "./utils/state.js"
import { displayPostInfo, clearDisplayDatas } from "./services/display.js"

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