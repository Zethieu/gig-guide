import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";
import fetchApi from "./lib/strapi.js";

const venues = defineCollection({
  loader: async () => {
    const venues = await fetchApi({
      endpoint: "venues",
      wrappedByKey: "data",
      query: {
        sort: ["name:asc"],
        pagination: { pageSize: 100 },
      },
    });

    return venues.map((venue) => ({
      id: venue.documentId,
      name: venue.name,
      city: venue.city,
      capacity: venue.capacity,
    }));
  },
  schema: z.object({
    name: z.string(),
    city: z.string(),
    capacity: z.number(),
  }),
});

const concerts = defineCollection({
  loader: async () => {
    const concerts = await fetchApi({
      endpoint: "concerts",
      wrappedByKey: "data",
      query: {
        populate: ["venue"],
        sort: ["date:asc"],
        pagination: { pageSize: 100 },
      },
    });

    return concerts.map((concert) => ({
      id: concert.documentId,
      artist: concert.artist,
      date: concert.date,
      price: concert.price,
      genre: concert.genre,
      soldOut: concert.soldOut,
      venue: concert.venue.documentId,
    }));
  },
  schema: z.object({
    artist: z.string(),
    date: z.string(),
    price: z.number(),
    genre: z.string(),
    soldOut: z.boolean(),
    venue: reference("venues"),
  }),
});

export const collections = { venues, concerts };
