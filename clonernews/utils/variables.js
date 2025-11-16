const BASE_API = "https://hacker-news.firebaseio.com/v0"
const RETURN_TYPE_API = ".json"
const NEW_STORY_API = `/newstories/${RETURN_TYPE_API}`
const NEW_JOB_API = `/jobstories/${RETURN_TYPE_API}`
const INDIVIDUAL_ITEM_API = "/item/"
const MAX_ITEM_API = `/maxitem/${RETURN_TYPE_API}`

const NUMBER_ITEM_TO_GET_PER_ATTEMPT = 10
const MAX_ATTEMPT_GET_ITEM = 5

export default {
    BASE_API,
    RETURN_TYPE_API,
    NEW_STORY_API,
    NEW_JOB_API,
    INDIVIDUAL_ITEM_API,
    NUMBER_ITEM_TO_GET_PER_ATTEMPT,
    MAX_ITEM_API,
    MAX_ATTEMPT_GET_ITEM
}