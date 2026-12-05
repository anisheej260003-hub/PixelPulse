// PixelPulse - Fetch, Render & UI States

// Get HTML elements
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const resultCount = document.getElementById("result-count");

// Create a status message element
const status = document.createElement("p");
status.id = "search-status";
status.className = "status-message";
status.setAttribute("role", "status");
status.setAttribute("aria-live", "polite");

// Place status message above the image gallery
results.parentNode.insertBefore(status, results);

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

  return validItems.length;
}

// Listen for search form submission
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = input.value.trim();

  // Ignore empty searches
  if (!query) {
    return;
  }

  // LOADING STATE
  results.innerHTML = "";

  if (resultCount) {
    resultCount.textContent = "";
  }

  status.textContent = "Searching for images...";
  status.dataset.state = "loading";

  try {
    // Fetch images
    const items = await searchImages(query);

    // Render images
    const count = renderImages(items, query);

    // EMPTY STATE
    if (count === 0) {
      status.textContent =
        `No results for "${query}". Try another search.`;

      status.dataset.state = "empty";
    } else {
      // RESULTS STATE
      status.textContent = "";
    }

  } catch (error) {
    // ERROR STATE
    console.error("Search failed:", error);

    results.innerHTML = "";

    if (resultCount) {
      resultCount.textContent = "";
    }

    status.textContent =
      "Something went wrong. Please try again.";

    status.dataset.state = "error";
  }
});