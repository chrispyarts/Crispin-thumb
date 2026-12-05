const seriesNames = new Map([
  ["guests", "Unexpected Guests"],
  ["reality", "Reality Glitches"],
  ["deep", "Deep Time Drop-In"],
]);

function youtubeId(link) {
  try {
    const url = new URL(link);
    if (url.protocol !== "https:") return null;

    const host = url.hostname;
    const id = host === "youtu.be"
      ? url.pathname.slice(1)
      : ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(host) && url.pathname === "/watch"
        ? url.searchParams.get("v")
        : null;
    return /^[A-Za-z0-9_-]{11}$/.test(id ?? "") ? id : null;
  } catch {
    return null;
  }
}

const cardTemplate = document.querySelector("#episode-card");
const episodeGrid = document.querySelector("#episode-cards");
const addedVideos = new Set();

for (const [link, series, title, artwork] of window.crispinEpisodes ?? []) {
  const id = youtubeId(link);
  if (!id || addedVideos.has(id) || !seriesNames.has(series) || !title?.trim()) continue;

  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.classList.add(series);
  card.dataset.series = series;
  card.dataset.videoId = id;

  card.querySelector("a").href = `https://www.youtube.com/watch?v=${id}`;
  card.querySelector("h3").textContent = title;
  card.querySelector(".episode-text p").textContent = seriesNames.get(series);

  const image = card.querySelector("img");
  image.src = artwork || `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  episodeGrid.append(card);
  addedVideos.add(id);
}

const channels = [
  { image: "studio", alt: "Crispin in his white hoodie against crumpled paper", caption: "Try the dial." },
  { image: "therapy", alt: "A gloved hand offers Crispin a tissue", videoId: "UOq2mopsa-8" },
  { image: "gravity", alt: "Crispin gets pinned to the floor by gravity", videoId: "CktB6VqqeRQ" },
  { image: "ocean", alt: "Crispin swims away from a prehistoric fish", videoId: "ZH-DcEKg1VM" },
  { image: "episodes/VL56WUzTkYE", alt: "Crispin looks annoyed while Sonic lounges on the couch", videoId: "VL56WUzTkYE" },
];

const dial = document.querySelector("#tune");
const screen = document.querySelector("#screen");
const picture = document.querySelector("#broadcast");
const station = document.querySelector("#station");
const caption = document.querySelector("#broadcast-caption");
const broadcastLink = document.querySelector("#broadcast-link");
let tuningCount = 0;

dial.addEventListener("click", () => {
  tuningCount += 1;
  const channelIndex = tuningCount % channels.length;
  const channel = channels[channelIndex];
  picture.src = `assets/${channel.image}.webp`;
  picture.alt = channel.alt;
  station.textContent = `CH ${String(channelIndex + 1).padStart(2, "0")}`;
  const card = channel.videoId && document.querySelector(`[data-video-id="${channel.videoId}"]`);
  if (card) {
    const title = card.querySelector("h3").textContent;
    caption.textContent = title;
    broadcastLink.href = card.querySelector("a").href;
    broadcastLink.setAttribute("aria-label", `Watch ${title} on YouTube`);
    broadcastLink.hidden = false;
  } else {
    caption.textContent = channel.caption ?? "Try the next channel.";
    broadcastLink.hidden = true;
    broadcastLink.removeAttribute("href");
    broadcastLink.removeAttribute("aria-label");
  }
  dial.style.setProperty("--dial-turn", `${tuningCount * 70 - 28}deg`);
  screen.classList.remove("is-tuning");
  void screen.offsetWidth;
  screen.classList.add("is-tuning");
});

const filters = document.querySelectorAll("[data-filter]");
const episodes = document.querySelectorAll("[data-series]");
const filterStatus = document.querySelector("#filter-status");

for (const button of filters) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;

    for (const filter of filters) {
      filter.setAttribute("aria-pressed", String(filter === button));
    }

    let visibleCount = 0;
    for (const episode of episodes) {
      const matches = button.dataset.filter === "all" || episode.dataset.series === button.dataset.filter;
      episode.hidden = !matches;
      episode.classList.toggle("is-entering", matches);
      if (matches) visibleCount += 1;
    }

    filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? "episode" : "episodes"} shown.`;
  });
}

for (const episode of episodes) {
  episode.addEventListener("animationend", () => {
    episode.classList.remove("is-entering");
  });
}
