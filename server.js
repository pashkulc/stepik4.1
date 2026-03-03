const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json"
};

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/comments") {
    fs.readFile("comments.json", "utf8", (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("Błąd serwera");
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(data);
    });
    return;
  }

  if (req.method === "POST" && req.url === "/comments") {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const newComment = JSON.parse(body);

      if (!newComment.author || !newComment.comment) {
        res.writeHead(400);
        res.end("Błędne dane");
        return;
      }

      fs.readFile("comments.json", "utf8", (err, data) => {
        if (err) {
          res.writeHead(500);
          res.end("Błąd serwera");
          return;
        }

        const comments = JSON.parse(data);

        const id = comments.length
          ? comments[comments.length - 1].id + 1
          : 1;

        const commentObj = {
          id,
          author: newComment.author,
          comment: newComment.comment,
          date: new Date().toISOString()
        };

        comments.push(commentObj);

        fs.writeFile(
          "comments.json",
          JSON.stringify(comments, null, 2),
          err => {
            if (err) {
              res.writeHead(500);
              res.end("Błąd zapisu");
              return;
            }

            res.writeHead(201, {
              "Content-Type": "application/json"
            });
            res.end(JSON.stringify(commentObj));
          }
        );
      });
    });

    return;
  }

  let filePath = req.url === "/" ? "/index.html" : req.url;
  filePath = path.join(__dirname, filePath);

  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || "text/plain";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("404 - Nie znaleziono");
      return;
    }

    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Serwer działa na http://localhost:${PORT}`);
});