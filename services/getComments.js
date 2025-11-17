import vars from "../utils/variables.js"

// Récupère les commentaires d'un post et les injecte dans le DOM
async function getComments(commentsIds) {
  if (!commentsIds) {
    return "";
  }

  const orderedIds = await sortIdsByNewest(commentsIds);

  for (let comment of orderedIds) {
    fetch(`https://hacker-news.firebaseio.com/v0/item/${comment}.json`)
      .then(response => {
        if (!response.ok) {
          throw `Response status : ${response.status}`;
        }

        return response.json();
      })
      .then(data => {
        let cmts = document.querySelector('#comments');
        let cmt = document.createElement('div');
        cmt.setAttribute('class', 'comment');
        if (!data.deleted && !data.dead) {          
          let cmtAuthor = document.createElement('p')
          cmtAuthor.setAttribute('class', 'comment-author');
          cmtAuthor.innerHTML = data.by;

          let cmtTime = document.createElement('p');
          cmtTime.setAttribute('class', 'comment-time');                
          cmtTime.innerHTML = getTimeBy(data.time) + " ago";

          let cmtText = document.createElement('p')
          cmtText.setAttribute('class', 'comment-text');
          cmtText.innerHTML = data.text
    
          cmt.innerHTML = "<br>";
          cmt.appendChild(cmtAuthor);
          cmt.appendChild(cmtTime);
          cmt.appendChild(cmtText);
          cmt.innerHTML = cmt.innerHTML + "<br>";

          cmts.append(cmt);
        }
      })
  }
}

async function sortIdsByNewest(ids) {
  const items = await Promise.all(ids.map(fetchItem));
  const sorted = items
    .filter(item => item)
    .sort((a, b) => b.time - a.time);
  return sorted.map(item => item.id);
}

function getTimeBy(timeStamp) {
  let dateObj = new Date(timeStamp * 1000);
  let utcString = dateObj.toUTCString();  
  let endTime = new Date();
  const timeDiff = endTime - dateObj;
  const secDiff = Math.floor(timeDiff / 1000);

  if (secDiff < 60) {
    return secDiff + " second(s)";
  } else if (secDiff < 3600) {
    return Math.floor(secDiff / 60) + " minute(s)";
  } else if (secDiff < 86400) {
    return Math.floor(secDiff / 3600) + " hour(s)";
  } else {
    return Math.floor(secDiff / 86400) + " day(s)";
  }

}

async function fetchItem(id) {
  const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  if (!res.ok) throw new Error(`Failed to fetch item ${id}`);
  return res.json();
}

export {getComments};