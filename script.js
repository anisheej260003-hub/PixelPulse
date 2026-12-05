
// FrameFind - JavaScript functionality will be added in Part 2.

// PixelPulse - Fetch & Render

// Get HTML elements
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const resultCount = document.getElementById("result-count");

// Fetch images from Wikimedia Commons API
async function searchImages(query) {
  const url =
    "https://commons.wikimedia.org/w/api.php?action=query" +
    "&generator=search" +
    "&gsrsearch=" + encodeURIComponent(query) +
    "&gsrnamespace=6" +
    "&gsrlimit=12" +
    "&prop=imageinfo" +
    "&iiprop=url" +
    "&iiurlwidth=400" +
    "&format=json" +
    "&origin=*";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch images");
  }

  const data = await response.json();

  const items = data.query
    ? Object.values(data.query.pages)
    : [];

  return items;
}

// Render images inside the results container
function renderImages(items, query) {
  results.innerHTML = "";

  const validItems = items.filter((item) => {
    return item.imageinfo && item.imageinfo[0].thumburl;
  });

  if (resultCount) {
    resultCount.textContent =
      `Showing ${validItems.length} results for "${query}"`;
  }

  validItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    const imageLink = document.createElement("a");
    imageLink.href = item.imageinfo[0].url;
    imageLink.target = "_blank";
    imageLink.rel = "noopener noreferrer";

    const image = document.createElement("img");
    image.src = item.imageinfo[0].thumburl;
    image.alt = item.title;
    image.loading = "lazy";

    const caption = document.createElement("p");
    caption.textContent = item.title
      .replace("File:", "")
      .replace(/\.[^/.]+$/, "");

    imageLink.appendChild(image);
    card.appendChild(imageLink);
    card.appendChild(caption);

    results.appendChild(card);
  });
}

// Listen for search form submission
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = input.value.trim();

  // Ignore empty searches
  if (!query) {
    return;
  }

  try {
    const items = await searchImages(query);
    renderImages(items, query);
  } catch (error) {
    console.error("Search failed:", error);
  }
});
