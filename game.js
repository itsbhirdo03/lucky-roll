"use strict";

const $ = id => document.getElementById(id);

const categories = [
  ["ones","Ones"],
  ["twos","Twos"],
  ["threes","Threes"],
  ["fours","Fours"],
  ["fives","Fives"],
  ["sixes","Sixes"],
  ["three","Three of a Kind"],
  ["four","Four of a Kind"],
  ["full","Full House"],
  ["small","Small Straight"],
  ["large","Large Straight"],
  ["yahtzee","Yahtzee"],
  ["chance","Chance"]
];

const faces = ["","⚀","⚁","⚂","⚃","⚄","⚅"];
const SAVE = "simpleYahtzee";

// Game variables
let players = [];
let current = 0;
let round = 1;
let gameOver = false;
let rolling = false;
let sound = true;
let computerThinking = false;

// Steven's special dice
let rigValues = [6,6,6,6,6];
let rigEnabled = false;

// CREATE PLAYERS
function createPlayer(name, isComputer = false) {
  return {
    name,
    isComputer,
    dice: [1,1,1,1,1],
    held: [false,false,false,false,false],
    rolls: 0,
    scores: {},
    bonus: 0
  };
}

// NEW GAME
function newGame() {
  showModal(
    "🎲",
    "NEW GAME",
    "Choose your players.",
    `
      <div class="score-tabs">
        <button id="soloMode">SOLO</button>
        <button id="duoMode">TWO PLAYERS</button>
         <button id="computerMode">VS COMPUTER</button>
      </div>

      <input id="name1" class="name-input"
        placeholder="Player 1 name" value="Player 1">

      <div id="name2Field" class="hidden">
        <input id="name2" class="name-input"
          placeholder="Player 2 name" value="Player 2">
      </div>
    `,
    `
      <button class="secondary" id="cancelGame">CANCEL</button>
      <button class="primary" id="startGame">START</button>
    `
  );

  let twoPlayers = false;
  let vsComputer = false;

  $("soloMode").onclick = () => {
    twoPlayers = false;
    vsComputer = false;
    $("name2Field").classList.add("hidden");
  };

  $("duoMode").onclick = () => {
    twoPlayers = true;
    vsComputer = false;
    $("name2Field").classList.remove("hidden");
  };

  $("computerMode").onclick = () => {
    twoPlayers = false;
    vsComputer = true;
    $("name2Field").classList.add("hidden");
  };

  $("cancelGame").onclick = closeModal;

  $("startGame").onclick = () => {
    players = [
      createPlayer($("name1").value.trim() || "Player 1")
    ];

    if (twoPlayers) {
      players.push(
        createPlayer($("name2").value.trim() || "Player 2")
      );
    } else if (vsComputer) {
      players.push(createPlayer("Computer", true));
    }

    current = 0;
    round = 1;
    gameOver = false;
    rigValues = [6,6,6,6,6];

    closeModal();
    render();
    startComputerTurn();
  };
}

// MODALS
function showModal(icon,title,description,body,buttons) {
  $("modalIcon").textContent = icon;
  $("modalTitle").textContent = title;
  $("modalDescription").textContent = description;
  $("modalBody").innerHTML = body;
  $("modalActions").innerHTML = buttons;
  $("modal").classList.remove("hidden");
}

function closeModal() {
  $("modal").classList.add("hidden");
}

// STEVEN'S DICE CONTROLS
function updateRig() {
  rigEnabled =
    players.length > 0 &&
    players[0].name === "itsbhirdo03";

  $("rigPanel").classList.toggle("hidden",!rigEnabled);

  if (!rigEnabled) return;

  $("rigControls").innerHTML = rigValues.map((v,i) => `
    <label>
      Die ${i+1}
      <select data-rig="${i}">
        ${[1,2,3,4,5,6].map(n => `
          <option value="${n}" ${n===v?"selected":""}>
            ${n}
          </option>
        `).join("")}
      </select>
    </label>
  `).join("");

  document.querySelectorAll("[data-rig]").forEach(select => {
    select.onchange = () => {
      rigValues[Number(select.dataset.rig)] =
        Number(select.value);
    };
  });
}

// DICE CALCULATIONS
function total(dice) {
  return dice.reduce((a,b) => a+b,0);
}

function counts(dice) {
  return Array.from({length:7},(_,i) =>
    dice.filter(d => d===i).length
  );
}

function yahtzee(dice) {
  return dice.every(d => d===dice[0]);
}

function straight(dice,length) {
  const values = new Set(dice);

  const sequences = [
    [1,2,3,4],
    [2,3,4,5],
    [3,4,5,6],
    [1,2,3,4,5],
    [2,3,4,5,6]
  ];

  return sequences.some(s =>
    s.length===length &&
    s.every(n => values.has(n))
  );
}

