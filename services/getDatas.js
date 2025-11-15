import vars from "../utils/variables.js"
import { getItemPerIdList, attemptToGetItem, resetIndexes } from "./getItem.js" 

async function getDatas(type, resetPagination = false) {
    if (resetPagination) {
        resetIndexes()
    }

    let urlAPI = vars.BASE_API

    switch (type) {
        case "poll":
            return await attemptToGetItem(type)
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

export { getDatas };