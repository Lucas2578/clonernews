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

async function fetchNewStories() {
    const newStoriesUrl = "https://hacker-news.firebaseio.com/v0/newstories.json"
    let cachedPosts = []
    const response = await fetch(newStoriesUrl)
    const ids = await response.json()
    const firstIds = ids.slice(0, 20)
    const postsPromises = firstIds.map(async (id) => {
    const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
    const res = await fetch(postUrl)
    return await res.json()
  })
  const posts = await Promise.all(postsPromises)
  cachedPosts = posts
  return posts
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