// SCORING
function score(id,dice) {
  const c = counts(dice);
  const sum = total(dice);
  const max = Math.max(...c);

  if (["ones","twos","threes","fours","fives","sixes"].includes(id)) {
    const face = categories.findIndex(x=>x[0]===id)+1;
    return c[face]*face;
  }

  switch(id) {
    case "three": return max>=3 ? sum : 0;
    case "four": return max>=4 ? sum : 0;
    case "full": return c.includes(3)&&c.includes(2) ? 25 : 0;
    case "small": return straight(dice,4) ? 30 : 0;
    case "large": return straight(dice,5) ? 40 : 0;
    case "yahtzee": return yahtzee(dice) ? 50 : 0;
    case "chance": return sum;
    default: return 0;
  }
}

// BONUS YAHTZEE JOKER RULES
function possibleScore(player,id) {
  if (id in player.scores) return null;

  if (!(yahtzee(player.dice) && player.scores.yahtzee===50)) {
    return score(id,player.dice);
  }

  const face = player.dice[0];
  const upper = ["ones","twos","threes","fours","fives","sixes"];
  const matching = upper[face-1];

  if (!(matching in player.scores)) {
    return id===matching ? score(id,player.dice) : null;
  }

  const lower = categories.slice(6).map(c=>c[0]);
  const openLower = lower.filter(c=>!(c in player.scores));

  if (openLower.length) {
    if (!openLower.includes(id)) return null;
    if (id==="full") return 25;
    if (id==="small") return 30;
    if (id==="large") return 40;
    return score(id,player.dice);
  }

  return upper.includes(id) ? 0 : null;
}

// SCORE TOTALS
function upperTotal(p) {
  return categories.slice(0,6).reduce(
    (sum,c)=>sum+(p.scores[c[0]]||0),0
  );
}

function upperBonus(p) {
  return upperTotal(p)>=63 ? 35 : 0;
}

function totalScore(p) {
  return Object.values(p.scores).reduce((a,b)=>a+b,0)
    +upperBonus(p)+p.bonus;
}

// ROLL DICE
async function rollDice() {
  const p = players[current];

  if (rolling || gameOver || p.rolls>=3) return;

  if (rigEnabled && current===0 && p.held.every(Boolean)) {
    notify("Release at least one die!");
    return;
  }

  rolling = true;
  $("rollButton").disabled = true;

  document.querySelectorAll(".die").forEach((die,i)=>{
    if (!p.held[i]) die.classList.add("rolling");
  });

  await new Promise(resolve=>setTimeout(resolve,500));

  p.dice = p.dice.map((d,i)=>{
    if (p.held[i]) return d;

    if (rigEnabled && current===0) {
      return rigValues[i];
    }

    return Math.floor(Math.random()*6)+1;
  });

  p.rolls++;
  rolling = false;

  if (yahtzee(p.dice)) {
    if (p.scores.yahtzee===50) {
      p.bonus+=100;
      notify("🎉 BONUS YAHTZEE! +100");
    } else {
      notify("🎲 YAHTZEE!");
    }
    celebrate();
  }

  render();
}

// HOLD DICE
function holdDie(index) {
  const p = players[current];

  if (p.rolls===0 || rolling || p.isComputer) return;

  p.held[index] = !p.held[index];
  renderDice();
}

// SELECT A SCORE
function recordScore(id) {
  const p = players[current];

  if (!p.rolls || gameOver || id in p.scores) return;

  const value = possibleScore(p,id);

  if (value===null) {
    notify("Choose an available category.");
    return;
  }

  p.scores[id]=value;

  p.rolls=0;
  p.held=[false,false,false,false,false];

  if (players.every(p=>
    categories.every(c=>c[0] in p.scores)
  )) {
    gameOver=true;
    render();
    showWinner();
    return;
  }

  if (players.length===2) {
    current=1-current;
  }

  round=Math.min(
    13,
    Math.max(...players.map(p=>Object.keys(p.scores).length))+1
  );

  render();
  startComputerTurn();
}

// COMPUTER PLAYER
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function bestComputerChoice(player, dice) {
  const previous = player.dice;
  player.dice = dice;
  let bestId = null;
  let bestValue = -1;

  for (const [id] of categories) {
    const value = possibleScore(player, id);
    if (value !== null && value > bestValue) {
      bestValue = value;
      bestId = id;
    }
  }

  player.dice = previous;
  return { id: bestId, value: bestValue };
}

