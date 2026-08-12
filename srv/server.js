const cds = require("@sap/cds");
const express = require("express");
require("dotenv").config();

cds.on("bootstrap", (app) => {

    app.use(express.json({
        limit: "20mb"
    }));

    app.use(express.urlencoded({
        extended: true,
        limit: "20mb"
    }));

    // Your existing middleware
});

module.exports = cds.server;