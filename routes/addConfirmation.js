"use strict";
const express = require("express");
const router = express.Router();
const { Book, bookFromBody } = require("../books");

router.post("/", (req, res) => {
   const book = bookFromBody(req.body);
   book.review = req.body.review || "";     
   book.status = req.body.mystatus || "";
   res.render("confirmation", { book });
});

router.post("/add", async (req, res) => {
   try {
      const book = bookFromBody(req.body);
      book.review = req.body.review || "";
      book.status = req.body.mystatus || "Want to Read"; 

      await Book.findOneAndUpdate(
         { googleId: book.googleId },
         book,
         { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      res.send(
         `<script>alert("Book successfully added!"); window.location.href = "/mybooks";</script>`
      );
   } catch (err) {
      console.error(err);
      res.status(500).send("Could not add book.");
   }
});

module.exports = router;