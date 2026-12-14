"use strict";
const express = require("express");
const router = express.Router();
const { Book } = require("../books");

router.get("/", async (req, res) => {
   try {
      const books = await Book.find({}).sort({ updatedAt: -1 });
      res.render("mybooks", { books });
   } catch (err) {
      console.error(err);
      res.status(500).send("Could not load your books.");
   }
});

router.post("/remove", async (req, res) => {
   try {
      await Book.deleteOne({ googleId: req.body.googleId });
      res.redirect("/mybooks");
   } catch (err) {
      console.error(err);
      res.status(500).send("Could not remove book.");
   }
});

module.exports = router;