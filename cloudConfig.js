const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary-v2');


cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'wanderlust_DEV',
        allowedFormats: ["png", "jpg", "jpeg"],
    },
});

// Delete an uploaded image by its Cloudinary public_id (stored as
// listing.image.filename). Seed listings use external URLs with the
// placeholder filename "listingimage", so those are skipped. A failed
// delete is only logged; it must not fail the listing operation.
const deleteImage = async (filename) => {
    if(!filename || filename === "listingimage" || filename.includes("://")) {
        return;
    }
    try {
        await cloudinary.uploader.destroy(filename);
    } catch(err) {
        console.error("Failed to delete Cloudinary image:", err.message);
    }
};

module.exports = {
    cloudinary,
    storage,
    deleteImage,
};