import * as cheerio from "cheerio";
import cliProgress from "cli-progress";

import { DevilFruitType, PATHS } from "../consts";
import { getInfoFromAside, getPageHtml, mapSlowly } from "../utils";

const devilFruitsInfoBar = new cliProgress.SingleBar(
  {
    format:
      "Scraping one piece canon devil fruits info... {bar} {percentage}% || {value}/{total} Devil Fruits",
    barCompleteChar: "\u2588",
    barIncompleteChar: " ",
    hideCursor: true,
  },
  cliProgress.Presets.shades_classic
);

interface DevilFruitMetadata {
  id: string;
  name: string;
  href: string;
  types: DevilFruitType[];
}

async function getCanonDevilFruitsMetadata() {
  const devilFruitsMetadata: Array<DevilFruitMetadata> = [];
  let id = 0;
  const html = await getPageHtml(PATHS.ONE_PIECE_CANON_DEVIL_FRUITS);

  const $ = cheerio.load(`<div id="mw-content-text">${html}</div>`);

  $("table[title='Devil Fruits Navibox']")
    .find("tbody")
    // Filter the tables that contain Paramecia, Zoan, or Logia
    .filter((_, tbody) => {
      const text = $(tbody).find("th").text().toLowerCase();
      return (
        text.includes("paramecia") ||
        text.includes("zoan") ||
        text.includes("logia")
      );
    })
    .slice(1) // remove the first row
    .each((_, table) => {
      const type = $(table).find("tr").first().text();

      // Get the subType and the devil fruits of this type and subType
      $(table)
        .find("tr")
        .slice(1)
        .each((_, tr) => {
          let subType = $(tr).find("th").first().text();

          // Devil Fruits of this type and subType
          $(tr)
            .find("td")
            .find("a")
            .each((_, el) => {
              const name = $(el).attr("title");
              const href = $(el).attr("href");

              // dont include this (we already have SMILE)
              if (name?.includes("Artificial Devil Fruit")) return;
              // dont include non-canon
              if (subType.toLocaleLowerCase().includes("non-canon")) return;

              // Get the subType
              const sanitizedSubType = !subType.includes("Canon")
                ? (subType = subType.split(":")[0])
                : undefined;

              if (!name || !href || !type) return;

              id++;

              // Check if the devil fruit is already in the array
              const isAlreadyInArray = devilFruitsMetadata.some(
                (df) => df.name === name
              );

              const devilFruitType = (
                sanitizedSubType ? `${sanitizedSubType} ${type}` : type
              ) as DevilFruitType;

              // If it is not, add it to the array
              if (!isAlreadyInArray) {
                devilFruitsMetadata.push({
                  id: id.toString(),
                  name,
                  href,
                  types: [devilFruitType],
                });
              } else {
                // if it is, add the type to the array
                devilFruitsMetadata.forEach((df) => {
                  if (df.name === name) {
                    df.types.push(devilFruitType);
                  }
                });
              }
            });
        });
    });

  return devilFruitsMetadata;
}

async function getCanonDevilFruitInfo(devilFruit: DevilFruitMetadata) {
  const info = await getInfoFromAside(devilFruit.href);
  return {
    id: devilFruit.id,
    href: devilFruit.href,
    types: devilFruit.types,
    ...info,
  };
}

async function getCanonDevilFruits(delay: number = 1000, limit: number = 0) {
  const all = await getCanonDevilFruitsMetadata();
  const devilFruitsMetadata = limit ? all.slice(0, limit) : all;

  devilFruitsInfoBar.start(devilFruitsMetadata.length, 0);

  const devilFruitsInfo = await mapSlowly(
    devilFruitsMetadata,
    async (devilFruit) => {
      const info = await getCanonDevilFruitInfo(devilFruit);
      devilFruitsInfoBar.increment();
      return { name: devilFruit.name, ...info };
    },
    { delay }
  );

  devilFruitsInfoBar.stop();

  return devilFruitsInfo;
}

export default getCanonDevilFruits;
