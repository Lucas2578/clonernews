export let allPosts = []

export function setAllPosts(posts) {
  allPosts = posts
}

export function addPosts(newPosts) {
  allPosts = [...allPosts, ...newPosts]
}

export function prependPosts(newPosts) {
  allPosts = [...newPosts, ...allPosts]
}

export function updatePost(id, updatedPost) {
  const idx = allPosts.findIndex(p => p.id === id)
  if (idx > -1) allPosts[idx] = updatedPost
}

export function clearPosts() {
  allPosts = []
}