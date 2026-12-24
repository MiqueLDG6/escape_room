const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const screen = $("#screen");

let mission = 0;
let stage = 0;
let sound = true;
let audioCtx = null;
let progress = 0;
let memorySeq = [];
let memoryInput = [];
let memoryBusy = false;
let found = 0;
let attempt = 0;

// ======================================
// CONFIGURACIÓ GENERAL
// ======================================

const names = [
  "El missatge secret de Rumi",
  "L’entrenament de Mira",
  "El concert de Zoey",
  "La invasió dels dimonis",
  "El misteri del Honmoon",
  "La batalla final",
];

const cast = {
  Rumi: { emoji: "💜", name: "RUMI" },
  Mira: { emoji: "💙", name: "MIRA" },
  Zoey: { emoji: "💗", name: "ZOEY" },
  Tió: { emoji: "🪵", name: "CAGA TIÓ" },
};

const characterImages = {
  Rumi: "assets/characters/rumi.png",
  Mira: "assets/characters/mira.png",
  Zoey: "assets/characters/zoey.png",
  Tió: "assets/characters/tio.png",
};

function characterImage(who) {
  return characterImages[who] || "";
}

// ======================================
// SO
// ======================================

function tone(freq = 440, dur = 0.12) {
  if (!sound) return;

  try {
    audioCtx =
      audioCtx || new (window.AudioContext || window.webkitAudioContext)();

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();

    o.frequency.value = freq;
    o.type = "sine";

    g.gain.value = 0.045;

    o.connect(g);
    g.connect(audioCtx.destination);

    o.start();

    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);

    o.stop(audioCtx.currentTime + dur);
  } catch (e) {
    console.error("Error en el so:", e);
  }
}

function toggleSound() {
  sound = !sound;

  $("#soundBtn").textContent = sound ? "♪ So activat" : "♪ So desactivat";

  if (sound) tone(660);
}

// ======================================
// ESTRUCTURA GENERAL
// ======================================

function header() {
  $("#chapter").textContent = mission ? `MISSIÓ ${mission} / 6` : "PRÒLEG";
}

function shell(content) {
  header();
  screen.innerHTML = content;
}

function dialogue(who, msg, button = "Continua", fn = "intro()") {
  return `
        <div class="dialogue">

            <div class="avatar">
                <img
                    src="${characterImage(who)}"
                    alt="${cast[who].name}"
                    onerror="this.style.display='none'"
                >
            </div>

            <div>
                <div class="speaker">
                    ${cast[who].name}
                </div>

                <div class="bubble">
                    ${msg}
                </div>
            </div>

        </div>

        <div class="actions">
            <button class="btn" onclick="${fn}">
                ${button} →
            </button>
        </div>
    `;
}

// ======================================
// INTRODUCCIÓ
// ======================================

function intro() {
  mission = 0;

  shell(`
        <div class="eyebrow">
            Una aventura nadalenca
        </div>

        <h1>
            Les Guerreres<br>
            <span style="color:var(--pink)">K-Pop</span>
        </h1>

        <p class="lead">
            El Honmoon, el segell màgic que protegeix el món,
            ha perdut els seus sis fragments.
            Els dimonis els han robat… i han amagat sis regals de Nadal!
        </p>

        <div class="dialogue">

            <div class="avatar">
                <img
                    src="${characterImage("Tió")}"
                    alt="Caga Tió"
                >
            </div>

            <div>
                <div class="speaker">CAGA TIÓ</div>

                <div class="bubble">
                    Ai, ai, ai! Han fet una bona malifeta!
                    I jo que només volia una mica de tranquil·litat…
                    i una pastanaga!
                </div>
            </div>

        </div>

        <p class="lead">
            Rumi, Mira i Zoey necessiten una nova guerrera.
            Acceptes el repte?
        </p>

        <div class="actions">

            <button class="btn" onclick="story(0)">
                Comença l’aventura ✨
            </button>

            <button class="btn secondary" onclick="resume()">
                Recupera la partida
            </button>

        </div>
    `);
}

const storyLines = [
  [
    "Rumi",
    "Hem detectat energia demoníaca a la biblioteca secreta. Ens han deixat un missatge xifrat. Necessitem algú amb una ment brillant!",
  ],
  [
    "Tió",
    "Jo també sé desxifrar missatges. Per exemple: «nyam-nyam» vol dir que tinc gana.",
  ],
  [
    "Rumi",
    "Cada repte ens ajudarà a recuperar un fragment del Honmoon. I tu ens ajudaràs a salvar el Nadal!",
  ],
];

let storyIndex = 0;

function story(i) {
  storyIndex = i;

  if (i >= storyLines.length) {
    startMission(1);
    return;
  }

  const [who, msg] = storyLines[i];

  shell(`
        <div class="eyebrow">
            Pròleg · La crida
        </div>

        <h2>Una missió important</h2>

        ${dialogue(who, msg, "Següent", `story(${i + 1})`)}
    `);
}

