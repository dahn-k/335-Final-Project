"use strict";
const mongoose = require("mongoose");

const NO_IMAGE = "https://via.placeholder.com/128x192?text=No+Image+Available";

const bookSchema = new mongoose.Schema(
   {
      googleId: { type: String, unique: true, sparse: true },
      title: { type: String, required: true },
      authors: { type: [String], default: ["Unknown Author"] },
      publishedDate: { type: String, default: "" },
      pageCount: { type: Number, default: null },
      isbn: { type: String, default: "" },
      coverImage: { type: String, default: NO_IMAGE },
      review: { type: String, default: "" },
      status: {
         type: String,
         enum: ["Want to Read", "Reading", "Finished", "Did not Finish"],
         default: "Want to Read",
      },
   },
   { timestamps: true }
);

const Book = mongoose.model("Book", bookSchema);

function mapVolume(item) {
   const info = item.volumeInfo || {};
   const identifiers = info.industryIdentifiers || [];
   const isbn13 = identifiers.find((id) => id.type === "ISBN_13");
   const isbn10 = identifiers.find((id) => id.type === "ISBN_10");

   return {
      googleId: item.id,
      title: info.title || "Untitled",
      authors: info.authors || ["Unknown Author"],
      publishedDate: info.publishedDate || "",
      pageCount: info.pageCount ?? null,
      isbn: (isbn13 || isbn10)?.identifier || "",
      coverImage: (info.imageLinks?.thumbnail || NO_IMAGE).replace("http://", "https://"),
   };
}

async function searchGoogleBooks(query, maxResults = 40) {
   const url =
   `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}` +
   `&country=US&maxResults=${maxResults}&key=${process.env.GOOGLE_BOOKS_KEY}`;
   const res = await fetch(url);
   if (!res.ok) throw new Error(`Google Books API error: ${res.status}`);
   const data = await res.json();
   return (data.items || []).map(mapVolume);
}

async function getVolumeById(id) {
   const url = `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(id)}?country=US`;
   const res = await fetch(url);
   if (!res.ok) throw new Error(`Google Books API error: ${res.status}`);
   const item = await res.json();
   return mapVolume(item);
}

function bookFromBody(body) {
   return {
      googleId: body.googleId,
      title: body.title || "Untitled",
      authors: body.authors ? body.authors.split("|") : ["Unknown Author"],
      publishedDate: body.publishedDate || "",
      pageCount: body.pageCount ? Number(body.pageCount) : null,
      isbn: body.isbn || "",
      coverImage: body.coverImage || NO_IMAGE,
   };
}

module.exports = { Book, searchGoogleBooks, getVolumeById, mapVolume, bookFromBody, NO_IMAGE };