// centralisation de toutes les URL de l'API Hacker News ( + quelques paramètres et données factices )
const BASE_API = "https://hacker-news.firebaseio.com/v0"
const RETURN_TYPE_API = ".json"
const NEW_STORY_API = `/newstories/${RETURN_TYPE_API}`
const NEW_JOB_API = `/jobstories/${RETURN_TYPE_API}`
const INDIVIDUAL_ITEM_API = "/item/"
const MAX_ITEM_API = `/maxitem/${RETURN_TYPE_API}`
const UPDATES_API = `/v0/updates/${RETURN_TYPE_API}`

const NUMBER_ITEM_TO_GET_PER_ATTEMPT = 10
const MAX_ATTEMPT_GET_ITEM = 5

const DUMMY_STORY_ID = "8863"
const DUMMY_JOB_ID = "192327"
const DUMMY_POLL_ID = "126809"
const DUMMY_STORY_API = `${BASE_API}${INDIVIDUAL_ITEM_API}${DUMMY_STORY_ID}${RETURN_TYPE_API}`
const DUMMY_JOB_API = `${BASE_API}${INDIVIDUAL_ITEM_API}${DUMMY_JOB_ID}${RETURN_TYPE_API}`
const DUMMY_POLL_API = `${BASE_API}${INDIVIDUAL_ITEM_API}${DUMMY_POLL_ID}${RETURN_TYPE_API}`

// permet de rendre visibles et d'utiliser ces constantes dans d'autres fichiers
export default {
    BASE_API,
    RETURN_TYPE_API,
    NEW_STORY_API,
    NEW_JOB_API,
    INDIVIDUAL_ITEM_API,
    UPDATES_API,
    NUMBER_ITEM_TO_GET_PER_ATTEMPT,
    MAX_ITEM_API,
    MAX_ATTEMPT_GET_ITEM,
    DUMMY_STORY_API,
    DUMMY_JOB_API,
    DUMMY_POLL_API
}