// ======================================
// DESAMENT DEL PROGRÉS
// ======================================

function save() {
  try {
    localStorage.setItem(
      "honmoon-progress",
      JSON.stringify({
        mission,
        progress,
      }),
    );
  } catch (e) {
    console.error("No s'ha pogut desar la partida:", e);
  }
}

function resume() {
  try {
    const x = JSON.parse(localStorage.getItem("honmoon-progress"));

    if (x && x.mission) {
      mission = x.mission;
      progress = x.progress || 0;

     if (progress >= 6) {
    finalVictory();
} else if (progress >= mission) {
        startMission(progress + 1);
      } else {
        transition(mission, true);
      }
    } else {
      story(0);
    }
  } catch (e) {
    story(0);
  }
}

function startMission(n) {
  mission = n;
  stage = 0;
  attempt = 0;

  save();

  if (n === 1) m1Intro();
  else if (n === 2) m2Intro();
  else if (n === 3) m3Intro();
  else if (n === 4) m4Intro();
  else if (n === 5) m5Intro();
  else if (n === 6) m6Intro();
  else finalScreen();
}

// ======================================
// MISSIÓ 1: RUMI
// ======================================

function m1Intro() {
  shell(`
        <div class="eyebrow">
            Missió 1 · Biblioteca màgica
        </div>

        <h2>El missatge secret de Rumi</h2>

        ${dialogue(
          "Rumi",
          "Els dimonis han deixat un codi. Primer aprendrem els símbols secrets i després desxifrarem dos missatges.",
          "Comença",
          "m1Teach(0)",
        )}
    `);
}

const alphabet = [
  ["★", "A"],
  ["◆", "E"],
  ["●", "I"],
  ["▲", "O"],
  ["☾", "U"],
  ["✦", "R"],
  ["♣", "M"],
  ["■", "T"],
  ["♥", "S"],
];

function book() {
  return `
        <details class="symbolbook">

            <summary>
                📖 Obre el llibre secret de símbols
            </summary>

            <div class="symbols">
                ${alphabet
                  .map(
                    (x) => `
                    <span>
                        ${x[0]} = <b>${x[1]}</b>
                    </span>
                `,
                  )
                  .join("")}
            </div>

        </details>
    `;
}

function m1Teach(i) {
  if (i >= 3) {
    quizOrder = [];
    m1Quiz(0);
    return;
  }

  const a = alphabet[i];

  shell(`
        <div class="eyebrow">
            Fase 1 · Aprèn els símbols
        </div>

        <h2>Un alfabet secret</h2>

        <p class="lead">
            Recorda aquesta correspondència:
        </p>

        <div class="center"
             style="font-size:76px;color:var(--gold)">
            ${a[0]}
            <span style="font-size:34px">=</span>
            ${a[1]}
        </div>

        <p class="center muted">
            Símbol ${i + 1} de 3
        </p>

        <div class="actions">
            <button class="btn"
                onclick="m1Teach(${i + 1})">
                Ja el sé →
            </button>
        </div>
    `);
}

let quizOrder = [];

function m1Quiz(i) {
  if (!quizOrder.length) {
    quizOrder = [0, 1, 4].sort(() => Math.random() - 0.5);
  }

  if (i >= 3) {
    m1Word();
    return;
  }

  const a = alphabet[quizOrder[i]];

  shell(`
        <div class="eyebrow">
            Comprovació · ${i + 1} de 3
        </div>

        <h2>Quina lletra és?</h2>

        <div class="center"
             style="font-size:84px;color:var(--gold)">
            ${a[0]}
        </div>

        <input
            class="answer"
            id="ans"
            maxlength="1"
            autocomplete="off"
            placeholder="Lletra"
        >

        <div class="feedback" id="fb"></div>

        ${book()}

        <div class="actions">
            <button class="btn"
                onclick="checkM1('${a[1]}',${i})">
                Comprova
            </button>
        </div>
    `);
}

function checkM1(v, i) {
  const x = ($("#ans").value || "").trim().toUpperCase();

  if (x === v) {
    tone(700);
    m1Quiz(i + 1);
  } else {
    attempt++;

    $("#fb").textContent =
      attempt === 1
        ? "Revisa bé els símbols!"
        : attempt === 2
          ? "Recorda que pots consultar el llibre secret!"
          : "Pista: " +
            alphabet.find((a) => a[1] === v)[0] +
            " correspon a " +
            v +
            ".";

    tone(180);
  }
}

function m1Word() {
  attempt = 0;

  wordChallenge("✦ ● ■ ♣ ◆", "RITME", "Desxifra el primer missatge", "m1Pass");
}

