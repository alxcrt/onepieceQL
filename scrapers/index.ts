import getCanonCharacters from "./src/helpers/getCanonCharacters";
import getCanonDevilFruits from "./src/helpers/getCanonDevilFruits";
import { saveJSON } from "./src/utils";

async function performScraping() {
  const charactersInfo = await getCanonCharacters(300);
  const devilFruitsInfo = await getCanonDevilFruits(300);
  // An empty list means the wiki changed its page, not that nobody is left.
  if (!charactersInfo.length || !devilFruitsInfo.length) {
    throw new Error("Nothing found, keeping the old files");
  }
  saveJSON(charactersInfo, "charactersInfo.json");
  saveJSON(devilFruitsInfo, "devilFruitsInfo.json");
}

performScraping().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
