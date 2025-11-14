/* const topStoriesUrl = "https://hacker-news.firebaseio.com/v0/topstories.json" // Url de l' Api pour les top stories
const numberOfPosts = 5

// Récupération de la liste d'ID
// .then, sert à enchaîner ce qu'on fait avec les données une fois qu'elles sont là , sans bloquer le reste du code (asynchrone)
fetch(topStoriesUrl)
    .then(response => response.json()) // On transforme la réponse en JSON
    .then(id => {
         const firstId = id.slice(0, numberOfPosts)

         // forEach sert à boucler sur tout un tableau sans gérer l'index
         firstId.forEach(id => {
      const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
      fetch(postUrl)
        .then(response => response.json())
        .then(post => {
          console.log(post.title)
        })
    })
    }) */

let currentIndex = 0          // où commencer à récupérer les posts
const postsPerPage = 20       // nombre de posts à récupérer à chaque fois
let allIds = []               // tableau global des IDs

async function fetchNewStories() {
    if (allIds.length === 0) {
    const newStoriesUrl = "https://hacker-news.firebaseio.com/v0/newstories.json"
    const response = await fetch(newStoriesUrl)
    allIds = await response.json()
    }
    const idsToFetch = allIds.slice(currentIndex, currentIndex + postsPerPage)
    const postsPromises = idsToFetch.map(async (id) => {
    const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
    const res = await fetch(postUrl)
    return await res.json()
  })
  const cachedPosts = await Promise.all(postsPromises)
  currentIndex = currentIndex + postsPerPage
  return cachedPosts
}


/* const allPosts = await fetchNewStories()
//console.log(allPosts)

allPosts.forEach(post => {
  console.log(post.title + "  +  " + post.type )
  //console.log(post.type)
})

const container = document.getElementById("posts")
const ul = container.querySelector("ul")

allPosts.forEach(post => {
    const li = document.createElement("li")
    li.textContent = post.title + " - " + post.by
    ul.appendChild(li)
}) */

async function addList() {
    const allPosts = await fetchNewStories()

    const container = document.getElementById("posts")
    const ul = container.querySelector("ul")

    allPosts.forEach(post => {
        const li = document.createElement("li")
        li.textContent = post.title + " - " + post.by
        ul.appendChild(li)
    })
}

addList()

// .addEventListener(...) : quand un certain événement se produit sur cet élément, exécute cette fonction.
const button = document.getElementById("chargerPlus")
button.addEventListener("click", addList)