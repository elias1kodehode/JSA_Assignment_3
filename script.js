const collectionModal = document.getElementById("collection");
const inspectModal = document.getElementById("inspect-pokemon");
const openCollection = document.getElementById("open-collection-button");
const searchBar = document.getElementById("search-collection");
const captureDialog = document.getElementById("capture-dialog");
const captureImage = document.getElementById("capture-image");
const hintStr = document.getElementById("hint-paragraph");
const errorStr = document.getElementById("error-message");
const escapeImage = document.getElementById("escape-image");
const closeCollectionButton = document.getElementById(
  "close-collection-button",
);
const closeInspectButton = document.getElementById("close-inspect-button");
closeInspectButton.addEventListener("click", () => {
  inspectModal.close();
});
const pokemonDetailsContainer = document.getElementById(
  "pokemon-details-container",
);

// const debugButton = document.getElementById("debug-button");
// debugButton.addEventListener("click", () => {
//   collectedPokemons.push(1);
//   collectedPokemons.push(44);
//   collectedPokemons.push(3);
//   // populateCollection();
//   updateCollection();
// });

const url = "https://pokeapi.co/api/v2";
const generationOrder = [
  "generation-ix",
  "generation-viii",
  "generation-vii",
  "generation-vi",
  "generation-v",
  "generation-iv",
  "generation-iii",
  "generation-ii",
  "generation-i",
];
let gameState = "waiting";

const collectedPokemons = JSON.parse(localStorage.getItem("collection")) ?? [];

const pokemonArray = Array.from({ length: 1025 }, (_, i) => i + 1);

const pokemonPool = pokemonArray.filter(
  (value) => !collectedPokemons.includes(value),
);

let currentPokemon = null;

function getNewestSprite(pokemon, direction) {
  for (let generation of generationOrder) {
    for (const [gameName, gameSprites] of Object.entries(
      pokemon.sprites.versions[generation],
    )) {
      if (gameName !== "icons" && gameSprites[direction]) {
        console.log(gameSprites[direction]);
        console.log(gameName, " ", generation);
        return gameSprites[direction];
      } else {
        //  return pokemon.sprites.direction;
      }
    }
  }
  return pokemon.sprites.front_default;
}

openCollection.addEventListener("click", () => {
  collectionModal.showModal();
});
closeCollectionButton.addEventListener("click", () => {
  collectionModal.close();
});

async function fetchFromUrl(url) {
  const response = await fetch(url);
  const data = await response.json();
  return data;
}
let collectionFilter = "all";
searchBar.addEventListener("input", () => {
  updateCollection();
});
const filterButtons = document.querySelectorAll(".filter-button");
// collectionFilter = filterButtons.dataset.filter;
for (const button of filterButtons) {
  button.addEventListener("click", () => {
    filterButtons.forEach((button) => {
      button.classList.remove("active");
    });
    button.classList.add("active");
    collectionFilter = button.dataset.filter;
    console.log(collectionFilter);
    updateCollection();
    console.log(button.dataset.filter);
  });
}
captureDialog.addEventListener("close", () => {
  prepareRound();
  // Prepare the next Pokémon
  // Reset the guessing interface
  // Hide the silhouette
  // Show the Pokéball
});

async function updateCollection() {
  const pokemonCollectionContainer = document.getElementById(
    "pokemon-collection-container",
  );
  pokemonCollectionContainer.innerHTML = "";
  const pokemonListResponse = await fetchFromUrl(
    "https://pokeapi.co/api/v2/pokemon-species?limit=1025",
  );
  const searchValue = searchBar.value.trim().toLowerCase();
  console.log(searchValue);
  const pokemonList = pokemonListResponse.results
    .map((pokemon) => {
      const url = pokemon.url;
      const id = Number(url.split("/").at(-2));
      const name = pokemon.name;
      return { id, name };
    })
    .filter((element) => {
      if (collectionFilter === "collected") {
        return collectedPokemons.includes(element.id);
      } else if (collectionFilter === "missing") {
        return !collectedPokemons.includes(element.id);
      }
      return true;
    })
    .filter((element) => {
      if (
        (collectedPokemons.includes(element.id) &&
          element.name.includes(searchValue)) ||
        String(element.id).padStart(4, "0").includes(searchValue)
      ) {
        return element;
      }
    });

  for (const { id, name } of pokemonList) {
    const pokemon = document.createElement("button");
    const pokemonId = document.createElement("p");
    const pokemonName = document.createElement("p");
    const isCollected = collectedPokemons.includes(id);
    pokemonId.innerText = "#" + String(id).padStart(4, "0");
    pokemonName.innerText = collectedPokemons.includes(id)
      ? capitalizeFirstLetter(name)
      : "?????";

    pokemon.classList.add("collection-card");
    pokemonId.classList.add("pokemon-id");
    pokemonName.classList.add("pokemon-name");
    if (isCollected) {
      pokemon.classList.add("collected");
      pokemon.addEventListener("click", () => {
        showPokemonDetails(id);
      });
    } else {
      pokemon.classList.add("uncollected");
    }
    pokemon.append(pokemonId);
    pokemon.append(pokemonName);
    pokemonCollectionContainer.append(pokemon);
  }
}