function wordChallenge(code, answer, title, success) {
  shell(`
        <div class="eyebrow">
            Biblioteca màgica
        </div>

        <h2>${title}</h2>

        <p class="lead">
            Escriu la paraula que s'amaga darrere d'aquests símbols.
        </p>

        <div class="center"
             style="
                font-size:clamp(34px,8vw,60px);
                letter-spacing:10px;
                color:var(--gold);
                margin:22px 0
             ">
            ${code}
        </div>

        <input
            class="answer"
            id="ans"
            maxlength="12"
            placeholder="Paraula secreta"
        >

        <div class="feedback" id="fb"></div>

        ${book()}

        <div class="actions">
            <button class="btn"
                onclick="checkWord('${answer}','${success}')">
                Desxifra
            </button>
        </div>
    `);
}

function checkWord(a, fn) {
  if (($("#ans").value || "").trim().toUpperCase() === a) {
    tone(760);
    window[fn]();
  } else {
    $("#fb").textContent =
      "No és aquesta! Consulta el llibre i torna-ho a provar.";

    tone(170);
  }
}

function m1Pass() {
  shell(`
        <div class="eyebrow">
            Missatge desxifrat
        </div>

        <h2>Ho has aconseguit!</h2>

        ${dialogue(
          "Rumi",
          "RITME! Aquesta paraula ens indica que la contrasenya a descobrir està relacionada amb la música. Ja gairebé ho tenim!",
          "Continua",
          "wordChallenge('✦ ☾ ♣ ●','RUMI','La contrasenya secreta','m1Win')",
        )}
    `);
}

function m1Win() {
  winMission(
    1,
    "Has desxifrat els missatges i el segell t’ha revelat el primer fragment.",
    "Per trobar el primer regal, segueix la pista: «M'amago on entres i surts».",
  );
}

// ======================================
// MISSIÓ 2: MIRA
// ======================================

function m2Intro() {
  shell(`
        <div class="eyebrow">
            Missió 2 · Sala d’entrenament
        </div>

        <h2>L’entrenament de Mira</h2>

        ${dialogue(
          "Mira",
          "Ara toca entrenar la memòria! Observa les llums i repeteix la seqüència en el mateix ordre. Cada vegada n’afegiré una de nova.",
          "Estic preparada!",
          "m2Begin()",
        )}
    `);
}

const colors = ["#ff4e83", "#4b9fff", "#ffc94f", "#9a69ff"];

let memLen = 1;

function m2Begin() {
  memorySeq = [];
  memLen = 1;
  nextMemory();
}

function nextMemory() {
  memorySeq.push(Math.floor(Math.random() * 4));

  memoryInput = [];
  memoryBusy = true;

  shell(`
        <div class="eyebrow">
            Fase ${memLen} · Memòria
        </div>

        <h2>Observa les llums</h2>

        <p class="lead center">
            Mira atentament la seqüència…
        </p>

        <div class="memory-lights">
            ${colors
              .map(
                (c) => `
                <button class="light"
                    style="background:${c}"
                    disabled>
                </button>
            `,
              )
              .join("")}
        </div>

        <p class="center muted" id="memmsg">
            Mira t’està ensenyant la seqüència…
        </p>
    `);

  let idx = 0;

  function flash() {
    if (idx >= memorySeq.length) {
      memoryBusy = false;

      $(".memory-lights").innerHTML = colors
        .map(
          (c, i) => `
                    <button class="light"
                        style="background:${c}"
                        onclick="memoryTap(${i})">
                    </button>
                `,
        )
        .join("");

      $("#memmsg").textContent = "Ara repeteix-la tocant els colors!";

      return;
    }

    const b = $$(".light")[memorySeq[idx]];

    b.classList.add("active");

    tone([330, 440, 550, 660][memorySeq[idx]], 0.18);

    setTimeout(() => {
      b.classList.remove("active");
      idx++;

      setTimeout(flash, 220);
    }, 500);
  }

  setTimeout(flash, 500);
}

function memoryTap(i) {
  if (memoryBusy) return;

  memoryInput.push(i);

  tone([330, 440, 550, 660][i], 0.1);

  if (
    memoryInput[memoryInput.length - 1] !== memorySeq[memoryInput.length - 1]
  ) {
    memoryBusy = true;

    $("#memmsg").textContent = "Molt a prop! Tornem-ho a provar.";

    tone(160, 0.25);

    setTimeout(() => {
      memoryInput = [];
      memoryBusy = false;

      $("#memmsg").textContent = "Torna a repetir la seqüència!";
    }, 700);

    return;
  }

  if (memoryInput.length === memorySeq.length) {
    memoryBusy = true;

    if (memLen >= 6) {
      winMission(
        2,
        "Has superat l’entrenament de memòria de Mira i has recuperat el segon fragment.",
        "Per trobar el segon regal, segueix la pista: «Quin ramen mes bo fariem en aixó.».",
      );
    } else {
      memLen++;

      $("#memmsg").textContent = "Perfecte! La seqüència creix…";

      setTimeout(nextMemory, 900);
    }
  }
}

