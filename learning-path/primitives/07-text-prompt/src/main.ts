// Primitives 07: Text prompt
// An app that asks questions, using ask(). It remembers your name between runs.
//
//   first run:   Your name?  →  Lucky number?  →  Hi Dylan!  Lucky 7
//   next runs:   Welcome back  →  Lucky number?  →  ...
//
// While a question is open: the keyboard's controls (see P06). Hold Start to answer.
// Back with nothing typed gives up, and the app quits.

import { InputStack } from "./lib/input";
import { clearAll, show } from "./lib/screen";
import { alphabet } from "./lib/wheel";
import { ask, waitForTap } from "./prompt";

const NAME_KEY = "name";

/** Shows two lines of text. */
function message(top: string, bottom: string): void {
  show([
    { id: "top", type: "text", x: 0, y: 0, width: 72, text: top, font: "small", color: "#FFFFFFFF", scroll_rate: 900 },
    { id: "bottom", type: "text", x: 0, y: 8, width: 72, text: bottom, font: "small", color: "#F08000FF", scroll_rate: 900 },
  ]);
}

// `async` lets main() use `await`: each line waits for the one before to finish, so the app reads
// top to bottom like a conversation, even though it's waiting for buttons in between.
async function main(): Promise<void> {
  const input = new InputStack();
  const quit = () => {
    clearAll();
    input.quit();
  };

  // TODO 5: the name. If localStorage has one under NAME_KEY, use it and show "Welcome back" with
  // the name for a moment (message(), then await waitForTap(input)).
  // If not, ask for it: `const answer = await ask(input, { prompt: "Your name?" })`. If the answer is
  // null they gave up: quit() and return. Otherwise save it with localStorage.setItem().
  const name = "you";

  // TODO 6: a lucky number, digits only (charsets: [alphabet("0", "9")]) and at most 3 of them.
  // An empty answer isn't a number, so keep asking until it isn't empty: a `while` loop.
  const lucky = "7";

  message(`Hi ${name}!`, `Lucky ${lucky}`);
  await waitForTap(input);
  quit();
}

main();

// STRETCH
// - Hold OK on the greeting to forget the name (localStorage.removeItem) and start again.
// - ask() for the name with `initial` set to the saved one, so it can be edited rather than retyped.
// - A yes/no question as a primitive too: confirm(input, "Sure?") resolving true or false.
