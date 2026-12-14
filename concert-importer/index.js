// Concert importer
//
// Reads dataset.json and creates every venue and every concert in your Strapi, through its REST
// API, each concert at the right venue. It sends the fields with the names they have in
// dataset.json.
//
// Running it twice creates everything twice. To start over, delete the entries in the admin first.
// When Strapi refuses a request, the importer prints Strapi's answer: read it, it tells you why.

import { readFile } from "node:fs/promises";

const { STRAPI_URL } = process.env;

const create = async (collection, fields) => {
  const url = `${STRAPI_URL.replace(/\/+$/, "")}/api/${collection}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: fields }),
  });
  const answer = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      `POST ${url} → ${response.status} ${response.statusText}\n` +
        JSON.stringify(answer, null, 2),
    );
  }
  return answer.data;
};

const run = async () => {
  if (!STRAPI_URL) {
    throw new Error(
      "STRAPI_URL is not set. Copy .env.example to .env and fill it in.",
    );
  }

  const dataset = JSON.parse(
    await readFile(new URL("./dataset.json", import.meta.url), "utf8"),
  );
  console.log(`Importing into ${STRAPI_URL}\n`);

  // A concert points to its venue by the documentId Strapi gave that venue, not by its name.
  const venueIds = new Map();
  for (const venue of dataset.venues) {
    const created = await create("venues", venue);
    venueIds.set(venue.name, created.documentId);
    console.log(`✓ venue    ${venue.name}`);
  }

  let failed = 0;
  for (const concert of dataset.concerts) {
    try {
      await create("concerts", {
        ...concert,
        venue: venueIds.get(concert.venue),
      });
      console.log(`✓ concert  ${concert.artist}`);
    } catch (error) {
      failed++;
      console.error(`✗ concert  ${concert.artist}\n${error.message}\n`);
    }
  }

  const total = dataset.concerts.length;
  console.log(
    `\n${dataset.venues.length} venues, ${total - failed} of ${total} concerts imported.`,
  );
  if (failed) process.exitCode = 1;
};

run().catch((error) => {
  console.error(`\n✗ ${error.message}`);
  process.exitCode = 1;
});