// ======================================
// MISSIÓ 3: ZOEY
// ======================================

function m3Intro() {
  shell(`
        <div class="eyebrow">
            Missió 3 · Escenari del concert
        </div>

        <h2>El concert de Zoey</h2>

        ${dialogue(
          "Zoey",
          "La música és una de les nostres armes! Supera tres petits reptes musicals: reconeix les cançons, relaciona-les amb les veus i segueix el ritme.",
          "Som-hi!",
          "m3Q1()",
        )}
    `);
}

function quiz(title, q, opts, correct, next) {
  shell(`
        <div class="eyebrow">
            Concert de Zoey
        </div>

        <h2>${title}</h2>

        <p class="lead">${q}</p>

        <div class="cards">
            ${opts
              .map(
                (o, i) => `
                <button class="choice"
                    onclick="pick(${i},${correct},'${next}')">
                    ${o}
                </button>
            `,
              )
              .join("")}
        </div>

        <div class="feedback" id="fb"></div>
    `);
}

function pick(i, c, next) {
  if (i === c) {
    tone(760);
    window[next]();
  } else {
    $("#fb").textContent = "Encara no! Pensa-ho i torna-ho a provar.";

    tone(170);
  }
}

function m3Q1() {
  quiz(
    "Repte 1 · Reconeix el tema",
    "Quina d’aquestes cançons forma part de la banda sonora de KPop Demon Hunters?",
    ["Golden", "Let It Go", "Dance the Night"],
    0,
    "m3Q2",
  );
}

function m3Q2() {
  quiz(
    "Repte 2 · Qui la canta?",
    "Quin grup interpreta «Soda Pop» dins la història?",
    ["HUNTR/X", "Saja Boys", "Les Estrelles del Nord"],
    1,
    "m3Q3",
  );
}

function m3Q3() {
  quiz(
    "Repte 3 · El ritme",
    "Quina d’aquestes cançons és interpretada per HUNTR/X?",
    ["How It’s Done", "Soda Pop", "Your Idol"],
    0,
    "m3Win",
  );
}

function m3Win() {
  winMission(
    3,
    "Zoey ha convertit el concert en una explosió d’energia i ha recuperat el tercer fragment.",
    "Per trobar el tercer regal, segueix la pista: «Molta roba!».",
  );
}

// ======================================
// MISSIÓ 4: INVASIÓ DELS DIMONIS
// ======================================

function m4Intro() {
  shell(`
        <div class="eyebrow">
            Missió 4 · Territori dels dimonis
        </div>

        <h2>La invasió dels dimonis</h2>

        ${dialogue(
          "Rumi",
          "Els dimonis s’han amagat entre objectes màgics. Troba els cinc intrusos abans que s’escapin!",
          "A buscar!",
          "m4Play()",
        )}
    `);
}

const clutter = [
  "📚",
  "🕯️",
  "🪄",
  "🎤",
  "🎧",
  "💎",
  "🧸",
  "🥕",
  "👹",
  "🪷",
  "👹",
  "🌙",
  "🕷️",
  "🪞",
  "👹",
  "🎀",
  "🦇",
  "👹",
  "🔮",
  "🕸️",
  "👹",
  "🎹",
  "🪄",
  "🦇",
];

let targets = [];

function m4Play() {
  found = 0;

  targets = [8, 10, 14, 17, 20];

  shell(`
        <div class="eyebrow">
            Observació · Troba els intrusos
        </div>

        <h2>Hi ha cinc dimonis amagats!</h2>

        <p class="lead">
            Toca els cinc dimonis que s’han colat a la sala.
            Compte: no confonguis els objectes màgics amb els intrusos.
        </p>

        <div class="scene">
            <div class="scene-objects">

                ${clutter
                  .map(
                    (o, i) => `
                    <button class="object"
                        id="obj${i}"
                        onclick="findObj(${i})">
                        ${o}
                    </button>
                `,
                  )
                  .join("")}

            </div>
        </div>

        <p class="center" id="foundCount">
            Intrusos trobats: 0 / 5
        </p>

        <div class="feedback" id="fb"></div>

        <p class="center muted">
            Pista del Tió: la pastanaga gegant no és un dimoni…
            és el meu berenar!
        </p>
    `);
}

