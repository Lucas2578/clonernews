import vars from "../utils/variables.js"
import { getDummie } from "./getDummie.js"

let lastIdChecked = null
let currentIndex = 0 

async function getItemPerIdList(data) {
    const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API

    const start = currentIndex
    const end = start + vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT
    
    const dataFormatted = await Promise.all(
        Object.values(data).slice(start, end).map(async (id) => {
            const response = await fetch(urlAPI + id + vars.RETURN_TYPE_API)
            return await response.json()
        })
    )

    currentIndex = end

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
    
    if (idToCheck === null) {
        if (lastIdChecked === null) {
            lastIdChecked = await getLastIdItemCreated()
        }
        idToCheck = lastIdChecked
    }
    
    let maxAttempt = vars.NUMBER_ITEM_TO_GET_PER_ATTEMPT
    let items = []
    
    while (maxAttempt > 0) {
        const item = await getItemPerId(idToCheck)
        items.push(item)
        idToCheck--
        maxAttempt--
    }

    lastIdChecked = idToCheck

    let newItems = searchTypeItem(items, type)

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

function resetIndexes() {
    lastIdChecked = null
    currentIndex = 0
}

export {getItemPerId, searchTypeItem, attemptToGetItem, getItemPerIdList, resetIndexes};