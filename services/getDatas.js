import vars from "../utils/variables.js"
import { getItemPerIdList, attemptToGetItem } from "./getItem.js"

async function getDatas(type) {
    let urlAPI = vars.BASE_API

    switch (type) {
        case "poll":
            // No end point for get polls, use noTypeGet
            // Improve possibility: create a dummy for polls
            await attemptToGetItem(type)
            return
        case "story":
            urlAPI += vars.NEW_STORY_API
            break
        case "job":
            urlAPI += vars.NEW_JOB_API
            break
        default:
            await attemptToGetItem(type)
            return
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