function findObj(i) {
  const b = $("#obj" + i);

  if (b.classList.contains("found")) return;

  if (targets.includes(i)) {
    b.classList.add("found");
    b.disabled = true;

    found++;

    tone(700);

    $("#foundCount").textContent = `Intrusos trobats: ${found} / 5`;

    if (found === 5) {
      setTimeout(() => {
        winMission(
          4,
          "Has descobert tots els dimonis amagats i recuperat el quart fragment.",
          "Per trobar el quart regal, segueix la pista: « Espera, este es Grogu?».",
        );
      }, 500);
    }
  } else {
    $("#fb").textContent = "Aquest objecte és innocent! Continua buscant.";

    tone(170);
  }
}
// ======================================
// MISSIÓ 5: MISTERI DEL HONMOON
// ======================================

function m5Intro() {
  shell(`
        <div class="eyebrow">
            Missió 5 · Cambra antiga
        </div>

        <h2>El misteri del Honmoon</h2>

        ${dialogue(
          "Mira",
          "Hem trobat una cambra secreta. Hi ha un cofre protegit per un codi. Resol les pistes de l’habitació per descobrir-lo.",
          "Explorem!",
          "m5Room()",
        )}
    `);
}

function m5Room() {
  shell(`
        <div class="eyebrow">
            Exploració · Cambra del Honmoon
        </div>

        <h2>Tres pistes, un codi</h2>

        <p class="lead">
            A l’habitació hi ha un llibre, un quadre i una nota.
            Llegeix-los i dedueix el codi de tres xifres.
        </p>

        <div class="cards">

            <button class="choice" onclick="clue('book')">
                📖 Llibre antic
            </button>

            <button class="choice" onclick="clue('painting')">
                🖼️ Quadre de símbols
            </button>

            <button class="choice" onclick="clue('note')">
                📜 Nota demoníaca
            </button>

            <button class="choice" onclick="m5Chest()">
                🔒 Cofre tancat
            </button>

        </div>

        <div id="cluebox" class="hint hidden"></div>
    `);
}

function clue(k) {
  const t = {
    book: "Al llibre hi diu: «Compta les llunes del dibuix: una, dues, tres…». La resposta és 3.",

    painting:
      "El quadre mostra quatre estrelles daurades. La segona xifra és el nombre d’estrelles: 4.",

    note: "La nota diu: «El nombre de fragments que falten és el teu últim número». En aquesta cambra en falten 2 per completar la prova: 2.",
  };

  $("#cluebox").classList.remove("hidden");
  $("#cluebox").textContent = t[k];

  tone(520);
}

function m5Chest() {
  shell(`
        <div class="eyebrow">
            El cofre secret
        </div>

        <h2>Introdueix el codi</h2>

        <p class="lead">
            Has trobat tres xifres. En quin ordre apareixen
            les pistes: llibre, quadre i nota?
        </p>

        <input
            class="answer"
            id="ans"
            maxlength="3"
            inputmode="numeric"
            placeholder="•••"
        >

        <div class="feedback" id="fb"></div>

        <div class="actions">

            <button class="btn"
                onclick="
                    if ($('#ans').value.trim() === '342') {
                        winMission(
                            5,
                            'El cofre s’ha obert! A dins hi havia el cinquè fragment del Honmoon.',
                            'Per trobar el cinquè regal, segueix la pista: «Busca el lloc on la música sona i els llums ballen».'
                        );
                    } else {
                        $('#fb').textContent =
                            'El codi no és correcte. Repassa les tres pistes!';
                        tone(170);
                    }
                ">
                Obre el cofre
            </button>

            <button class="btn secondary"
                onclick="m5Room()">
                Torna a l’habitació
            </button>

        </div>
    `);
}

function findObj(i) {
  const b = $("#obj" + i);

  if (b.classList.contains("found")) return;

  if (targets.includes(i)) {
    b.classList.add("found");
    b.disabled = true;

    found++;

    tone(700);

    $("#foundCount").textContent = `Intrusos trobats: ${found} / 5`;

    if (found === 5) {
      setTimeout(() => {
        winMission(
          4,
          "Has descobert tots els dimonis amagats i recuperat el quart fragment.",
          "Per trobar el cinquè regal, segueix la pista: «La caixa que parla es molt ruidosa».",
        );
      }, 500);
    }
  } else {
    $("#fb").textContent = "Aquest objecte és innocent! Continua buscant.";

    tone(170);
  }
}

// ======================================
// MISSIÓ 6: BATALLA FINAL
// ======================================

function m6Intro() {
  shell(`
        <div class="eyebrow">
            Missió 6 · Batalla final
        </div>

        <h2>La batalla final</h2>

        ${dialogue(
          "Rumi",
          "Només queda un fragment! Els dimonis protegeixen el segell. Primer haurem de descobrir l'ordre dels símbols i després reconstruir el Honmoon!",
          "Lluitem!",
          "m6Q1()",
        )}
    `);
}

