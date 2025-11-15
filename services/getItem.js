import vars from "../utils/variables.js"

async function getItemPerIdList(data) {
    const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API

    const dataFormatted = await Promise.all(
    Object.values(data).slice(0, vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT).map(async (id) => {
        const response = await fetch(urlAPI + id + vars.RETURN_TYPE_API)
        return await response.json()
    })
    )

    return dataFormatted
}

async function getItemPerId(id) {
    const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API + id + vars.RETURN_TYPE_API


    const response = await fetch(urlAPI)
    const data = await response.json()

    return data
}

async function getLastIdItemCreated() {
    const urlAPI = vars.BASE_API + vars.MAX_ITEM_API

    const response = await fetch(urlAPI)
    const data = await response.json()

    return data
}

async function attemptToGetItem(type, idToCheck = null, attempt = 1) {
    const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API
    
    // Si pas d'ID fourni, récupérer le dernier ID
    if (idToCheck === null) {
        idToCheck = await getLastIdItemCreated()
    }
    
    let maxAttempt = vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT
    let items = []
    
    while (maxAttempt > 0) {
        const item = await getItemPerId(idToCheck)
        items.push(item)
        idToCheck--
        maxAttempt--
    }

    let newItems = searchTypeItem(items, type)

    if (newItems.length <= 0) {
        if (attempt >= vars.MAX_ATTEMPT_GET_ITEM) {
            throw new Error("trop de tentatives")
        }
        
        return await attemptToGetItem(type, idToCheck, attempt + 1)
    } else {
        console.log(newItems)
        return newItems
    }
}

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

export {getItemPerId, searchTypeItem, attemptToGetItem, getItemPerIdList};