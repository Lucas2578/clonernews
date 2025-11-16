// vars est un objet qui contient tout ce qui est exporté de variables.js
import vars from '../utils/variables.js'

// getDummie() sert à fournir des données “fictives” pour l'application
async function getDummie(type) {
    let urlAPI = ""

    switch (type) {
        case "job":
            urlAPI = vars.DUMMY_JOB_API
            break;
        case "poll":
            urlAPI = vars.DUMMY_POLL_API
            break;
        default:
            urlAPI = vars.DUMMY_STORY_API
            break;
    }

    const response = await fetch(urlAPI)
    const data = await response.json()

    data.isDummy = true // permet de différencier les vraies données des fausses

    return data
}

export { getDummie };