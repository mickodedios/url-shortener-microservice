import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dns from "dns";
import { URL } from "url";

const app = express();
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));

const urls = []; // In-memory storage for URLs

app.get("/", (req, res) => {
  res.send("URL Shortener Microservice");
});

// POST /api/shorturl
app.post("/api/shorturl", (req, res) => {
  const original_url = req.body.url;

  try {
    const urlObj = new URL(original_url); // Validate URL format
    dns.lookup(urlObj.hostname, (err) => {
      if (err) return res.json({ error: "invalid url" });

      // Check if URL already exists
      let index = urls.findIndex((u) => u.original_url === original_url);
      if (index === -1) {
        urls.push({ original_url });
        index = urls.length - 1;
      }

      res.json({ original_url, short_url: index });
    });
  } catch (err) {
    res.json({ error: "invalid url" });
  }
});

// GET /api/shorturl/:short_url
app.get("/api/shorturl/:short_url", (req, res) => {
  const index = parseInt(req.params.short_url);
  if (urls[index]) {
    res.redirect(urls[index].original_url);
  } else {
    res.json({ error: "invalid url" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
