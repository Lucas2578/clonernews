import vars from "../utils/variables.js"
import { getItemPerIdList, attemptToGetItem, resetIndexes } from "./getItem.js" 

// point central pour récupérer et préparer les données depuis l'API ou depuis une liste d'IDs.
// Retourne un tableau d’objets, où chaque objet correspond à un item complet (id, title, type, url, etc...)
async function getDatas(type, resetPagination = false) {
    // Réinitialise les index si demandé (utile pour relancer la récupération depuis le début)
    if (resetPagination) {
        resetIndexes()
    }

    let urlAPI = vars.BASE_API

    // Détermine l'URL ou la méthode de récupération selon le type d'item
    switch (type) {
        case "poll":
            return await attemptToGetItem(type) // récupérés avec attemptToGetItem car ce type nécessite parfois plusieurs essais et un fallback sur des données factices si aucun item n’est trouvé
        case "story":
            urlAPI += vars.NEW_STORY_API
            break
        case "job":
            urlAPI += vars.NEW_JOB_API
            break
        default:
            return await attemptToGetItem(type)
    }

    try {
        const response = await fetch(urlAPI)
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`)
        }
        
        const data = await response.json()
        const newData = await getItemPerIdList(data)
        
        newData.map(
            (data) => {
                console.log(data.title)
            }
        )
        
        return newData
        
    } catch (error) {
        console.error('Error when get datas', error)
        throw error
    }
}

function getPollData(pollID) {
  if (!pollID) {
    return;
  }

  let pollOptions = document.querySelector('#pollsopt');
  const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API

  for (let options of pollID) {
    fetch(`${urlAPI}${options}${vars.RETURN_TYPE_API}`) 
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

export { getDatas, getPollData };