// ======================================
// FASE 1: DESXIFRAR EL SEGELL
// ======================================

const m6Symbols = ["★", "◆", "☾", "✦", "●", "▲"];

const m6CorrectOrder = ["★", "◆", "☾", "✦", "●", "▲"];

function m6Q1() {
  shell(`
        <div class="eyebrow">
            Batalla final · El secret del segell
        </div>

        <h2>Descobreix l'ordre del Honmoon</h2>

        <p class="lead">
            <strong>Rumi:</strong> El Honmoon encara conserva
            una part de la seva màgia. Però els símbols s'han desordenat.
        </p>

        <p>
            Observa les pistes i descobreix quin símbol va
            a cada posició del segell.
        </p>

        <div class="m6-clues">

            <div class="m6-clue">
                ⭐ La primera posició és una estrella.
            </div>

            <div class="m6-clue">
                💎 El diamant va just després de l'estrella.
            </div>

            <div class="m6-clue">
                🌙 La lluna va just després del diamant.
            </div>

            <div class="m6-clue">
                ✨ L'espurna va després de la lluna.
            </div>

            <div class="m6-clue">
                🔵 El cercle va just abans del triangle.
            </div>

            <div class="m6-clue">
                🔺 El triangle ocupa l'última posició.
            </div>

        </div>

        <h3>Col·loca els símbols en l'ordre correcte</h3>

        <div class="m6-order">

            ${m6Symbols
              .map(
                (s, i) => `
                <div class="m6-order-item">

                    <label>
                        Posició ${i + 1}
                    </label>

                    <select id="m6pos${i}">

                        <option value="">
                            Tria un símbol
                        </option>

                        ${m6Symbols
                          .map(
                            (symbol) => `
                            <option value="${symbol}">
                                ${symbol}
                            </option>
                        `,
                          )
                          .join("")}

                    </select>

                </div>
            `,
              )
              .join("")}

        </div>

        <div id="m6Feedback" class="feedback"></div>

        <button
            class="btn"
            id="m6CheckBtn"
            onclick="m6CheckOrder()">

            Comprovar el segell
        </button>
    `);
}

function m6CheckOrder() {
  const selected = m6Symbols.map(
    (s, i) => document.getElementById("m6pos" + i).value,
  );

  const feedback = $("#m6Feedback");

  if (selected.some((s) => !s)) {
    feedback.textContent = "Encara falten posicions per completar!";

    feedback.className = "feedback error";

    tone(170);
    return;
  }

  if (new Set(selected).size !== 6) {
    feedback.textContent = "Cada símbol només es pot utilitzar una vegada.";

    feedback.className = "feedback error";

    tone(170);
    return;
  }

  const correct = selected.every((s, i) => s === m6CorrectOrder[i]);

  if (correct) {
    feedback.textContent = "Correcte! El segell ha recuperat la seva llum!";

    feedback.className = "feedback success";

    tone(700);

    $("#m6CheckBtn").disabled = true;

    document.querySelectorAll(".m6-order select").forEach((select) => {
      select.disabled = true;
    });

    setTimeout(() => {
      m6Q2();
    }, 1200);
  } else {
    feedback.textContent =
      "Encara no és correcte! Revisa les pistes i torna-ho a provar.";

    feedback.className = "feedback error";

    tone(170);
  }
}

// ======================================
// FASE 2: RECONSTRUIR EL HONMOON
// ======================================

function m6Q2() {
  const fragments = [
    { symbol: "★", index: 0 },
    { symbol: "◆", index: 1 },
    { symbol: "☾", index: 2 },
    { symbol: "✦", index: 3 },
    { symbol: "●", index: 4 },
    { symbol: "▲", index: 5 },
  ];

  const shuffled = [...fragments].sort(() => Math.random() - 0.5);

  shell(`
        <div class="eyebrow">
            Batalla final · Reconstrucció
        </div>

        <h2>Reconstrueix el Honmoon!</h2>

        <p class="lead">
            <strong>Mira:</strong> Ja coneixem l'ordre dels símbols!
            Ara arrossega cada fragment fins al seu espai.
        </p>

        <p>
            Cada fragment té una posició correcta.
            Si no l'encertes, tornarà al seu lloc.
        </p>

        <div class="m6-puzzle">

            <div class="m6-slots">

                ${fragments
                  .map(
                    (f, i) => `
                    <div class="m6-slot"
                         data-slot="${i}">

                        <span class="slot-number">
                            ${i + 1}
                        </span>

                        <span class="slot-symbol">
                            ?
                        </span>

                    </div>
                `,
                  )
                  .join("")}

            </div>

            <div class="m6-fragments" id="m6Fragments">

                ${shuffled
                  .map(
                    (f) => `
                    <button
                        type="button"
                        class="m6-fragment"
                        data-index="${f.index}"
                        aria-label="Fragment ${f.symbol}">

                        ${f.symbol}

                    </button>
                `,
                  )
                  .join("")}

            </div>

        </div>

        <p id="m6DragFeedback" class="feedback">
            Fragments col·locats: 0 / 6
        </p>

    `);

  m6SetupDrag();
}