// Simulate likely outcomes for every possible combination of held dice.
// The computer keeps the combination with the highest expected score.
function computerHoldChoice(player) {
  let bestMask = 0;
  let bestExpected = -Infinity;
  const dice = player.dice.slice();
  const simulations = 90;

  for (let mask = 0; mask < 32; mask++) {
    let expected = 0;

    for (let trial = 0; trial < simulations; trial++) {
      const result = dice.map((die, i) =>
        mask & (1 << i) ? die : Math.floor(Math.random() * 6) + 1
      );
      expected += bestComputerChoice(player, result).value;
    }

    expected /= simulations;
    if (expected > bestExpected) {
      bestExpected = expected;
      bestMask = mask;
    }
  }

  return Array.from({length: 5}, (_, i) => Boolean(bestMask & (1 << i)));
}

async function startComputerTurn() {
  if (computerThinking || gameOver || !players.length ||
      !players[current].isComputer) return;

  computerThinking = true;
  const player = players[current];
  await wait(650);

  while (player.rolls < 3 && !gameOver && players[current] === player) {
    player.held = player.rolls > 0
      ? computerHoldChoice(player)
      : [false, false, false, false, false];

    player.dice = player.dice.map((die, i) =>
      player.held[i] ? die : Math.floor(Math.random() * 6) + 1
    );
    player.rolls++;
    render();
    await wait(700);
  }

  if (gameOver || players[current] !== player) {
    computerThinking = false;
    return;
  }

  const choice = bestComputerChoice(player, player.dice);
  computerThinking = false;

  if (choice.id !== null) {
    const categoryName = categories.find(c => c[0] === choice.id)[1];
    notify("Computer chose " + categoryName + " for " + choice.value + " points.");
    await wait(650);
    recordScore(choice.id);
  }
}

// RENDER DICE
function renderDice() {
  const p=players[current];

  $("dice").innerHTML=p.dice.map((d,i)=>`
    <button class="die ${p.held[i]?"held":""}"
      data-die="${i}"
      ${p.rolls===0||rolling||gameOver||p.isComputer?"disabled":""}>
      ${faces[d]}
    </button>
  `).join("");

  document.querySelectorAll("[data-die]").forEach(button=>{
    button.onclick=()=>holdDie(Number(button.dataset.die));
  });
}

// RENDER SCORECARD
function renderScorecard() {
  const p=players[current];

  $("scorecard").innerHTML=categories.map((c,i)=>{
    const id=c[0];
    const used=id in p.scores;
    const possible=possibleScore(p,id);

    return `
      <tr>
        <td>
          <button class="score-button"
            data-score="${id}"
            ${used||!p.rolls||possible===null||p.isComputer?"disabled":""}>
            ${c[1]}
          </button>
        </td>

        <td>${p.rolls&&!used&&possible!==null?possible:"—"}</td>

        <td class="score-value">
          ${used?p.scores[id]:"—"}
        </td>
      </tr>
    `;
  }).join("");

  document.querySelectorAll("[data-score]").forEach(button=>{
    button.onclick=()=>recordScore(button.dataset.score);
  });

  $("upper").textContent=upperTotal(p);
  $("upperBonus").textContent=upperBonus(p);
  $("bonus").textContent=p.bonus;
  $("total").textContent=totalScore(p);
}

// RENDER PLAYERS
function renderPlayers() {
  $("players").innerHTML=players.map((p,i)=>`
    <div class="player-card ${i===current?"active":""}">
      <strong>${escapeHTML(p.name)}</strong>
      <div class="points">${totalScore(p)}</div>
      <small>${Object.keys(p.scores).length}/13 turns</small>
    </div>
  `).join("");

  $("scoreboard").innerHTML=players.map(p=>`
    <div class="player-card">
      ${escapeHTML(p.name)}
      <div class="points">${totalScore(p)} PTS</div>
    </div>
  `).join("");
}

// MAIN DISPLAY
function render() {
  if (!players.length) return;

  const p=players[current];

  updateRig();

  $("round").textContent=round+" / 13";
  $("rolls").textContent=3-p.rolls;
  $("turn").textContent=(current+1)+" / "+players.length;
  $("status").textContent=p.isComputer ? "Computer is thinking..." : p.name+"'s turn";

  $("rollHint").textContent=p.rolls===0
    ?"Ready to roll."
    :p.rolls===3
      ?"Choose a category."
      :"Hold dice or roll again.";

  $("rollButton").disabled=
    gameOver||p.rolls>=3||rolling||p.isComputer;

  $("rollButton").textContent=
    p.rolls===0?"⚄ ROLL DICE":
    p.rolls===3?"CHOOSE A CATEGORY":"⚄ ROLL AGAIN";

  $("sound").textContent=sound?"♫ SOUND ON":"♫ SOUND OFF";

  renderDice();
  renderScorecard();
  renderPlayers();

  saveGame();
}

