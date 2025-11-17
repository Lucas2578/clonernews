import vars from "../utils/variables.js"

async function sortIdsByNewest(ids) {
  const items = await Promise.all(ids.map(fetchItem)); // items = [{id, time, ...}, ...]
  const sorted = items
    .filter(item => item)             // retire les items falsy
    .sort((a, b) => b.time - a.time); // du plus récent au plus ancien
  return sorted; // retourne les objets complets
}

// getComments réutilise les objets
async function getComments(commentsIds) {
  if (!commentsIds) return "";

  const orderedItems = await sortIdsByNewest(commentsIds); // objets triés
  const cmts = document.querySelector('#comments');
  const fragment = document.createDocumentFragment(); // meilleure perf

  for (const data of orderedItems) {
    if (!data || data.deleted || data.dead) continue;

    const cmt = document.createElement('div');
    cmt.className = 'comment';

    const cmtAuthor = document.createElement('p');
    cmtAuthor.className = 'comment-author';
    cmtAuthor.textContent = data.by || 'unknown';

    const cmtTime = document.createElement('p');
    cmtTime.className = 'comment-time';
    cmtTime.textContent = getTimeBy(data.time) + ' ago';

    const cmtText = document.createElement('p');
    cmtText.className = 'comment-text';
    // sécurité : textContent pour éviter XSS ; si tu veux garder le HTML, sanitize d'abord
    cmtText.textContent = data.text ? data.text.replace(/<[^>]+>/g, '') : '';

    cmt.appendChild(cmtAuthor);
    cmt.appendChild(cmtTime);
    cmt.appendChild(cmtText);

    fragment.appendChild(cmt);
  }

  cmts.appendChild(fragment);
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
  const urlAPI = vars.BASE_API + vars.INDIVIDUAL_ITEM_API
  const res = await fetch(`${urlAPI}${id}${vars.RETURN_TYPE_API}`);
  if (!res.ok) throw new Error(`Failed to fetch item ${id}`);
  return res.json();
}

export {getComments};