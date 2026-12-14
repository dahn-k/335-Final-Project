"use strict";

const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const path = require("path");
const portNumber = process.env.PORT || 5000;

app.use(bodyParser.urlencoded({ extended: false }));
app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));

require("dotenv").config({
   path: path.resolve(__dirname, "credentialsDontPost/.env"),
});

app.get('/', (req, res) => {
  res.render('home');
});

app.use("/search", require("./routes/search"));
app.use("/confirmation", require("./routes/addConfirmation"));
app.use("/mybooks", require("./routes/myBooks"));
app.use("/style", express.static(path.resolve(__dirname, "style")));

const mongoose = require("mongoose");

(async () => {
   try {
      await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
      console.log("Connected to MongoDB");

      app.listen(portNumber, () => {
         console.log(`Web server started on http://localhost:${portNumber}`);
      });
   } catch (err) {
      console.error(err);
   }
})();