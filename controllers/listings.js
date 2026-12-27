const Listing = require("../models/listing.js");
const {deleteImage} = require("../cloudConfig.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });


module.exports.index = async (req, res) => {
    const {category} = req.query;
    let allListings;
    if(category) {
        // Older listings may still use the misspelled "Castels" category.
        const categories = (category === "Castles" || category === "Castels")
            ? ["Castles", "Castels"]
            : [category];
        allListings = await Listing.find({category: {$in: categories}});
    }else {
        allListings = await Listing.find({});
    }
    res.render("listings/index.ejs", {allListings, category});
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let {id} = req.params;;
    const listing = await Listing.findById(id).populate({path: "reviews", populate: {path: "author"}, }).populate("owner");
    if(!listing) {
        req.flash("error", "Requested Listing does not exist!");               // use flash npm package for messages.
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.createListing = async (req, res, next) => {
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    })
    .send();

    // Check if Mapbox found the location
    if (!response.body.features.length) {
        req.flash("error", "Location not found!");
        return res.redirect("/listings/new");
    }

    if(!req.file) {
        req.flash("error", "Please upload an image for the listing!");
        return res.redirect("/listings/new");
    }

    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};

    newListing.geometry = response.body.features[0].geometry;

    await newListing.save();
    req.flash("success", "New Listing Created!");                              // use flash npm package for messages.
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Requested Listing does not exist!");                // use flash npm package for messages.
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

    res.render("listings/edit.ejs", {listing, originalImageUrl});
};

module.exports.updateListing = async (req, res) => {
    let {id} = req.params;
    
    // Get the new coordinates from the new location
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    }).send();
    
    // Check if Mapbox found the location
    if (!response.body.features.length) {
        req.flash("error", "Location not found!");
        return res.redirect(`/listings/${id}/edit`);
    }

    // Remember the old image so it can be removed if a new one is uploaded.
    let oldImageFilename = null;
    if(typeof req.file !== "undefined") {
        let existingListing = await Listing.findById(id);
        oldImageFilename = existingListing && existingListing.image
            ? existingListing.image.filename
            : null;
    }

    let listing = await Listing.findByIdAndUpdate(
        id, 
        {...req.body.listing }, 
        { new: true, runValidators: true }
    );

    // Update geometry
    listing.geometry = response.body.features[0].geometry;

    if(typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
    }
    await listing.save();

    if(oldImageFilename && oldImageFilename !== listing.image.filename) {
        await deleteImage(oldImageFilename);
    }

    req.flash("success", "Listing Updated!");                                   // use flash npm package for messages.
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let {id} = req.params;
    let delListing = await Listing.findByIdAndDelete(id);
    if(delListing && delListing.image) {
        await deleteImage(delListing.image.filename);
    }
    req.flash("success", "Listing Deleted!");                                   // use flash npm package for messages.
    res.redirect("/listings");
};

