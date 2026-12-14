import header from "../partials/header.html?raw";
import footer from "../partials/footer.html?raw";

export function loadHeaderFooter() {
  document.querySelector("#main-header").innerHTML = header;
  document.querySelector("#main-footer").innerHTML = footer;
}
