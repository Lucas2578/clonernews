// gère la récupération des éléments individuels depuis l'API Hacker News
import vars from "../utils/variables.js"
import { getDummie } from "./getDummie.js"

let lastIdChecked = null
let currentIndex = 0 

// La fonction getItemPerIdList renvoie une liste d'objets complètes, prête à être utilisée ailleurs.
// Chaque élément de cette liste est un élément de l'API avec toutes ses propriétés ( id, title, type, etc...)
async function getItemPerIdList(data) {
    const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API

    const start = currentIndex // définition du début et de la fin du lot d'IDs à ​​récupérer pour la pagination
    const end = start + vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT
    
    // Récupération de tous les items du lot
    const dataFormatted = await Promise.all(
        Object.values(data).slice(start, end).map(async (id) => {
            const response = await fetch(urlAPI + id + vars.RETURN_TYPE_API)
            return await response.json()
        })
    )

    currentIndex = end // Mise à jour de l'index pour la prochaine récupération

    return dataFormatted
}

// La fonction renvoie l'objet complet correspondant à l'ID demandé
async function getItemPerId(id) {
    const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API + id + vars.RETURN_TYPE_API

    const response = await fetch(urlAPI)
    const data = await response.json()

    return data
}

// Connaître le dernier ID créé
async function getLastIdItemCreated() {
    const urlAPI = vars.BASE_API + vars.MAX_ITEM_API

    const response = await fetch(urlAPI)
    const data = await response.json()

    return data
}

// Tenter de récupérer un élément d'un certain type avec plusieurs essais, et fallback sur une donnée factice si rien n'est trouvé
async function attemptToGetItem(type, idToCheck = null, attempt = 1) {
    
    if (idToCheck === null) {
        if (lastIdChecked === null) {
            lastIdChecked = await getLastIdItemCreated() // on récupère le dernier ID créé sur Hacker News
        }
        idToCheck = lastIdChecked
    }
    
    let maxAttempt = vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT
    let items = []
    
    // Récupère plusieurs items en partant de l'ID le plus récent
    while (maxAttempt > 0) {
        const item = await getItemPerId(idToCheck)
        items.push(item)
        idToCheck--
        maxAttempt--
    }

    lastIdChecked = idToCheck // Met à jour le dernier ID vérifié

    let newItems = searchTypeItem(items, type) // Filtre les items pour ne garder que ceux du type souhaité

    // Si aucun item n'est trouvé, on réessaie ou on renvoie un item factice
    if (newItems.length <= 0) {
        if (attempt >= vars.MAX_ATTEMPT_GET_ITEM) {
            const dummyData = await getDummie(type)
            return [dummyData]
        }
        
        return await attemptToGetItem(type, null, attempt + 1)
    } else {
        console.log(newItems)
        return newItems
    }
}

// Rechercher des articles d'un type précis dans une liste
function searchTypeItem(items, type) {
    let newItems = []

    items.map(
        (item) => {
            if (item.type === type) {
                newItems.push(item)
            }
        }
    )

    return newItems
}

// Réinitialiser l' index de pagination
function resetIndexes() {
    lastIdChecked = null
    currentIndex = 0
}

export {getItemPerId, searchTypeItem, attemptToGetItem, getItemPerIdList, resetIndexes};