import { getDatas } from "./services/getDatas.js"

// const topStoriesUrl = "https://hacker-news.firebaseio.com/v0/newstories.json" // Url de l' Api pour les top stories
// const numberOfPosts = 1000000

// // Récupération de la liste d'ID
// // .then, sert à enchaîner ce qu'on fait avec les données une fois qu'elles sont là , sans bloquer le reste du code (asynchrone)
// fetch(topStoriesUrl)
//     .then(response => response.json()) // On transforme la réponse en JSON
//     .then(id => {
//          const firstId = id.slice(0, numberOfPosts)

//          // forEach sert à boucler sur tout un tableau sans gérer l'index
//          firstId.forEach(id => {
//       const postUrl = `https://hacker-news.firebaseio.com/v0/item/${id}.json`
//       fetch(postUrl)
//         .then(response => response.json())
//         .then(post => {
//           if (post.type === "poll")
//             console.log("found!")
//         })
//     })
//     })

getDatas("story")