// SAVE AND LOAD
function saveGame() {
  try {
    localStorage.setItem(SAVE,JSON.stringify({
      players,current,round,gameOver,rigValues,sound
    }));
  } catch(e) {
    console.error("Save failed:",e);
  }
}

function loadGame() {
  try {
    const data=JSON.parse(localStorage.getItem(SAVE));

    if (!data||!Array.isArray(data.players)) return false;
    if (![1,2].includes(data.players.length)) return false;

    if (!Number.isInteger(data.current)||
        data.current<0||
        data.current>=data.players.length) return false;

    for (const p of data.players) {
      if (!p||typeof p.name!=="string"||
          !Array.isArray(p.dice)||p.dice.length!==5||
          !Array.isArray(p.held)||p.held.length!==5||
          !p.scores||typeof p.scores!=="object"||
          !Number.isInteger(p.rolls)||p.rolls<0||p.rolls>3) {
        return false;
      }

      if (!p.dice.every(n=>Number.isInteger(n)&&n>=1&&n<=6)) return false;
      if (!p.held.every(n=>typeof n==="boolean")) return false;

      if (!Object.entries(p.scores).every(([id,n])=>
        categories.some(c=>c[0]===id)&&Number.isInteger(n)&&n>=0
      )) return false;
    }

    if (!Array.isArray(data.rigValues)||
        data.rigValues.length!==5||
        !data.rigValues.every(n=>Number.isInteger(n)&&n>=1&&n<=6)) return false;

    players=data.players.map(p=>({...p,isComputer:Boolean(p.isComputer)}));
    current=data.current;
    round=data.round;
    gameOver=Boolean(data.gameOver);
    rigValues=data.rigValues;
    sound=data.sound!==false;

    return true;

  } catch(e) {
    console.error("Load failed:",e);
    return false;
  }
}

// WINNER
function showWinner() {
  const best=Math.max(...players.map(totalScore));

  const winners=players.filter(p=>totalScore(p)===best);

  showModal(
    "🏆",
    winners.length>1?"IT'S A TIE!":"GAME OVER!",
    winners.map(p=>escapeHTML(p.name)).join(" & ")+" wins!",
    `
      <h1 style="color:#f5c451">${best} POINTS</h1>
      ${players.map(p=>`
        <p>${escapeHTML(p.name)}: ${totalScore(p)} points</p>
      `).join("")}
    `,
    `<button class="primary" id="playAgain">PLAY AGAIN</button>`
  );

  $("playAgain").onclick=newGame;
}

// HELP
function showHelp() {
  showModal(
    "📖",
    "HOW TO PLAY",
    "Score the most points in 13 categories.",
    `
      <div style="text-align:left">
        <p>Roll five dice up to three times per turn.</p>
        <p>Click dice to hold or release them.</p>
        <p>Ones through Sixes score matching dice.</p>
        <p>Earn 35 bonus points for 63 upper points.</p>
        <p>Three of a Kind and Four of a Kind score
        the sum of all dice.</p>
        <p>Full House = 25, Small Straight = 30,
        Large Straight = 40.</p>
        <p>Yahtzee = 50. Chance = sum of dice.</p>
        <p>Additional Yahtzees earn 100 bonus points
        after scoring 50 in the Yahtzee category.</p>
        <p>Highest score after 13 turns wins!</p>
      </div>
    `,
    `<button class="primary" id="closeHelp">GOT IT</button>`
  );

  $("closeHelp").onclick=closeModal;
}

// RESET
function resetGame() {
  if (!confirm("Reset the current game?")) return;

  players=players.map(p=>createPlayer(p.name,p.isComputer));
  current=0;
  round=1;
  gameOver=false;
  computerThinking=false;
  rigValues=[6,6,6,6,6];

  render();
}

// SMALL UTILITIES
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function notify(message) {
  $("notification").textContent=message;
  $("notification").classList.remove("hidden");

  setTimeout(()=>{
    $("notification").classList.add("hidden");
  },3000);
}

function celebrate() {
  document.body.classList.add("celebrating");

  setTimeout(()=>{
    document.body.classList.remove("celebrating");
  },2000);
}

// BUTTONS
$("rollButton").onclick=rollDice;
$("newGame").onclick=newGame;
$("reset").onclick=resetGame;
$("help").onclick=showHelp;

$("applyRig").onclick=()=>{
  notify("Steven's dice settings applied!");
};

$("sound").onclick=()=>{
  sound=!sound;
  render();
};

// START GAME
if (loadGame()) {
  render();
  startComputerTurn();

  if (gameOver) showWinner();
} else {
  players=[createPlayer("Player 1")];
  render();
  newGame();
}
