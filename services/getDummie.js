import vars from '../utils/variables.js'

async function getDummie(type) {
    let urlAPI = ""

    switch (type) {
        case "story":
            urlAPI = vars.DUMMY_STORY_API
            break;
        case "job":
            urlAPI = vars.DUMMY_JOB_API
            break;
        case "poll":
            urlAPI = vars.DUMMY_POLL_API
            break;
    }

    const response = await fetch(urlAPI)
    const data = await response.json()

    data.isDummy = true

    return data
}

export { getDummie };