async function showPokemonDetails(id) {
  const pokemonContainer = document.createElement("div");
  pokemonDetailsContainer.innerHTML = "";
  const pokemonData = await fetchFromUrl(url + "/pokemon/" + id);
  const identificationContainer = document.createElement("div");
  const statsContainer = document.createElement("div");

  const pokeNumber = document.createElement("p");
  pokeNumber.innerText = String(pokemonData.id).padStart(4, "0");
  identificationContainer.append(pokeNumber);

  const pokemonName = document.createElement("p");
  pokemonName.innerText = capitalizeFirstLetter(pokemonData.species.name);
  identificationContainer.append(pokemonName);
  identificationContainer.classList.add("id-container");
  pokemonContainer.append(identificationContainer);

  const typeContainer = document.createElement("div");
  for (let types of pokemonData.types) {
    const typeIcon = document.createElement("img");

    typeIcon.src = await getPokemonTypeIcon(types.type.url);
    typeContainer.append(typeIcon);
  }

  for (let statType of pokemonData.stats) {
    const stats = document.createElement("p");
    stats.innerText = statType.stat.name + ": " + statType.base_stat;
    statsContainer.append(stats);
  }

  const image = document.createElement("img");

  image.src = getNewestSprite(pokemonData, "front_default");

  pokemonContainer.classList.add("inspect-card");
  typeContainer.classList.add("type-container");
  statsContainer.classList.add("stats-container");
  image.classList.add("inspect-sprite");
  pokemonContainer.append(typeContainer);
  pokemonContainer.append(image);
  pokemonContainer.append(statsContainer);
  pokemonDetailsContainer.append(pokemonContainer);
  inspectModal.showModal();
}

// DOM Init
const guessButton = document.getElementById("guess-button");
const guessContainer = document.querySelector(".guess-container");
const guessInput = document.getElementById("guess-input");
const hintButton = document.getElementById("hint-button");
const pokemonMask = document.getElementById("pokemon-mask");
const nextPokeball = document.getElementById("next-pokeball");

nextPokeball.addEventListener("click", () => {
  openPokeball();
});
function openPokeball() {
  if (gameState !== "waiting") return;
  gameState = "opening";
  nextPokeball.classList.add("opening");
  guessContainer.classList.add("flash");
}
nextPokeball.addEventListener("animationend", (event) => {
  console.log(event.animationName);
  if (event.animationName === "pokeball-open") {
    startRound();
  }
});
guessInput.addEventListener("input", () => {
  errorStr.classList.add("invisible");
});
guessButton.addEventListener("click", () => handleGuess());
function handleGuess() {
  const result = checkInput(guessInput.value, currentPokemon.name);
  if (result) {
    collectedPokemons.push(currentPokemon.id);
    const index = pokemonPool.indexOf(currentPokemon.id);
    playCaptureAnimation(currentPokemon);
    if (index !== -1) {
      pokemonPool.splice(index, 1);
    }
    saveToLocalStorage();
    updateCollection();
    guessButton.disabled = true;
    gameState = "captured";
  } else {
    errorStr.classList.remove("invisible");
    hintButton.disabled = false;
    guessButton.classList.add("shake");
  }
}
guessButton.addEventListener("animationend", (event) => {
  if (event.animationName === "wrong-guess") {
    guessButton.classList.remove("shake");
  }
});
hintButton.addEventListener("click", () => {
  hintStr.classList.remove("invisible");
  hintStr.innerText = revealHint(hintStr.innerText, currentPokemon.name);
});

function initializeDom() {
  const pokeContainer = document.getElementById("pokemon-container");
  const bottomDiv = document.getElementById("bottom-div");
  console.log(pokemonMask);

  guessButton.innerText = "Guess!";
}
async function prepareRound() {
  gameState = "loading";
  escapeImage.hidden = true;
  escapeImage.classList.remove("escaping");
  guessContainer.classList.remove("escaping");
  errorStr.classList.add("invisible");
  hintStr.classList.add("invisible");
  hintStr.innerText = "";
  hintButton.innerText = "Hint (0/2)";
  hintCounter = 0;
  hint = [];
  nextPokeball.classList.remove("opening");
  guessContainer?.classList.remove("flash");
  guessInput.value = "";
  guessButton.disabled = true;
  hintButton.disabled = true;

  currentPokemon = await getRandomPokemon();
  pokemonMask.hidden = true;
  const image = new Image();
  image.src = currentPokemon.sprite;
  await image.decode();

  escapeImage.src = currentPokemon.backSprite;
  await escapeImage.decode();
  pokemonMask.style.setProperty(
    "--pokemon-sprite",
    `url("${currentPokemon.sprite}")`,
  );
  nextPokeball.hidden = false;
  gameState = "waiting";
  updateCollection();
}

function startRound() {
  nextPokeball.hidden = true;
  pokemonMask.hidden = false;
  guessButton.disabled = false;
  hintButton.disabled = false;
  gameState = "playing";
}

