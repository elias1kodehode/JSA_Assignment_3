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
const correctGuesses = [];

function getNewestSprite(pokemon) {
  for (let generation of generationOrder) {
    for (const [gameName, gameSprites] of Object.entries(
      pokemon.sprites.versions[generation],
    )) {
      if (gameName !== "icons" && gameSprites.front_default) {
        console.log(gameSprites.front_default);
        console.log(gameName, " ", generation);
        return gameSprites.front_default;
      } else {
        //  return pokemon.sprites.front_default;
      }
    }
  }
  return pokemon.sprites.front_default;
}

async function fetchFromUrl(url) {
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

async function buildPage(pokemon) {
  const pokeContainer = document.getElementById("pokemon-container");
  const bottomDiv = document.getElementById("bottom-div");
  const guessInput = document.createElement("input");
  const pokeName = document.createElement("h2");
  const image = document.createElement("img");
  image.src = pokemon.sprite;
  pokeName.innerText = pokemon.name;
  pokeContainer.append(pokeName);

  const pokemonMask = document.getElementById("pokemon-mask");
  console.log(pokemonMask);
  pokemonMask.style.setProperty("--pokemon-sprite", `url("${image.src}`);

  const guessButton = document.createElement("button");
  guessButton.innerText = "Guess!";
  guessButton.addEventListener("click", () => {
    const result = checkInput(guessInput.value, pokemon.name);
    if (result) {
      alert("CORRECT!");
      correctGuesses.push(pokemon.id);
      pokemonMask.classList.remove("pokemon-mask");
      pokemonMask.append(image);
      guessButton.disabled = true;
    } else {
      hintButton.disabled = false;
    }
  });

  const hintStr = document.createElement("p");

  const hintButton = document.createElement("button");
  hintButton.addEventListener("click", () => {
    hintStr.innerText = revealHint(hintStr.innerText, pokemon.name);
  });
  bottomDiv.append(hintStr);
  hintButton.innerHTML = "Hint!";
  hintButton.disabled = true;
  bottomDiv.append(guessInput);
  bottomDiv.append(guessButton);
  bottomDiv.append(hintButton);
}

function checkInput(input, answer) {
  if (input.trim().toLowerCase() === answer.trim().toLowerCase()) {
    return true;
  } else {
    return false;
  }
}
let hintCounter = 0;
function revealHint(currentHint, answer) {
  let hint = [];
  if (!currentHint) {
    for (let i = 0; i < answer.length; i++) {
      if (i === 0) {
        hint[i] = answer[i].toUpperCase();
      } else {
        hint[i] = "*";
        console.log(hint[i]);
      }
    }
  }
  hintCounter += 1;
  return hint.join("");
}
async function renderPage() {
  let randomPokemon = getRandomPokemon();
  const pokemon = await fetchFromUrl(url + "/pokemon/" + randomPokemon);

  const pokemonSprite = getNewestSprite(pokemon);

  const pokemonObject = {
    id: randomPokemon,
    name: pokemon.species.name,
    sprite: pokemonSprite,
  };

  buildPage(pokemonObject);
}

function getRandomPokemon() {
  return Math.floor(Math.random() * 1025) + 1;
}

renderPage();
