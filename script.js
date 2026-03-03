const commentsDiv = document.getElementById("comments");
const form = document.getElementById("commentForm");

async function loadComments() {
  const res = await fetch("/comments");
  const comments = await res.json();

  commentsDiv.innerHTML = "";

  comments.forEach(c => {
    const div = document.createElement("div");
    div.classList.add("comment");

    div.innerHTML = `
      <strong>${c.author}</strong>
      <small>${new Date(c.date).toLocaleString()}</small>
      <p>${c.comment}</p>
    `;

    commentsDiv.appendChild(div);
  });
}

form.addEventListener("submit", async e => {
  e.preventDefault();

  const author = document.getElementById("author").value.trim();
  const comment = document.getElementById("comment").value.trim();

  if (!author || !comment) {
    alert("Wypełnij wszystkie pola");
    return;
  }

  await fetch("/comments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ author, comment })
  });

  form.reset();
  loadComments();
});

loadComments();