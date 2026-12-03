"use strict";
const settings = new URL(location.href);
const portInputs = [...document.querySelectorAll("[data-port]")];
for (const input of portInputs) {
  const supplied = settings.searchParams.get(input.dataset.port);
  if (supplied && /^\d+$/.test(supplied) && Number(supplied) >= 1024 && Number(supplied) <= 65535) {
    input.value = supplied;
  } else if (input.dataset.port === "mcq" && location.port) {
    input.value = location.port;
  }
}
function updateAppLinks() {
  for (const input of portInputs) {
    if (input.checkValidity()) settings.searchParams.set(input.dataset.port, input.value);
  }
  for (const input of portInputs) {
    const link = document.querySelector(`[data-app="${input.dataset.port}"]`);
    if (!input.checkValidity()) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      continue;
    }
    const destination = new URL("/", location.href);
    destination.port = input.value;
    for (const peer of portInputs) {
      if (peer.checkValidity()) destination.searchParams.set(peer.dataset.port, peer.value);
    }
    link.href = destination.href;
    link.removeAttribute("aria-disabled");
  }
  history.replaceState(null, "", settings.href);
}
for (const input of portInputs) input.addEventListener("input", updateAppLinks);
updateAppLinks();
