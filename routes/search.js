"use strict";
const express = require("express");
const router = express.Router();
const { searchGoogleBooks } = require("../books");

router.get("/", async (req, res) => {
   try {
      const results = await searchGoogleBooks(req.query.query);
      if (results.length === 0) {
         return res.send("No books found.");
      }
      res.render("bookResult", { books: results }); 
   } catch (err) {
      console.error(err);
      res.status(500).send("Something went wrong.");
   }
});

module.exports = router;