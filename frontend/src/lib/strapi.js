import qs from "qs";

/**
 * One Strapi entry (a concert or a venue). Fields come from Strapi; the
 * relations are listed so the editor knows venue.concerts is a list.
 * @typedef {{ [field: string]: any, venue: StrapiEntry, concerts: StrapiEntry[] }} StrapiEntry
 */

/**
 * Fetch from the Strapi REST API at build time.
 * @param {{ endpoint: string, query?: object, wrappedByKey?: string, wrappedByList?: boolean }} params
 * @param {RequestInit} [options]
 * @template [T=StrapiEntry[]] a list of entries, unless wrappedByList is used
 * @returns {Promise<T>}
 */
export default async function fetchApi(
  { endpoint, query, wrappedByKey, wrappedByList },
  options = {},
) {
  const strapiUrl = import.meta.env.STRAPI_URL;

  if (!strapiUrl) {
    throw new Error(
      "STRAPI_URL is not set. Copy frontend/.env.example to frontend/.env and fill it in.",
    );
  }

  if (endpoint.startsWith("/")) {
    endpoint = endpoint.slice(1);
  }

  const url = new URL(
    `${import.meta.env.STRAPI_URL}/api/${endpoint}${
     query ? `?${qs.stringify(query, { encode: false })}` : ``
  }`,
  );

  const res = await fetch(url.toString(), options);

  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }

  let data = await res.json();

  if (wrappedByKey) {
    data = data[wrappedByKey];
  }

  if (wrappedByList) {
    data = data[0];
  }

  if (data == null || (Array.isArray(data) && data.length === 0)) {
    throw new Error(`Strapi returned no data for ${url}`);
  }

  return data;
}