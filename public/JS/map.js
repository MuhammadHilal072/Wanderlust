const map = new mapboxgl.Map({
    accessToken: mapToken,
    container: 'map', // container ID
    center: listing.geometry.coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90
    zoom: 8 // starting zoom
});

// Build the popup with textContent (not innerHTML), so a listing
// location can never inject HTML/script into the page.
const popupContent = document.createElement("div");
const popupTitle = document.createElement("h4");
popupTitle.textContent = listing.location;
const popupText = document.createElement("p");
popupText.textContent = "Exact Loction will be provided after booking";
popupContent.append(popupTitle, popupText);

// Create a default Marker and add it to the map.
const marker1 = new mapboxgl.Marker({color: "red"})
    .setLngLat(listing.geometry.coordinates)   // listing.geometry.coordinates
    .setPopup( new mapboxgl.Popup({offset: 25})
    .setDOMContent(popupContent))
    .addTo(map);


