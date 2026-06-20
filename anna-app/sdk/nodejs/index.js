const sampling = require("./sampling");
const storage = require("./storage");
const image = require("./image");
const hostUpload = require("./host_upload");
const context = require("./context");

module.exports = {
  ...sampling,
  ...storage,
  ...image,
  ...hostUpload,
  ...context,
};