// ======================================
// ARROSSEGAR ELS FRAGMENTS
// Compatible amb iPad i ratolí
// ======================================

function m6SetupDrag() {
  const pieces = document.querySelectorAll(".m6-fragment");

  let dragging = null;
  let ghost = null;

  let offsetX = 0;
  let offsetY = 0;

  let placed = 0;

  function movePiece(e) {
    if (!dragging || !ghost) return;

    ghost.style.left = e.clientX - offsetX + "px";

    ghost.style.top = e.clientY - offsetY + "px";
  }

  function releasePiece(e) {
    if (!dragging) return;

    const target = document.elementFromPoint(e.clientX, e.clientY);

    const slot = target ? target.closest(".m6-slot") : null;

    const correctSlot =
      slot &&
      !slot.classList.contains("filled") &&
      Number(slot.dataset.slot) === Number(dragging.dataset.index);

    if (correctSlot) {
      const symbol = dragging.textContent.trim();

      slot.querySelector(".slot-symbol").textContent = symbol;

      slot.classList.add("filled");

      dragging.classList.add("placed");
      dragging.disabled = true;
      dragging.style.opacity = "0.2";

      placed++;

      tone(700);

      $("#m6DragFeedback").textContent = `Fragments col·locats: ${placed} / 6`;

      if (placed === 6) {
        $("#m6DragFeedback").textContent =
          "El Honmoon ha recuperat tota la seva màgia!";

        tone(880, 0.3);

        // Evitem una segona victòria accidental.
        pieces.forEach((piece) => {
          piece.disabled = true;
        });

        setTimeout(() => {
          winMission(
            6,
            "Has reconstruït el Honmoon! Els sis fragments tornen a brillar i la seva màgia protegeix el món!",
            "L'últim regal t'espera! Segueix la pista: «Puc veure les estrelles des de la meva posició».",
          );
        }, 1200);
      }
    } else {
      tone(170);

      $("#m6DragFeedback").textContent = slot
        ? "Aquest fragment no correspon a aquest espai. Torna-ho a provar!"
        : `Fragments col·locats: ${placed} / 6`;
    }

    if (ghost) {
      ghost.remove();
    }

    if (dragging) {
      dragging.style.opacity = dragging.classList.contains("placed")
        ? "0.2"
        : "1";
    }

    dragging = null;
    ghost = null;
  }

  function cleanup() {
    document.removeEventListener("pointermove", movePiece);
    document.removeEventListener("pointerup", releasePiece);
    document.removeEventListener("pointercancel", releasePiece);
  }

  pieces.forEach((piece) => {
    piece.addEventListener("pointerdown", function (e) {
      if (piece.classList.contains("placed")) return;

      e.preventDefault();

      dragging = piece;

      const rect = piece.getBoundingClientRect();

      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;

      ghost = piece.cloneNode(true);

      ghost.classList.add("dragging-ghost");

      ghost.style.position = "fixed";
      ghost.style.width = rect.width + "px";
      ghost.style.height = rect.height + "px";

      ghost.style.left = rect.left + "px";
      ghost.style.top = rect.top + "px";

      ghost.style.zIndex = "9999";
      ghost.style.pointerEvents = "none";

      document.body.appendChild(ghost);

      piece.style.opacity = "0.2";

      // Evitem acumular listeners en cada arrossegament.
      document.removeEventListener("pointermove", movePiece);
      document.removeEventListener("pointerup", releasePiece);
      document.removeEventListener("pointercancel", releasePiece);

      document.addEventListener("pointermove", movePiece);
      document.addEventListener("pointerup", releasePiece);
      document.addEventListener("pointercancel", releasePiece);
    });
  });
}
// ======================================
// FINAL DE CADA MISSIÓ
// ======================================

