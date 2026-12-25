import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";
import path from "path";

import { API_URL } from "./consts";

export const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Utility function to save a JSON file
export const saveJSON = (data: any, filename: string) => {
  const root = path.join(__dirname, "../..");
  for (const folder of ["scrapers", "client/scraper_data"]) {
    fs.writeFileSync(
      path.join(root, folder, filename),
      JSON.stringify(data, null, 2) + "\n"
    );
  }
};

/**
 * The HTML of a wiki page. The pages themselves answer scripts with a 403, the
 * wiki's own API does not. A busy or failing wiki gets a few more tries.
 */
export async function getPageHtml(href: string, tries = 4): Promise<string> {
  const page = decodeURIComponent(
    href.replace(/^\/wiki\//, "").split(/[?#]/)[0]
  );
  for (let attempt = 1; ; attempt++) {
    try {
      const { data } = await axios.get(API_URL, {
        params: {
          action: "parse",
          page,
          prop: "text",
          redirects: 1,
          format: "json",
          formatversion: 2,
        },
        timeout: 20_000,
      });
      if (data.error) throw new Error(`${page}: ${data.error.info}`);
      return data.parse.text;
    } catch (error) {
      if (attempt === tries) throw error;
      await wait(attempt * 2000);
    }
  }
}

/** Runs `work` on every item, a few at a time, and keeps their order. */
export async function mapSlowly<T, R>(
  items: T[],
  work: (item: T) => Promise<R>,
  { delay, atOnce = 3 }: { delay: number; atOnce?: number }
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: atOnce }, async () => {
      while (next < items.length) {
        const at = next++;
        results[at] = await work(items[at]);
        await wait(delay);
      }
    })
  );
  return results;
}

// Utility function remove bracketed footnotes
export const removeFootnotes = (text: string) => {
  return text.replace(/\[.*?\]/g, "");
};

// Function to extract information from the aside section of a webpage
export async function getInfoFromAside(href: string) {
  // The API leaves out the element the page itself has around the article
  const $ = cheerio.load(
    `<div id="mw-content-text">${await getPageHtml(href)}</div>`
  );

  // Object to store all the extracted information
  let info = {};

  // #mw-content-text > div > p:nth-child(3)
  // Find the description of the character/fruit
  // const description = aside.find("p").text();
  $("#mw-content-text > div > p")
    .filter((_, el) => {
      return $(el).text().trim().length > 0;
    })
    .first()
    .each((_, el) => {
      const text = $(el).text().trim();
      info["description"] = removeFootnotes(text);
    });

  // Find the aside element
  const aside = $("aside");

  // Get the image URL
  const img = aside.find("img").attr("src");
  // The picture itself, without the size the page shows it in
  img && (info["image"] = img.split("/revision/")[0]);

  // Iterate through each section in the aside
  aside.find("aside > section").each((_, sectionBody) => {
    // Extract the section title
    const sectionTitle = $(sectionBody).find("h2").text();

    // Object to store information for this section
    let infoSection = {};

    // Iterate through each div in the section
    $(sectionBody)
      .find("div")
      .each((_, row) => {
        let key = "";
        let values: string[] | string = [];

        // Extract the key (usually in an h3 tag)
        $(row)
          .find("h3")
          .each((_, el) => {
            key = $(el).text();
          });
        // Extract the value (usually in a div tag)
        $(row)
          .find("div")
          .each((_, el) => {
            // Find ul and li elements
            let list = $(el).find("ul li").toArray();

            // If there are list elements, extract the text content
            if (list.length > 0) {
              // remove footnotes
              values = list.map((li) => removeFootnotes($(li).text()));
              values = values.filter((v: string) => v.trim().length > 0);
              return;
            }

            // Extract the text content
            let value = $(el)
              .find("br")
              .replaceWith("\n")
              .end()
              .find("hr")
              .replaceWith("\n")
              .end()
              .text();

            // Remove bracketed footnotes
            value = removeFootnotes(value);

            // Check if the value is a list
            if (value.split("\n").length > 1) {
              // Split multiple values into an array
              values = value.split("\n").map((v: string) => v.trim());
              values = values.filter((v: string) => v.length > 0);
            } else {
              values = value;
            }
          });

        // remove : from the key
        key = key.replace(":", "");

        // If both key and value are present, add to the infoSection
        key && values && (infoSection[key] = values);
      });

    // Handle duplicate sections by creating an array
    if (info[sectionTitle]) {
      // If the section already exists, create an array with both the existing and new data
      info[sectionTitle] = [info[sectionTitle], infoSection];
    } else {
      // If it's a new section, add it to the info object
      info[sectionTitle] = infoSection;
    }
  });

  // Return the collected information
  return info;
}
