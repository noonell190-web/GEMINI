(() => {
  const games = window.gameEntries;
  const gamesGrid = document.getElementById("games-grid");
  const navLinks = document.getElementById("nav-links");
  const navToggle = document.getElementById("nav-toggle");

  if (!Array.isArray(games) || !gamesGrid || !navLinks || !navToggle) {
    throw new Error("Не удалось инициализировать каталог игр.");
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function createMetaItem(label, value) {
    const item = createElement("span");
    item.setAttribute("role", "listitem");
    const strong = createElement("strong", "", `${label}:`);
    item.append(strong, document.createTextNode(` ${value}`));
    return item;
  }

  function createCard(game) {
    const article = createElement("article", "game-card-wrap");
    article.id = `card-${game.id}`;

    const trigger = createElement("button", "card-trigger");
    trigger.type = "button";
    trigger.setAttribute("aria-label", `Подробнее о ${game.title}`);
    trigger.setAttribute("aria-haspopup", "dialog");

    const media = createElement("span", "card-media");
    const image = createElement("img");
    image.src = game.image;
    image.alt = game.alt;
    image.loading = "lazy";
    media.append(image);

    const body = createElement("span", "card-body");
    const top = createElement("span", "card-top");
    const title = createElement("span", "card-title", game.title);
    title.setAttribute("role", "heading");
    title.setAttribute("aria-level", "3");
    top.append(title, createElement("span", "card-year", game.year));

    const metaList = createElement("span", "meta-list");
    metaList.setAttribute("role", "list");
    metaList.append(
      createMetaItem("Сеттинг", game.setting),
      createMetaItem("Темп боя", game.pace),
      createMetaItem("Механика", game.mechanics)
    );

    const footerHint = createElement("div", "card-footer-hint");
    footerHint.append(
      createElement("span", "", "Открыть досье"),
      createElement("span", "card-arrow", "→")
    );
    footerHint.lastElementChild.setAttribute("aria-hidden", "true");

    body.append(top, metaList, footerHint);
    trigger.append(media, body);
    article.append(trigger);
    gamesGrid.append(article);

    return trigger;
  }

  function createDossierBlock(section) {
    const block = createElement(section.spoiler ? "details" : "div", "modal-block");
    if (section.spoiler) {
      block.classList.add("spoiler-block");
      block.append(createElement("summary", "", "Спойлеры: боссы"));
    } else {
      block.append(createElement("h3", "", section.heading));
    }
    block.append(createElement("p", "", section.text));
    return block;
  }

  function createDialog(game) {
    const dialog = createElement("dialog", "modal-dialog");
    const titleId = `dialog-title-${game.id}`;
    dialog.setAttribute("aria-labelledby", titleId);

    const header = createElement("div", "modal-header");
    const titleGroup = createElement("div");
    titleGroup.append(
      createElement("p", "modal-kicker", `Досье архива • ${game.year}`),
      createElement("h2", "modal-title", game.title)
    );
    titleGroup.lastElementChild.id = titleId;

    const closeButton = createElement("button", "modal-close", "×");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Закрыть досье");
    closeButton.addEventListener("click", () => dialog.close());
    header.append(titleGroup, closeButton);

    const sections = createElement("div", "modal-sections");
    game.dossier.forEach((section) => sections.append(createDossierBlock(section)));

    const footer = createElement("div", "modal-footer");
    const footerButton = createElement("button", "modal-btn-close", "Вернуться к архиву");
    footerButton.type = "button";
    footerButton.addEventListener("click", () => dialog.close());
    footer.append(footerButton);

    dialog.append(header, sections, footer);
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      const clickedOutside =
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;
      if (clickedOutside) dialog.close();
    });

    document.body.append(dialog);
    return dialog;
  }

  function setNavigationExpanded(expanded) {
    navToggle.setAttribute("aria-expanded", String(expanded));
    navToggle.setAttribute("aria-label", expanded ? "Закрыть меню" : "Открыть меню");
    navLinks.classList.toggle("is-open", expanded);
    navToggle.querySelector(".nav-toggle-icon").textContent = expanded ? "×" : "☰";
  }

  games.forEach((game) => {
    const trigger = createCard(game);
    const navigationItem = createElement("li");
    const navigationLink = createElement("a", "", game.title);
    navigationLink.href = `#card-${game.id}`;
    navigationItem.append(navigationLink);
    navLinks.append(navigationItem);

    const dialog = createDialog(game);
    trigger.addEventListener("click", () => dialog.showModal());
  });

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    setNavigationExpanded(!expanded);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) setNavigationExpanded(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    const openDialog = document.querySelector("dialog[open]");
    if (openDialog) {
      event.preventDefault();
      openDialog.close();
      return;
    }

    if (navToggle.getAttribute("aria-expanded") === "true") {
      setNavigationExpanded(false);
      navToggle.focus();
    }
  });
})();