// async function buildPage() {
//   const pokeName = document.createElement("h2");
//   const image = document.createElement("img");
//   image.src = currentPokemon.sprite;
//   pokeName.innerText = currentPokemon.name;
//   pokeContainer.append(pokeName);

//   bottomDiv.append(hintStr);
//   hintButton.innerHTML = "Hint!";
//   hintButton.disabled = true;
//   bottomDiv.append(guessInput);
//   bottomDiv.append(guessButton);
//   bottomDiv.append(hintButton);
//   updateCollection();
// }

// async function populateCollection() {
//   for (let pokemon of collectedPokemons) {
//     const pokemonData = await fetchFromUrl(url + "/pokemon/" + pokemon);
//     const pokemonContainer = document.createElement("div");
//     const identificationContainer = document.createElement("div");
//     const statsContainer = document.createElement("div");

//     const pokeNumber = document.createElement("p");
//     pokeNumber.innerText = String(pokemonData.id).padStart(4, "0");
//     identificationContainer.append(pokeNumber);

//     const pokemonName = document.createElement("p");
//     pokemonName.innerText = capitalizeFirstLetter(pokemonData.species.name);
//     identificationContainer.append(pokemonName);
//     identificationContainer.classList.add("id-container");
//     pokemonContainer.append(identificationContainer);

//     const typeContainer = document.createElement("div");
//     for (let key in pokemonData.types) {
//       const typeIcon = document.createElement("img");

//       typeIcon.src = await getPokemonTypeIcon(pokemonData.types[key].type.url);
//       typeContainer.append(typeIcon);
//     }

//     for (let key in pokemonData.stats) {
//       const stat = document.createElement("p");
//       stat.innerHTML =
//         pokemonData.stats[key].stat.name +
//         ": " +
//         pokemonData.stats[key].base_stat;
//       statsContainer.append(stat);
//     }

//     const image = document.createElement("img");

//     image.src = getNewestSprite(pokemonData);
//     pokemonContainer.append(typeContainer);
//     pokemonContainer.append(image);
//     collectionModal.append(pokemonContainer);
//     collectionModal.append(statsContainer);
//   }
// }

function normalizeName(input) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function checkInput(input, answer) {
  const normalizedInput = normalizeName(input);
  const normalizedAnswer = normalizeName(answer);

  if (normalizedAnswer === "nidoranf" || normalizedAnswer === "nidoranm") {
    if (["nidoran", "nidoranf", "nidoranm"].includes(normalizedInput)) {
      return true;
    }
  }
  return normalizedInput === normalizedAnswer;
}

let hintCounter = 0;

function revealHint(currentHint, answer) {
  if (currentHint.length === 0) {
    for (let i = 0; i < answer.length; i++) {
      if (i === 0) {
        hint[i] = answer[i].toUpperCase();
      } else {
        hint[i] = "*";
        console.log(hint[i]);
      }
    }
    hintButton.innerText = "Hint (1/2)";
  } else {
    hint[hint.length - 1] = answer.at(-1);
  }
  hintCounter += 1;
  if (hintCounter === 2) {
    hintButton.innerText = "Give up!";
  }
  if (hintCounter === 3) {
    giveUp();
  }
  console.log(hint);
  return hint.join("");
}

async function getPokemonTypeIcon(typeUrl) {
  const type = await fetchFromUrl(typeUrl);
  return type.sprites["generation-ix"]["scarlet-violet"].name_icon;
}

async function renderPage() {
  currentPokemon = getRandomPokemon();

  const pokemon = await fetchFromUrl(url + "/pokemon/" + currentPokemon);
  const pokemonSprite = getNewestSprite(pokemon);

  const pokemonObject = {
    id: randomPokemon,
    name: pokemon.species.name,
    sprite: pokemonSprite,
  };

  buildPage();
}
function capitalizeFirstLetter(string) {
  return string.replace(/^./, string[0].toUpperCase());
}

function saveToLocalStorage() {
  localStorage.setItem("collection", JSON.stringify(collectedPokemons));
}

async function getRandomPokemon() {
  const randomId = pokemonPool[Math.floor(Math.random() * pokemonPool.length)];
  const pokemon = await fetchFromUrl(url + "/pokemon/" + randomId);
  const pokemonObject = {
    id: randomId,
    name: pokemon.species.name,
    sprite: getNewestSprite(pokemon, "front_default"),
    backSprite: getNewestSprite(pokemon, "back_default"),
  };
  return pokemonObject;
}

function playCaptureAnimation(pokemon) {
  captureImage.src = pokemon.sprite;
  captureImage.alt = pokemon.name;
  captureDialog.showModal();
}

function giveUp() {
  gameState = "escaping";
  pokemonMask.hidden = true;
  escapeImage.src = currentPokemon.backSprite;
  escapeImage.hidden = false;
  guessButton.disabled = true;
  hintButton.disabled = true;
  escapeImage.classList.add("escaping");
  guessContainer.classList.add("escaping");
}
escapeImage.addEventListener("animationend", (event) => {
  if (event.animationName === "pokemon-escape") {
    prepareRound();
  }
});
prepareRound();
