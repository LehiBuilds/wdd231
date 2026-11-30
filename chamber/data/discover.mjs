export const discoverAreas = [
    {
        id: "town-plaza",
        area: "plaza",
        name: "Mangaldan Town Plaza",
        image: "./images/discover/mangaldan-town-plaza.webp",
        imageAlt: "Mangaldan Town Plaza",
        summary: "A central open space and familiar community landmark in Poblacion.",
        description: "Mangaldan Town Plaza is a central open space in Poblacion where residents and visitors can take a break, meet, and spend time outdoors. It is a recognizable community landmark and a convenient starting point for exploring nearby civic and commercial areas.",
        address: "Poblacion, Mangaldan, Pangasinan"
    },
    {
        id: "parish-church",
        area: "church",
        name: "St. Thomas Aquinas Parish Church",
        image: "./images/discover/mangaldan-st-thomas-aquinas-church.webp",
        imageAlt: "St. Thomas Aquinas Parish Church in Mangaldan",
        summary: "A parish church and place of worship in the town center.",
        description: "St. Thomas Aquinas Parish Church is a Catholic place of worship in Poblacion and a local landmark. Visitors can learn about its role in the community; check with the parish for current service schedules and visitor guidance before visiting.",
        address: "Poblacion, Mangaldan, Pangasinan"
    },
    {
        id: "public-market",
        area: "market",
        name: "Mangaldan Public Market",
        image: "./images/discover/mangaldan-public-market.webp",
        imageAlt: "Mangaldan Public Market",
        summary: "A neighborhood shopping hub for everyday goods and local products.",
        description: "Mangaldan Public Market is a local shopping hub where residents can find everyday goods and products from area vendors. Market activity and available items vary, so visitors can explore the stalls and ask vendors about locally grown or made products.",
        address: "Poblacion, Mangaldan, Pangasinan"
    },
    {
        id: "municipal-hall",
        area: "hall",
        name: "Mangaldan Municipal Hall",
        image: "./images/discover/mangaldan-municipal-hall.webp",
        imageAlt: "Mangaldan Municipal Hall",
        summary: "A civic landmark and center of the municipality's local government.",
        description: "Mangaldan Municipal Hall is a civic landmark in Poblacion and a center for the municipality's local government. Residents visit for municipal information and services. Office schedules and available services can change, so check official municipal channels before making a visit.",
        address: "Poblacion, Mangaldan, Pangasinan"
    },
    {
        id: "poblacion",
        area: "poblacion",
        name: "Poblacion Town Center",
        image: "./images/discover/mangaldan-town-center.webp",
        imageAlt: "Town center in Mangaldan",
        summary: "Mangaldan's central area, with local businesses and community services.",
        description: "Poblacion is Mangaldan's central community and commercial area. Local shops, services, and public places bring residents together, and the town center connects several of the landmarks featured in this guide. Visitors can explore on foot while being mindful of traffic and local access.",
        address: "Poblacion, Mangaldan, Pangasinan"
    },
    {
        id: "rice-fields",
        area: "fields",
        name: "Mangaldan Rice Fields",
        image: "./images/discover/mangaldan-rice-field.webp",
        imageAlt: "Rice field in the Mangaldan countryside",
        summary: "A view of the agricultural landscape around Mangaldan.",
        description: "Rice fields are part of the agricultural landscape surrounding Mangaldan and reflect the importance of farming in the countryside. Their appearance changes with the growing season. Enjoy the scenery from public roads and avoid entering fields or other private property.",
        address: "Rural areas around Mangaldan, Pangasinan"
    },
    {
        id: "countryside-roads",
        area: "roads",
        name: "Countryside Roads",
        image: "./images/discover/mangaldan-countryside-road.webp",
        imageAlt: "A road through the Mangaldan countryside",
        summary: "Rural routes linking the town with surrounding communities and scenery.",
        description: "Countryside roads connect Mangaldan's rural communities with the town center and pass through a landscape of fields and neighborhoods. Road conditions and traffic vary, so take care when travelling, use designated routes, and be considerate of residents and road users.",
        address: "Rural areas around Mangaldan, Pangasinan"
    },
    {
        id: "community-spaces",
        area: "community",
        name: "Community Gathering Places",
        image: "./images/discover/mangaldan-community-gathering.webp",
        imageAlt: "A community gathering in Mangaldan",
        summary: "Shared spaces for local meetings, activities, and community events.",
        description: "Community gathering places give residents room to meet, take part in activities, and celebrate local events. The venue and schedule depend on the activity, so check local announcements for current event details and any visitor guidance.",
        address: "Various locations in Mangaldan, Pangasinan"
    }
];

