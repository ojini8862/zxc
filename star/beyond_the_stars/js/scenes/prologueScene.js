/* =========================================
   BEYOND THE STARS
   PROLOGUE SCENE SYSTEM

   Version : 1.0
   STEP    : PROLOGUE

   Features:
   - Opening Sequence
   - Childhood Memories
   - Parent Dialogue
   - Memory Collection
   - Story Progression
   - Scene Transition
========================================= */


(() => {

"use strict";


/* =========================================
   01. CONFIGURATION
========================================= */

const CONFIG = {

    sceneName: "prologue",

    nextScene: "game",

    title: "BEYOND THE STARS",

    subtitle: "A JOURNEY BEGINS",

    memoryRequired: 3,

    transitionDuration: 1000

};


/* =========================================
   02. MEMORY DATABASE
========================================= */

const MEMORIES = [

    {
        id: "telescope",

        title: "작은 망원경",

        icon: "🔭",

        description:
            "아버지와 함께 처음으로 별을 바라보았던 밤.",

        dialogue:
            "별은 아주 멀리 있지만, 언제나 우리를 비추고 있단다."

    },


    {
        id: "notebook",

        title: "별자리 노트",

        icon: "📖",

        description:
            "어머니가 직접 그려주었던 별자리 그림.",

        dialogue:
            "언젠가 네가 직접 저 별들을 여행할 수 있으면 좋겠구나."

    },


    {
        id: "family",

        title: "가족사진",

        icon: "🖼️",

        description:
            "세 사람이 함께 웃고 있는 오래된 사진.",

        dialogue:
            "어디에 있든 가족과 함께했던 기억은 사라지지 않는단다."

    }

];


/* =========================================
   03. OPENING DIALOGUE
========================================= */

const OPENING_DIALOGUE = [

    {

        speaker: "SYSTEM",

        role: "MEMORY RECOVERY",

        text:
            "기억 복구 시스템을 시작합니다.",

        portrait: "SYSTEM"

    },


    {

        speaker: "DEV",

        role: "UNKNOWN MEMORY",

        text:
            "여기는... 어디지?",

        portrait: "DEV"

    },


    {

        speaker: "어머니",

        role: "MOTHER",

        text:
            "데브, 밤하늘을 올려다보렴.",

        portrait: "MOTHER"

    },


    {

        speaker: "아버지",

        role: "FATHER",

        text:
            "저 수많은 별 중에는 아직 우리가 발견하지 못한 세상도 있단다.",

        portrait: "FATHER"

    },


    {

        speaker: "DEV",

        role: "UNKNOWN MEMORY",

        text:
            "엄마... 아빠... 기억이 조금씩 떠오르고 있어.",

        portrait: "DEV"

    }

];


/* =========================================
   04. FINAL DIALOGUE
========================================= */

const FINAL_DIALOGUE = [

    {

        speaker: "어머니",

        role: "MOTHER",

        text:
            "데브, 언젠가 네가 아주 먼 곳으로 떠나게 되더라도...",

        portrait: "MOTHER"

    },


    {

        speaker: "아버지",

        role: "FATHER",

        text:
            "너만의 별을 찾는 여행을 멈추지 말거라.",

        portrait: "FATHER"

    },


    {

        speaker: "DEV",

        role: "MEMORY RESTORED",

        text:
            "그래... 이제 기억났어. 내가 찾아야 할 곳은 지구야.",

        portrait: "DEV"

    }

];


/* =========================================
   05. SCENE STATE
========================================= */

const sceneState = {

    initialized: false,

    active: false,

    completed: false,

    mode: "inactive",

    dialogueIndex: 0,

    memoriesCollected: [],

    currentDialogue: null

};


/* =========================================
   06. DOM ELEMENTS
========================================= */

let sceneElement = null;

let contentElement = null;


/* =========================================
   07. UTILITIES
========================================= */

function emit(eventName, data = {}) {

    if (

        window.BTS &&

        window.BTS.events

    ) {

        window.BTS.events.emit(

            eventName,

            data

        );

    }

}


function notify(message, type = "info") {

    if (

        window.BTS &&

        window.BTS.ui

    ) {

        window.BTS.ui.notify(

            message,

            type

        );

    }

}


function getGameState() {

    return window.GameState || null;

}


function setDialogueActive(value) {

    if (window.BTS && window.BTS.app) {

        window.BTS.app.dialogueActive = value;

    }

}


/* =========================================
   08. STYLE SYSTEM
========================================= */

function createStyles() {

    if (

        document.getElementById(

            "prologueSceneStyles"

        )

    ) {

        return;

    }


    const style = document.createElement("style");

    style.id = "prologueSceneStyles";


    style.textContent = `

    .bts-prologue {

        position: fixed;

        inset: 0;

        z-index: 1000;

        display: none;

        overflow: hidden;

        color: #ffffff;

        background:

            radial-gradient(

                ellipse at 50% 40%,

                rgba(25, 65, 105, 0.35),

                transparent 65%

            ),

            linear-gradient(

                145deg,

                #020711,

                #07182c,

                #020611

            );

        font-family:

            'Pretendard',

            'Noto Sans KR',

            sans-serif;

    }


    .bts-prologue.active {

        display: flex;

        align-items: center;

        justify-content: center;

    }


    .bts-prologue::before {

        content: "";

        position: absolute;

        inset: 0;

        pointer-events: none;

        background-image:

            radial-gradient(

                1px 1px at 10% 20%,

                #ffffff 90%,

                transparent

            ),

            radial-gradient(

                2px 2px at 70% 30%,

                #ffffff 90%,

                transparent

            ),

            radial-gradient(

                1px 1px at 40% 80%,

                #ffffff 90%,

                transparent

            ),

            radial-gradient(

                2px 2px at 85% 75%,

                #ffffff 90%,

                transparent

            );

        background-size:

            300px 300px,

            400px 400px,

            350px 350px,

            500px 500px;

        opacity: 0.65;

        animation: prologueStars 30s linear infinite;

    }


    @keyframes prologueStars {

        from {

            transform: translateY(0);

        }

        to {

            transform: translateY(-100px);

        }

    }


    .prologue-container {

        position: relative;

        z-index: 2;

        width: min(900px, 92%);

        max-height: 90vh;

        display: flex;

        flex-direction: column;

        align-items: center;

        justify-content: center;

        text-align: center;

    }


    .prologue-header {

        margin-bottom: 45px;

    }


    .prologue-subtitle {

        color: #7edfff;

        font-size: 11px;

        letter-spacing: 7px;

        margin-bottom: 12px;

    }


    .prologue-title {

        font-size: clamp(25px, 5vw, 42px);

        font-weight: 300;

        letter-spacing: 5px;

        text-shadow:

            0 0 25px rgba(105, 211, 255, 0.5);

    }


    .prologue-divider {

        width: 100px;

        height: 1px;

        margin: 25px auto;

        background:

            linear-gradient(

                90deg,

                transparent,

                #7edfff,

                transparent

            );

    }


    .prologue-dialogue {

        width: 100%;

        min-height: 210px;

        padding: 35px;

        box-sizing: border-box;

        border: 1px solid rgba(126, 223, 255, 0.2);

        background:

            linear-gradient(

                145deg,

                rgba(10, 30, 55, 0.9),

                rgba(3, 12, 25, 0.95)

            );

        backdrop-filter: blur(15px);

        border-radius: 12px;

        box-shadow:

            0 20px 80px rgba(0, 0, 0, 0.4);

        text-align: left;

    }


    .prologue-speaker {

        color: #7edfff;

        font-size: 13px;

        letter-spacing: 3px;

        margin-bottom: 20px;

    }


    .prologue-role {

        color: rgba(255,255,255,0.35);

        font-size: 10px;

        margin-left: 10px;

    }


    .prologue-text {

        color: #f0f6ff;

        font-size: clamp(16px, 2.5vw, 21px);

        line-height: 1.9;

        min-height: 65px;

        word-break: keep-all;

    }


    .prologue-footer {

        width: 100%;

        display: flex;

        justify-content: flex-end;

        margin-top: 25px;

    }


    .prologue-button {

        min-width: 150px;

        padding: 14px 25px;

        color: #dff8ff;

        background: rgba(52, 139, 190, 0.15);

        border: 1px solid rgba(126, 223, 255, 0.5);

        border-radius: 5px;

        cursor: pointer;

        font-size: 13px;

        letter-spacing: 2px;

        transition: 0.3s;

    }


    .prologue-button:hover {

        background: rgba(52, 139, 190, 0.4);

        box-shadow:

            0 0 25px rgba(75, 194, 255, 0.2);

    }


    .prologue-progress {

        width: 100%;

        height: 2px;

        margin-top: 35px;

        background: rgba(255,255,255,0.1);

    }


    .prologue-progress-fill {

        height: 100%;

        width: 0%;

        background: #7edfff;

        transition: width 0.4s;

        box-shadow:

            0 0 12px #7edfff;

    }


    .prologue-memory-grid {

        width: 100%;

        display: grid;

        grid-template-columns:

            repeat(3, minmax(0, 1fr));

        gap: 15px;

        margin-top: 30px;

    }


    .prologue-memory-card {

        min-height: 190px;

        padding: 22px 15px;

        color: #ffffff;

        background: rgba(12, 35, 60, 0.85);

        border: 1px solid rgba(126, 223, 255, 0.2);

        border-radius: 10px;

        cursor: pointer;

        transition: 0.3s;

    }


    .prologue-memory-card:hover {

        transform: translateY(-5px);

        border-color: #7edfff;

        background: rgba(25, 65, 100, 0.9);

    }


    .prologue-memory-card.collected {

        border-color: #7edfff;

        background: rgba(35, 110, 145, 0.35);

        opacity: 0.8;

        cursor: default;

    }


    .prologue-memory-icon {

        font-size: 35px;

        margin-bottom: 15px;

    }


    .prologue-memory-title {

        font-size: 15px;

        margin-bottom: 10px;

        color: #a9eaff;

    }


    .prologue-memory-description {

        font-size: 12px;

        line-height: 1.7;

        color: rgba(255,255,255,0.65);

    }


    .prologue-memory-count {

        margin-top: 20px;

        color: #7edfff;

        font-size: 12px;

        letter-spacing: 2px;

    }


    .prologue-complete {

        animation: prologueAppear 1s ease;

    }


    @keyframes prologueAppear {

        from {

            opacity: 0;

            transform: translateY(20px);

        }

        to {

            opacity: 1;

            transform: translateY(0);

        }

    }


    @media(max-width: 600px) {

        .prologue-container {

            width: 90%;

            max-height: 95vh;

        }


        .prologue-header {

            margin-bottom: 25px;

        }


        .prologue-dialogue {

            padding: 23px;

            min-height: 180px;

        }


        .prologue-memory-grid {

            gap: 8px;

        }


        .prologue-memory-card {

            min-height: 160px;

            padding: 12px 8px;

        }


        .prologue-memory-icon {

            font-size: 25px;

        }


        .prologue-memory-title {

            font-size: 12px;

        }


        .prologue-memory-description {

            font-size: 10px;

        }

    }

    `;


    document.head.appendChild(style);

}


/* =========================================
   09. CREATE SCENE
========================================= */

function createScene() {

    sceneElement = document.querySelector(

        '[data-screen="prologue"]'

    );


    if (!sceneElement) {

        sceneElement = document.createElement("section");

        sceneElement.dataset.screen = "prologue";

        document.body.appendChild(sceneElement);

    }


    sceneElement.id = "prologueScene";

    sceneElement.classList.add("bts-prologue");


    sceneElement.innerHTML = `

        <div class="prologue-container">

            <header class="prologue-header">

                <div class="prologue-subtitle">

                    ${CONFIG.subtitle}

                </div>


                <div class="prologue-title">

                    ${CONFIG.title}

                </div>


                <div class="prologue-divider"></div>

            </header>


            <main

                class="prologue-content"

                id="prologueContent"

                aria-live="polite"

            >

            </main>

        </div>

    `;


    contentElement = sceneElement.querySelector(

        "#prologueContent"

    );

}


/* =========================================
   10. SHOW DIALOGUE
========================================= */

function showDialogue(dialogue) {

    if (!contentElement) return;


    sceneState.currentDialogue = dialogue;

    sceneState.mode = "dialogue";


    setDialogueActive(true);


    contentElement.innerHTML = `

        <div class="prologue-dialogue prologue-complete">

            <div class="prologue-speaker">

                <span class="speaker-name"></span>

                <span class="prologue-role"></span>

            </div>


            <div class="prologue-text"></div>


            <div class="prologue-footer">

                <button

                    class="prologue-button"

                    data-prologue-next

                >

                    CONTINUE →

                </button>

            </div>

        </div>


        <div class="prologue-progress">

            <div

                class="prologue-progress-fill"

            ></div>

        </div>

    `;


    contentElement.querySelector(

        ".speaker-name"

    ).textContent = dialogue.speaker;


    contentElement.querySelector(

        ".prologue-role"

    ).textContent = dialogue.role;


    contentElement.querySelector(

        ".prologue-text"

    ).textContent = dialogue.text;


    const progress = (

        sceneState.dialogueIndex /

        OPENING_DIALOGUE.length

    ) * 100;


    contentElement.querySelector(

        ".prologue-progress-fill"

    ).style.width = `${progress}%`;

}


/* =========================================
   11. OPENING SEQUENCE
========================================= */

function startOpening() {

    sceneState.mode = "dialogue";

    sceneState.dialogueIndex = 0;


    showDialogue(

        OPENING_DIALOGUE[0]

    );

}


function nextDialogue() {

    if (!sceneState.active) return;


    if (sceneState.mode !== "dialogue") return;


    sceneState.dialogueIndex++;


    if (

        sceneState.dialogueIndex <

        OPENING_DIALOGUE.length

    ) {

        showDialogue(

            OPENING_DIALOGUE[

                sceneState.dialogueIndex

            ]

        );

        return;

    }


    showMemorySelection();

}


/* =========================================
   12. MEMORY COLLECTION
========================================= */

function showMemorySelection() {

    sceneState.mode = "memory";

    setDialogueActive(false);


    contentElement.innerHTML = `

        <div class="prologue-dialogue prologue-complete">

            <div class="prologue-speaker">

                MEMORY RECOVERY

            </div>


            <div class="prologue-text">

                흩어진 기억의 조각을 찾아보자.

                <br>

                과거의 기억이 하나씩 떠오르고 있다.

            </div>


            <div class="prologue-memory-count">

                MEMORY : 0 / 3

            </div>


            <div class="prologue-memory-grid">

                ${MEMORIES.map(memory => `

                    <button

                        class="prologue-memory-card"

                        data-memory-id="${memory.id}"

                    >

                        <div class="prologue-memory-icon">

                            ${memory.icon}

                        </div>


                        <div class="prologue-memory-title">

                            ${memory.title}

                        </div>


                        <div class="prologue-memory-description">

                            ${memory.description}

                        </div>

                    </button>

                `).join("")}

            </div>

        </div>

    `;

}


/* =========================================
   13. COLLECT MEMORY
========================================= */

function collectMemory(memoryId) {

    if (sceneState.mode !== "memory") return;


    if (

        sceneState.memoriesCollected.includes(

            memoryId

        )

    ) {

        return;

    }


    const memory = MEMORIES.find(

        item => item.id === memoryId

    );


    if (!memory) return;


    sceneState.memoriesCollected.push(memoryId);


    const card = contentElement.querySelector(

        `[data-memory-id="${memoryId}"]`

    );


    if (card) {

        card.classList.add("collected");

        card.innerHTML = `

            <div class="prologue-memory-icon">

                ✦

            </div>


            <div class="prologue-memory-title">

                ${memory.title}

            </div>


            <div class="prologue-memory-description">

                MEMORY RESTORED

            </div>

        `;

    }


    const count =

        sceneState.memoriesCollected.length;


    const countElement = contentElement.querySelector(

        ".prologue-memory-count"

    );


    if (countElement) {

        countElement.textContent =

            `MEMORY : ${count} / ${CONFIG.memoryRequired}`;

    }


    notify(

        `${memory.title} 기억을 복구했습니다.`,

        "success"

    );


    emit("bts:memoryrestored", {

        memoryId,

        memory,

        progress: count

    });


    if (

        count >= CONFIG.memoryRequired

    ) {

        setTimeout(() => {

            startFinalDialogue();

        }, 700);

    }

}


/* =========================================
   14. FINAL DIALOGUE
========================================= */

function startFinalDialogue() {

    sceneState.mode = "final";


    sceneState.dialogueIndex = 0;


    setDialogueActive(true);


    showFinalDialogue();

}


function showFinalDialogue() {

    if (

        sceneState.dialogueIndex >=

        FINAL_DIALOGUE.length

    ) {

        completePrologue();

        return;

    }


    showDialogue(

        FINAL_DIALOGUE[

            sceneState.dialogueIndex

        ]

    );

}


function nextFinalDialogue() {

    if (sceneState.mode !== "dialogue") return;


    sceneState.dialogueIndex++;


    if (

        sceneState.dialogueIndex <

        FINAL_DIALOGUE.length

    ) {

        showFinalDialogue();

    } else {

        completePrologue();

    }

}


/* =========================================
   15. COMPLETE PROLOGUE
========================================= */

function completePrologue() {

    sceneState.mode = "complete";

    sceneState.completed = true;


    setDialogueActive(false);


    const gameState = getGameState();


    if (gameState) {

        gameState.setStoryFlag(

            "parentsMemoriesRestored",

            true

        );


        gameState.completeChapter(

            "prologue"

        );

    }


    emit("bts:prologuecomplete", {

        memoriesCollected:

            sceneState.memoriesCollected.length

    });


    contentElement.innerHTML = `

        <div class="prologue-dialogue prologue-complete">

            <div class="prologue-speaker">

                MEMORY RECOVERY COMPLETE

            </div>


            <div class="prologue-text">

                잊혀졌던 기억이 모두 돌아왔다.

                <br><br>

                이제 DEV의 새로운 여정이 시작된다.

            </div>


            <div class="prologue-footer">

                <button

                    class="prologue-button"

                    data-prologue-finish

                >

                    BEGIN JOURNEY →

                </button>

            </div>

        </div>

    `;


    notify(

        "프롤로그가 완료되었습니다.",

        "success",

        4000

    );

}


/* =========================================
   16. MOVE TO NEXT CHAPTER
========================================= */

function continueToNextChapter() {

    if (!sceneState.completed) return;


    const gameState = getGameState();


    if (gameState) {

        gameState.setChapter("departure");

    }


    emit("bts:departure:start");


    emit("bts:prologue:continue", {

        nextChapter: "departure"

    });


    const candidates = [

        CONFIG.nextScene,

        "spaceship",

        "ship"

    ];


    let nextScene = null;


    for (const name of candidates) {

        if (

            document.querySelector(

                `[data-screen="${name}"]`

            )

        ) {

            nextScene = name;

            break;

        }

    }


    if (

        nextScene &&

        window.BTS &&

        window.BTS.screen

    ) {

        window.BTS.screen.show(nextScene);

    } else {

        sceneElement.classList.remove("active");

        sceneElement.setAttribute(

            "aria-hidden",

            "true"

        );

    }


    sceneState.active = false;

    sceneState.mode = "inactive";


    emit("bts:chaptertransition", {

        chapter: "departure",

        scene: nextScene

    });

}


/* =========================================
   17. START PROLOGUE
========================================= */

function start() {

    if (sceneState.active) return;


    if (!sceneState.initialized) {

        init();

    }


    sceneState.active = true;

    sceneState.completed = false;

    sceneState.dialogueIndex = 0;

    sceneState.memoriesCollected = [];

    sceneState.mode = "dialogue";


    if (window.BTS && window.BTS.screen) {

        window.BTS.screen.show(

            CONFIG.sceneName

        );

    } else {

        sceneElement.classList.add("active");

    }


    const gameState = getGameState();


    if (gameState) {

        gameState.setChapter("prologue");

    }


    emit("bts:prologue:start");


    startOpening();

}


/* =========================================
   18. RESET SCENE
========================================= */

function reset() {

    sceneState.active = false;

    sceneState.completed = false;

    sceneState.dialogueIndex = 0;

    sceneState.memoriesCollected = [];

    sceneState.mode = "inactive";


    setDialogueActive(false);


    if (sceneElement) {

        sceneElement.classList.remove("active");

    }

}


/* =========================================
   19. INPUT HANDLING
========================================= */

function bindInputs() {

    if (!sceneElement) return;


    sceneElement.addEventListener(

        "click",

        event => {

            const nextButton = event.target.closest(

                "[data-prologue-next]"

            );


            const memoryButton = event.target.closest(

                "[data-memory-id]"

            );


            const finishButton = event.target.closest(

                "[data-prologue-finish]"

            );


            if (nextButton) {

                event.stopPropagation();


                if (sceneState.mode === "final") {

                    nextFinalDialogue();

                } else {

                    nextDialogue();

                }

                return;

            }


            if (memoryButton) {

                event.stopPropagation();


                collectMemory(

                    memoryButton.dataset.memoryId

                );

                return;

            }


            if (finishButton) {

                event.stopPropagation();


                continueToNextChapter();

            }

        }

    );


    document.addEventListener(

        "keydown",

        event => {

            if (!sceneState.active) return;


            if (

                event.key !== "Enter" &&

                event.key !== " "

            ) {

                return;

            }


            if (sceneState.mode !== "dialogue") {

                return;

            }


            if (

                event.target.closest(

                    "button, input, textarea"

                )

            ) {

                return;

            }


            event.preventDefault();


            if (sceneState.mode === "final") {

                nextFinalDialogue();

            } else {

                nextDialogue();

            }

        }

    );

}


/* =========================================
   20. EVENT CONNECTION
========================================= */

function bindEvents() {

    if (!window.BTS || !window.BTS.events) {

        return;

    }


    /* NEW GAME */

    window.BTS.events.on(

        "bts:newgame",

        () => {

            start();

        }

    );


    /* RESET */

    window.BTS.events.on(

        "bts:reset",

        () => {

            reset();

        }

    );


    /* PAUSE */

    window.BTS.events.on(

        "bts:pause",

        () => {

            setDialogueActive(false);

        }

    );


    /* RESUME */

    window.BTS.events.on(

        "bts:resume",

        () => {

            if (

                sceneState.active &&

                sceneState.mode === "dialogue"

            ) {

                setDialogueActive(true);

            }

        }

    );

}


/* =========================================
   21. INITIALIZATION
========================================= */

function init() {

    if (sceneState.initialized) return;


    createStyles();

    createScene();

    bindInputs();

    bindEvents();


    sceneState.initialized = true;


    console.log(

        "BEYOND THE STARS : PROLOGUE INITIALIZED"

    );


    emit("bts:prologue:ready");

}


/* =========================================
   22. PUBLIC API
========================================= */

window.PrologueScene = {


    init,

    start,

    reset,


    getStatus() {

        return {

            ...sceneState,

            memoriesCollected: [

                ...sceneState.memoriesCollected

            ]

        };

    },


    getMemories() {

        return MEMORIES.map(memory => ({

            ...memory

        }));

    },


    continue: continueToNextChapter

};


/* =========================================
   23. AUTO INITIALIZATION
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        init

    );

} else {

    init();

}


/* =========================================
   END OF PROLOGUE SCENE
========================================= */

})();