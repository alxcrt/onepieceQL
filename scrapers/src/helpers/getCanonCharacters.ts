import * as cheerio from "cheerio";
import cliProgress from "cli-progress";

import { PATHS } from "../consts";
import { getInfoFromAside, getPageHtml, mapSlowly } from "../utils";

const charactersInfoBar = new cliProgress.SingleBar(
  {
    format:
      "Scraping one piece canon characters info... {bar} {percentage}% || {value}/{total} Characters",
    barCompleteChar: "\u2588",
    barIncompleteChar: " ",
    hideCursor: true,
  },
  cliProgress.Presets.shades_classic
);

interface CharacterMetadata {
  id: string;
  name: string;
  href: string;
}

async function getCanonCharactersMetadata() {
  const html = await getPageHtml(PATHS.ONE_PIECE_CANON_CHARACTERS);

  const $ = cheerio.load(`<div id="mw-content-text">${html}</div>`);

  const charactersMetadata: Array<CharacterMetadata> = [];

  let id = 0;

  $("#mw-content-text > div > table")
    .first()
    .find("tr")
    .slice(1) // Skip the header row
    .each((_, el) => {
      $(el)
        .find("td")
        .each((j, td) => {
          const name = $(td).text().trim();
          const a = $(td).find("a");
          const href = $(a).attr("href");
          if (j == 1 && href && name) {
            charactersMetadata.push({ id: id.toString(), name, href });
            id++;
          }
        });
    });

  return charactersMetadata;
}

async function getCanonCharacterInfo(character: CharacterMetadata) {
  const info = await getInfoFromAside(character.href);
  return {
    id: character.id,
    href: character.href,
    ...info,
  };
}

async function getCanonCharacters(delay: number = 1000, limit: number = 0) {
  const all = await getCanonCharactersMetadata();
  const charactersMetadata = limit ? all.slice(0, limit) : all;

  charactersInfoBar.start(charactersMetadata.length, 0);

  const charactersInfo = await mapSlowly(
    charactersMetadata,
    async (character) => {
      const info = await getCanonCharacterInfo(character);
      charactersInfoBar.increment();
      return { name: character.name, ...info };
    },
    { delay }
  );

  charactersInfoBar.stop();

  return charactersInfo;
}

export default getCanonCharacters;