const discoverGrid = document.querySelector(".discover-grid");
const discoverDialog = document.querySelector("#discover-dialog");
const dialogTitle = document.querySelector("#discover-dialog-title");
const dialogImage = document.querySelector("#discover-dialog-image");
const dialogDescription = document.querySelector("#discover-dialog-description");
const dialogAddress = document.querySelector("#discover-dialog-location");
const dialogClose = document.querySelector("#discover-dialog-close");

if (
    !(discoverGrid instanceof HTMLElement) ||
    !(discoverDialog instanceof HTMLDialogElement) ||
    !(dialogTitle instanceof HTMLHeadingElement) ||
    !(dialogImage instanceof HTMLImageElement) ||
    !(dialogDescription instanceof HTMLParagraphElement) ||
    !(dialogAddress instanceof HTMLElement) ||
    !(dialogClose instanceof HTMLButtonElement)
) {
    throw new Error("Discover page is missing required card or dialog elements.");
}

function createDiscoverCard(place) {
    const card = document.createElement("article");
    card.className = `discover-card discover-card--${place.area}`;

    const image = document.createElement("img");
    image.src = place.image;
    image.alt = place.imageAlt;
    image.width = 300;
    image.height = 200;
    image.loading = "lazy";
    image.decoding = "async";

    const content = document.createElement("div");
    content.className = "discover-card-content";

    const heading = document.createElement("h2");
    heading.textContent = place.name;

    const summary = document.createElement("p");
    summary.textContent = place.summary;

    const learnMore = document.createElement("button");
    learnMore.className = "discover-learn-more";
    learnMore.type = "button";
    learnMore.dataset.placeId = place.id;
    learnMore.setAttribute("aria-haspopup", "dialog");
    learnMore.setAttribute("aria-controls", "discover-dialog");
    learnMore.textContent = "Learn more";

    content.append(heading, summary, learnMore);
    card.append(image, content);
    return card;
}

discoverGrid.replaceChildren(...discoverAreas.map(createDiscoverCard));

discoverGrid.addEventListener("click", (event) => {
    const target = event.target;
    const button = target instanceof Element ? target.closest("[data-place-id]") : null;

    if (!(button instanceof HTMLButtonElement)) {
        return;
    }

    const place = discoverAreas.find((area) => area.id === button.dataset.placeId);
    if (!place) {
        console.error(`No discover place found for "${button.dataset.placeId}".`);
        return;
    }

    dialogTitle.textContent = place.name;
    dialogImage.src = place.image;
    dialogImage.alt = place.imageAlt;
    dialogDescription.textContent = place.description;
    dialogAddress.textContent = place.address;
    discoverDialog.showModal();
});

dialogClose.addEventListener("click", () => discoverDialog.close());

discoverDialog.addEventListener("click", (event) => {
    if (event.target === discoverDialog) {
        discoverDialog.close();
    }
});

const visitMessage = document.querySelector("#visit-message");
const lastVisitKey = "discover-last-visit";
const lastVisit = Number(localStorage.getItem(lastVisitKey));
const now = Date.now();

if (!lastVisit) {
    visitMessage.textContent = "Welcome! Let us know if you have any questions.";
} else {
    const elapsedTime = now - lastVisit;
    const oneDay = 24 * 60 * 60 * 1000;

    if (elapsedTime < oneDay) {
        visitMessage.textContent = "Back so soon! Awesome!";
    } else {
        const daysSinceVisit = Math.floor(elapsedTime / oneDay);
        const dayLabel = daysSinceVisit === 1 ? "day" : "days";
        visitMessage.textContent = `You last visited ${daysSinceVisit} ${dayLabel} ago.`;
    }
}

localStorage.setItem(lastVisitKey, now);