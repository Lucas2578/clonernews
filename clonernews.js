const storiesUrl = "https://hacker-news.firebaseio.com/v0/newstories.json" // Url de l' Api pour les top stories

// 1. Récupérer la liste des ids
const response = await fetch(storiesUrl);
const ids = await response.json();
const firstFive = ids.slice(0,5);

//2. Récupérer les données de chaque item
let stories = []

for (const id of firstFive) {
  const reponse2 = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  const data = await reponse2.json();
  stories = data.map(story => ({
  id: story.id,
  title: story.title,
  auteur: story.by,
  }))

}


console.log(stories)