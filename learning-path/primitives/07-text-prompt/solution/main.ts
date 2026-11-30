// Primitives 07 solution: Text prompt

import { InputStack } from "./lib/input";
import { clearAll, show } from "./lib/screen";
import { alphabet } from "./lib/wheel";
import { ask, confirm, waitForTap } from "./prompt";

const NAME_KEY = "name";

/** Shows two lines of text. */
function message(top: string, bottom: string): void {
  show([
    { id: "top", type: "text", x: 0, y: 0, width: 72, text: top, font: "small", color: "#FFFFFFFF", scroll_rate: 900 },
    { id: "bottom", type: "text", x: 0, y: 8, width: 72, text: bottom, font: "small", color: "#F08000FF", scroll_rate: 900 },
  ]);
}

async function main(): Promise<void> {
  const input = new InputStack();
  const quit = () => {
    clearAll();
    input.quit();
  };

  // TODO 5
  let name = localStorage.getItem(NAME_KEY);
  if (name) {
    message("Welcome back", name);
    await waitForTap(input);
    // Stretch: offer to change it, starting from the saved name so it can be edited.
    if (await confirm(input, "Change name?")) {
      const edited = await ask(input, { prompt: "Your name?", initial: name });
      if (edited) {
        name = edited;
        localStorage.setItem(NAME_KEY, name);
      }
    }
  } else {
    name = await ask(input, { prompt: "Your name?" });
    if (name === null) {
      quit();
      return;
    }
    localStorage.setItem(NAME_KEY, name);
  }

  // TODO 6
  let lucky: string | null = "";
  while (lucky === "") {
    lucky = await ask(input, { prompt: "Lucky number?", charsets: [alphabet("0", "9")], maxLength: 3 });
  }
  if (lucky === null) {
    quit();
    return;
  }

  message(`Hi ${name}!`, `Lucky ${lucky}`);
  await waitForTap(input);
  quit();
}

main();