function winMission(n, msg, clueText) {
  progress = n;

  save();

  tone(880, 0.3);

  let speaker = "Rumi";
  let dialogueText = "Un fragment més! Ho estàs fent genial!";

  if (n === 2) {
    speaker = "Mira";
    dialogueText = "Molt bé! La teva concentració ens ha ajudat molt!";
  }

  if (n === 3) {
    speaker = "Zoey";
    dialogueText = "Això sí que ha estat un espectacle! Increïble!";
  }

  if (n === 4) {
    speaker = "Tió";
    dialogueText = "Els dimonis han fugit! I jo encara tinc gana!";
  }

  if (n === 5) {
    speaker = "Rumi";
    dialogueText = "Ja gairebé ho tenim! Només queda una última prova!";
  }

  if (n === 6) {
    speaker = "Rumi";
    dialogueText = "Ets una guerrera de debò! Has reconstruït el Honmoon i has salvat el Nadal!";
  }

  shell(`
        <div class="center">

            <div class="eyebrow">
                ${n === 6 ? "Victòria final" : "Fragment recuperat"}
            </div>

            <span class="victory">
                ${n === 6 ? "🌟🎄🌟" : "💎✨"}
            </span>

            <h2>
                ${n === 6 ? "Has salvat el Nadal!" : `Missió ${n} superada!`}
            </h2>

            <p class="lead">
                ${msg}
            </p>

            <div class="dialogue">

                <div class="avatar">
                    <img
                        src="${characterImage(speaker)}"
                        alt="${cast[speaker].name}"
                        onerror="this.style.display='none'"
                    >
                </div>

                <div>

                    <div class="speaker">
                        ${cast[speaker].name}
                    </div>

                    <div class="bubble">
                        ${dialogueText}
                    </div>

                </div>

            </div>

            <div class="hint">

                <b>Pista del regal ${n}</b><br>

                ${clueText || `[PISTA DEL REGAL ${n}]`}

            </div>

            <div class="actions" style="justify-content:center">
    <button class="btn"
        onclick="${
          n === 6
            ? "finalVictory()"
            : `startMission(${n + 1})`
        }">
        ${n === 6 ? "Veure la victòria final" : "Continua l’aventura"} →
    </button>
</div>

        </div>
    `);
}

// ======================================
// PANTALLA FINAL DE VICTÒRIA
// ======================================

function finalVictory() {
    tone(1040, 0.5);

    shell(`
        <div class="center">

            <div class="eyebrow">
                Missió completada · Final de l’aventura
            </div>

            <span class="victory">🏆✨🎉</span>

            <h2>Ho hem aconseguit!</h2>

            <p class="lead">
                Has superat les sis missions, has reconstruït
                el Honmoon i has salvat el món!
            </p>

            <div class="dialogue">
                <div class="avatar">
                    <img
                        src="${characterImage("Rumi")}"
                        alt="${cast.Rumi.name}"
                        onerror="this.style.display='none'"
                    >
                </div>

                <div>
                    <div class="speaker">${cast.Rumi.name}</div>
                    <div class="bubble">
                        Ets una autèntica llegenda!
                        Gràcies a tu, la màgia del Honmoon
                        tornarà a protegir-nos. Ara sí:
                        toca celebrar-ho!
                    </div>
                </div>
            </div>

            <p class="lead">
                🎄 Bon Nadal i enhorabona, guerrera! 💜
            </p>

            <div class="actions" style="justify-content:center">
                <button class="btn"
                    onclick="localStorage.removeItem('honmoon-progress'); intro();">
                    Tornar a començar ↻
                </button>
            </div>

        </div>
    `);
}

// ======================================
// TRANSICIONS
// ======================================

function transition(n, resumed = false) {
  mission = n;

  if (n === 1) m1Intro();
  else if (n === 2) m2Intro();
  else if (n === 3) m3Intro();
  else if (n === 4) m4Intro();
  else if (n === 5) m5Intro();
  else if (n === 6) m6Intro();
  else finalScreen();
}

// ======================================
// PANTALLA FINAL
// ======================================

function finalScreen() {
  mission = 6;
  progress = 6;

  save();

  shell(`
        <div class="center">

            <div class="eyebrow">
                Final feliç
            </div>

            <span class="victory">
                🌟🎄🌟
            </span>

            <h1>
                El Nadal està salvat!
            </h1>

            <p class="lead">
                Els sis fragments han reconstruït el Honmoon.
                La seva llum torna a protegir el món i les Guerreres
                K-Pop et nomenen membre honorífica de l'equip!
            </p>

            <div class="dialogue">

                <div class="avatar">
                    <img
                        src="${characterImage("Rumi")}"
                        alt="Rumi"
                        onerror="this.style.display='none'"
                    >
                </div>

                <div>
                    <div class="speaker">
                        RUMI
                    </div>

                    <div class="bubble">
                        Ho has aconseguit! Ets una guerrera honorífica del Honmoon!
                    </div>
                </div>

            </div>

            <div class="hint">

                <b>La teva última pista!</b><br>

                L'últim regal t'espera! Segueix la pista:
                «Busca el lloc on la música sona i els llums ballen».

            </div>

            <div class="actions"
                 style="justify-content:center">

                <button class="btn"
                    onclick="
                        localStorage.removeItem('honmoon-progress');
                        intro();
                    ">

                    Tornar a començar

                </button>

            </div>

        </div>
    `);
}

// ======================================
// INICI DE L'APLICACIÓ
// ======================================

intro();