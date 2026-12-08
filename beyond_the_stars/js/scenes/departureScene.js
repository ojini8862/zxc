/* =========================================
   BEYOND THE STARS
   DEPARTURE SCENE SYSTEM

   Version : 1.0
   STEP    : 10

   Features:
   - Spaceship Construction
   - Ship Components
   - Installation System
   - Construction Progress
   - Launch Countdown
   - Cinematic Launch
   - Story Progression
========================================= */


(() => {

"use strict";


/* =========================================
   01. CONFIGURATION
========================================= */

const CONFIG = {

    sceneName: "departure",

    nextScene: "survival",

    constructionTime: 1200,

    countdownTime: 5,

    totalComponents: 3

};


/* =========================================
   02. SHIP COMPONENT DATABASE
========================================= */

const COMPONENTS = [

    {

        id: "hull",

        name: "우주선 선체",

        english: "SPACESHIP HULL",

        icon: "◈",

        description:
            "우주 공간의 압력과 외부 충격으로부터 DEV를 보호하는 기본 구조물.",

        detail:
            "강화 합금으로 제작된 장거리 우주 탐사용 선체.",

        installed: false

    },


    {

        id: "engine",

        name: "이온 추진 엔진",

        english: "ION PROPULSION ENGINE",

        icon: "✧",

        description:
            "우주선을 장거리 이동시킬 수 있는 핵심 추진 장치.",

        detail:
            "고효율 이온 추진 시스템을 사용합니다.",

        installed: false

    },


    {

        id: "navigation",

        name: "항법 시스템",

        english: "NAVIGATION SYSTEM",

        icon: "⌖",

        description:
            "우주의 천체를 분석하고 지구의 위치를 계산하는 장치.",

        detail:
            "항성 데이터베이스와 자동 항로 계산 기능을 탑재합니다.",

        installed: false

    }

];


/* =========================================
   03. DIALOGUE DATABASE
========================================= */

const INTRO_DIALOGUE = [

    {

        speaker: "DEV",

        role: "MEMORY RESTORED",

        text:
            "기억났어... 내가 찾으려는 곳은 지구야."

    },


    {

        speaker: "DEV",

        role: "MISSION LOG",

        text:
            "하지만 지금의 상태로는 우주를 여행할 수 없어."

    },


    {

        speaker: "SYSTEM",

        role: "CONSTRUCTION SYSTEM",

        text:
            "우주선 제작 시스템을 활성화합니다."

    },


    {

        speaker: "DEV",

        role: "MISSION START",

        text:
            "좋아. 직접 만들어보자."

    }

];


/* =========================================
   04. SCENE STATE
========================================= */

const sceneState = {

    initialized: false,

    active: false,

    completed: false,

    mode: "inactive",

    dialogueIndex: 0,

    installedComponents: [],

    countdown: 0,

    launching: false,

    launchCompleted: false

};


/* =========================================
   05. DOM REFERENCES
========================================= */

let sceneElement = null;

let contentElement = null;


/* =========================================
   06. UTILITIES
========================================= */

function emit(eventName, data = {}) {

    if (window.BTS?.events) {

        window.BTS.events.emit(

            eventName,

            data

        );

    }

}


function notify(message, type = "info") {

    if (window.BTS?.ui) {

        window.BTS.ui.notify(

            message,

            type

        );

    }

}


function getGameState() {

    return window.GameState || null;

}


function delay(ms) {

    return new Promise(resolve => {

        setTimeout(resolve, ms);

    });

}


function getProgress() {

    return Math.floor(

        sceneState.installedComponents.length /

        CONFIG.totalComponents * 100

    );

}


/* =========================================
   07. STYLE SYSTEM
========================================= */

function createStyles() {

    if (

        document.getElementById(

            "departureSceneStyles"

        )

    ) {

        return;

    }


    const style = document.createElement("style");

    style.id = "departureSceneStyles";


    style.textContent = `

    .bts-departure {

        position: fixed;

        inset: 0;

        z-index: 1000;

        display: none;

        overflow: hidden;

        color: #ffffff;

        background:

            radial-gradient(

                ellipse at 50% 45%,

                rgba(20, 80, 125, 0.25),

                transparent 60%

            ),

            linear-gradient(

                145deg,

                #020813,

                #07182c,

                #020611

            );

        font-family:

            'Pretendard',

            'Noto Sans KR',

            sans-serif;

    }


    .bts-departure.active {

        display: flex;

        align-items: center;

        justify-content: center;

    }


    .departure-stars {

        position: absolute;

        inset: 0;

        pointer-events: none;

        background-image:

            radial-gradient(

                1px 1px at 15% 25%,

                #fff,

                transparent

            ),

            radial-gradient(

                2px 2px at 75% 15%,

                #fff,

                transparent

            ),

            radial-gradient(

                1px 1px at 55% 70%,

                #fff,

                transparent

            ),

            radial-gradient(

                2px 2px at 90% 80%,

                #fff,

                transparent

            );

        background-size:

            300px 300px,

            400px 400px,

            350px 350px,

            500px 500px;

        animation: departureStars 35s linear infinite;

    }


    @keyframes departureStars {

        from {

            transform: translateY(0);

        }

        to {

            transform: translateY(-150px);

        }

    }


    .departure-container {

        position: relative;

        z-index: 2;

        width: min(1100px, 94%);

        max-height: 94vh;

        overflow-y: auto;

        padding: 25px;

        box-sizing: border-box;

    }


    .departure-header {

        text-align: center;

        margin-bottom: 35px;

    }


    .departure-eyebrow {

        color: #71d9ff;

        font-size: 10px;

        letter-spacing: 6px;

        margin-bottom: 12px;

    }


    .departure-title {

        font-size: clamp(25px, 4vw, 38px);

        font-weight: 300;

        letter-spacing: 4px;

    }


    .departure-subtitle {

        color: rgba(255,255,255,0.45);

        font-size: 12px;

        letter-spacing: 3px;

        margin-top: 12px;

    }


    .departure-divider {

        width: 100px;

        height: 1px;

        margin: 22px auto;

        background: #70dfff;

        box-shadow: 0 0 12px #70dfff;

    }


    .departure-panel {

        padding: 30px;

        border: 1px solid rgba(113,217,255,0.2);

        border-radius: 12px;

        background:

            linear-gradient(

                145deg,

                rgba(10,35,60,0.9),

                rgba(3,12,25,0.95)

            );

        backdrop-filter: blur(15px);

        box-shadow:

            0 20px 70px rgba(0,0,0,0.4);

    }


    .departure-dialogue {

        min-height: 190px;

        display: flex;

        flex-direction: column;

        justify-content: center;

    }


    .departure-speaker {

        color: #78dfff;

        font-size: 12px;

        letter-spacing: 3px;

        margin-bottom: 20px;

    }


    .departure-text {

        font-size: clamp(16px,2vw,21px);

        line-height: 1.9;

        color: #edf7ff;

        word-break: keep-all;

    }


    .departure-button {

        padding: 14px 28px;

        color: #dff8ff;

        background: rgba(50,140,190,0.18);

        border: 1px solid rgba(113,217,255,0.5);

        border-radius: 5px;

        cursor: pointer;

        font-size: 12px;

        letter-spacing: 2px;

        transition: 0.3s;

    }


    .departure-button:hover {

        background: rgba(50,140,190,0.4);

        box-shadow: 0 0 20px rgba(113,217,255,0.2);

    }


    .departure-button:disabled {

        opacity: 0.3;

        cursor: not-allowed;

    }


    .departure-button-row {

        display: flex;

        justify-content: flex-end;

        margin-top: 25px;

    }


    /* SHIP BLUEPRINT */


    .departure-blueprint {

        position: relative;

        min-height: 220px;

        margin: 25px 0;

        display: flex;

        align-items: center;

        justify-content: center;

        overflow: hidden;

        border: 1px solid rgba(113,217,255,0.15);

        border-radius: 10px;

        background:

            linear-gradient(

                rgba(20,70,100,0.08) 1px,

                transparent 1px

            ),

            linear-gradient(

                90deg,

                rgba(20,70,100,0.08) 1px,

                transparent 1px

            );

        background-size: 25px 25px;

    }


    .departure-ship {

        font-size: 100px;

        color: rgba(113,217,255,0.75);

        text-shadow:

            0 0 25px rgba(80,190,255,0.6);

        transition: 0.8s;

    }


    .departure-ship.complete {

        color: #a9edff;

        text-shadow:

            0 0 35px #70dfff,

            0 0 80px rgba(80,190,255,0.5);

        animation: shipGlow 2s infinite alternate;

    }


    @keyframes shipGlow {

        from {

            transform: scale(1);

        }

        to {

            transform: scale(1.06);

        }

    }


    /* PROGRESS */


    .departure-progress-header {

        display: flex;

        justify-content: space-between;

        font-size: 12px;

        letter-spacing: 2px;

        color: #91dfff;

        margin-bottom: 12px;

    }


    .departure-progress {

        width: 100%;

        height: 5px;

        background: rgba(255,255,255,0.1);

        border-radius: 10px;

        overflow: hidden;

    }


    .departure-progress-fill {

        width: 0%;

        height: 100%;

        background: linear-gradient(

            90deg,

            #3989d1,

            #7ceaff

        );

        box-shadow: 0 0 15px #70dfff;

        transition: width 0.6s ease;

    }


    /* COMPONENTS */


    .departure-components {

        display: grid;

        grid-template-columns:

            repeat(3,minmax(0,1fr));

        gap: 15px;

        margin-top: 30px;

    }


    .departure-component {

        padding: 22px 15px;

        min-height: 210px;

        border: 1px solid rgba(113,217,255,0.18);

        border-radius: 9px;

        background: rgba(10,30,55,0.8);

        transition: 0.3s;

    }


    .departure-component.installed {

        border-color: #71dfff;

        background: rgba(25,85,115,0.35);

    }


    .departure-component-icon {

        font-size: 32px;

        color: #8ce6ff;

        margin-bottom: 15px;

    }


    .departure-component-name {

        font-size: 15px;

        margin-bottom: 7px;

    }


    .departure-component-english {

        font-size: 9px;

        color: rgba(255,255,255,0.4);

        letter-spacing: 1px;

        margin-bottom: 12px;

    }


    .departure-component-description {

        font-size: 11px;

        color: rgba(255,255,255,0.6);

        line-height: 1.7;

        min-height: 55px;

    }


    .departure-component-status {

        color: #71dfff;

        font-size: 10px;

        margin-top: 15px;

        letter-spacing: 2px;

    }


    .departure-install {

        width: 100%;

        margin-top: 15px;

        padding: 11px;

        background: rgba(70,150,200,0.15);

        color: #bceeff;

        border: 1px solid rgba(113,217,255,0.3);

        border-radius: 4px;

        cursor: pointer;

        font-size: 11px;

        transition: 0.3s;

    }


    .departure-install:hover {

        background: rgba(70,150,200,0.4);

    }


    .departure-install:disabled {

        opacity: 0.4;

        cursor: default;

    }


    /* LAUNCH */


    .departure-launch {

        margin-top: 30px;

        text-align: center;

    }


    .departure-launch-button {

        min-width: 230px;

        padding: 18px 30px;

        font-size: 13px;

        letter-spacing: 4px;

        border: 1px solid #71dfff;

        color: #bceeff;

        background: rgba(40,120,170,0.2);

        cursor: pointer;

        transition: 0.4s;

    }


    .departure-launch-button:not(:disabled):hover {

        background: rgba(50,160,210,0.5);

        box-shadow: 0 0 35px rgba(113,217,255,0.35);

    }


    .departure-launch-button:disabled {

        opacity: 0.25;

        cursor: not-allowed;

    }


    .departure-countdown {

        font-size: clamp(65px,12vw,110px);

        font-weight: 200;

        color: #a8efff;

        text-shadow: 0 0 35px #70dfff;

        text-align: center;

        margin: 30px 0;

    }


    .departure-launching {

        animation: departureLaunch 2s ease-in forwards;

    }


    @keyframes departureLaunch {

        to {

            transform: translateY(-120vh) scale(0.2);

            opacity: 0;

        }

    }


    .departure-hidden {

        display: none !important;

    }


    @media(max-width:650px) {

        .departure-container {

            width: 96%;

            padding: 12px;

        }


        .departure-components {

            grid-template-columns: 1fr;

            gap: 10px;

        }


        .departure-component {

            min-height: auto;

            padding: 17px;

        }


        .departure-component-description {

            min-height: auto;

        }


        .departure-blueprint {

            min-height: 150px;

        }


        .departure-ship {

            font-size: 75px;

        }


        .departure-panel {

            padding: 18px;

        }

    }

    `;


    document.head.appendChild(style);

}


/* =========================================
   08. CREATE SCENE
========================================= */

function createScene() {

    sceneElement = document.querySelector(

        '[data-screen="departure"]'

    );


    if (!sceneElement) {

        sceneElement = document.createElement("section");

        sceneElement.dataset.screen = "departure";

        document.body.appendChild(sceneElement);

    }


    sceneElement.id = "departureScene";

    sceneElement.classList.add("bts-departure");


    sceneElement.innerHTML = `

        <div class="departure-stars"></div>


        <div class="departure-container">

            <header class="departure-header">

                <div class="departure-eyebrow">

                    CHAPTER 02

                </div>


                <div class="departure-title">

                    별을 향한 출발

                </div>


                <div class="departure-subtitle">

                    THE JOURNEY BEGINS

                </div>


                <div class="departure-divider"></div>

            </header>


            <main

                id="departureContent"

                class="departure-content"

            ></main>

        </div>

    `;


    contentElement = sceneElement.querySelector(

        "#departureContent"

    );

}


/* =========================================
   09. SHOW INTRO DIALOGUE
========================================= */

function showIntroDialogue() {

    sceneState.mode = "dialogue";


    const dialogue = INTRO_DIALOGUE[

        sceneState.dialogueIndex

    ];


    contentElement.innerHTML = `

        <div class="departure-panel">

            <div class="departure-dialogue">

                <div class="departure-speaker">

                    ${dialogue.speaker}

                    <span style="opacity:.4">

                        // ${dialogue.role}

                    </span>

                </div>


                <div class="departure-text">

                    ${dialogue.text}

                </div>

            </div>


            <div class="departure-button-row">

                <button

                    class="departure-button"

                    data-departure-next

                >

                    CONTINUE →

                </button>

            </div>

        </div>

    `;

}


/* =========================================
   10. NEXT DIALOGUE
========================================= */

function nextDialogue() {

    if (sceneState.mode !== "dialogue") return;


    sceneState.dialogueIndex++;


    if (

        sceneState.dialogueIndex <

        INTRO_DIALOGUE.length

    ) {

        showIntroDialogue();

    } else {

        showConstruction();

    }

}


/* =========================================
   11. CONSTRUCTION SCREEN
========================================= */

function showConstruction() {

    sceneState.mode = "construction";


    contentElement.innerHTML = `

        <div class="departure-panel">

            <div class="departure-progress-header">

                <span>CONSTRUCTION PROGRESS</span>

                <span id="departurePercentage">

                    0%

                </span>

            </div>


            <div class="departure-progress">

                <div

                    class="departure-progress-fill"

                    id="departureProgressFill"

                ></div>

            </div>


            <div class="departure-blueprint">

                <div

                    class="departure-ship"

                    id="departureShip"

                >

                    ◈

                </div>

            </div>


            <div class="departure-progress-header">

                <span>SHIP COMPONENTS</span>

                <span>

                    ${CONFIG.totalComponents} MODULES

                </span>

            </div>


            <div

                class="departure-components"

                id="departureComponents"

            >

                ${COMPONENTS.map(component => `

                    <article

                        class="departure-component"

                        data-component="${component.id}"

                    >

                        <div class="departure-component-icon">

                            ${component.icon}

                        </div>


                        <div class="departure-component-name">

                            ${component.name}

                        </div>


                        <div class="departure-component-english">

                            ${component.english}

                        </div>


                        <div class="departure-component-description">

                            ${component.description}

                        </div>


                        <div

                            class="departure-component-status"

                            data-status="${component.id}"

                        >

                            NOT INSTALLED

                        </div>


                        <button

                            class="departure-install"

                            data-install="${component.id}"

                        >

                            INSTALL MODULE

                        </button>

                    </article>

                `).join("")}

            </div>


            <div class="departure-launch">

                <button

                    class="departure-launch-button"

                    id="departureLaunchButton"

                    data-departure-launch

                    disabled

                >

                    SYSTEM NOT READY

                </button>

            </div>

        </div>

    `;


    updateConstructionUI();

}


/* =========================================
   12. INSTALL COMPONENT
========================================= */

async function installComponent(componentId) {

    if (sceneState.mode !== "construction") return;

    if (sceneState.launching) return;


    if (

        sceneState.installedComponents.includes(

            componentId

        )

    ) {

        return;

    }


    const component = COMPONENTS.find(

        item => item.id === componentId

    );


    if (!component) return;


    const button = contentElement.querySelector(

        `[data-install="${componentId}"]`

    );


    if (button) {

        button.disabled = true;

        button.textContent = "INSTALLING...";

    }


    notify(

        `${component.name} 설치를 시작합니다.`,

        "info"

    );


    emit("bts:componentinstall:start", {

        componentId,

        component

    });


    await delay(CONFIG.constructionTime);


    sceneState.installedComponents.push(

        componentId

    );


    component.installed = true;


    emit("bts:componentinstall:complete", {

        componentId,

        component,

        progress: getProgress()

    });


    updateConstructionUI();


    notify(

        `${component.name} 설치가 완료되었습니다.`,

        "success"

    );


    checkConstructionComplete();

}


/* =========================================
   13. UPDATE CONSTRUCTION UI
========================================= */

function updateConstructionUI() {

    const progress = getProgress();


    const percentage = contentElement.querySelector(

        "#departurePercentage"

    );


    const progressFill = contentElement.querySelector(

        "#departureProgressFill"

    );


    if (percentage) {

        percentage.textContent = `${progress}%`;

    }


    if (progressFill) {

        progressFill.style.width = `${progress}%`;

    }


    COMPONENTS.forEach(component => {

        const installed =

            sceneState.installedComponents.includes(

                component.id

            );


        const card = contentElement.querySelector(

            `[data-component="${component.id}"]`

        );


        if (!card) return;


        if (installed) {

            card.classList.add("installed");


            const status = card.querySelector(

                `[data-status="${component.id}"]`

            );


            if (status) {

                status.textContent = "✓ INSTALLED";

            }


            const button = card.querySelector(

                `[data-install="${component.id}"]`

            );


            if (button) {

                button.textContent = "INSTALLED";

                button.disabled = true;

            }

        }

    });


    const ship = contentElement.querySelector(

        "#departureShip"

    );


    if (ship && progress >= 100) {

        ship.classList.add("complete");

        ship.textContent = "✧";

    }


    const launchButton = contentElement.querySelector(

        "#departureLaunchButton"

    );


    if (launchButton) {

        launchButton.disabled = progress < 100;


        launchButton.textContent =

            progress >= 100

                ? "INITIATE LAUNCH →"

                : "SYSTEM NOT READY";

    }

}


/* =========================================
   14. CONSTRUCTION COMPLETE
========================================= */

function checkConstructionComplete() {

    if (

        sceneState.installedComponents.length <

        CONFIG.totalComponents

    ) {

        return;

    }


    sceneState.mode = "ready";


    emit("bts:shipconstruction:complete", {

        components: [

            ...sceneState.installedComponents

        ]

    });


    const gameState = getGameState();


    if (gameState) {

        gameState.setStoryFlag(

            "shipCompleted",

            true

        );

    }


    notify(

        "우주선 제작이 완료되었습니다!",

        "success",

        4000

    );

}


/* =========================================
   15. LAUNCH COUNTDOWN
========================================= */

async function beginLaunch() {

    if (sceneState.launching) return;


    if (

        sceneState.installedComponents.length !==

        CONFIG.totalComponents

    ) {

        return;

    }


    sceneState.launching = true;

    sceneState.mode = "countdown";


    emit("bts:launch:prepare");


    const gameState = getGameState();


    if (gameState) {

        gameState.setChapter("departure");

    }


    contentElement.innerHTML = `

        <div class="departure-panel">

            <div class="departure-speaker">

                LAUNCH SEQUENCE

            </div>


            <div class="departure-text">

                모든 시스템 정상 작동.

                <br>

                지구를 향한 항해를 시작합니다.

            </div>


            <div

                class="departure-countdown"

                id="departureCountdown"

            >

                5

            </div>


            <div style="text-align:center;color:#75dfff;">

                DESTINATION : EARTH

            </div>

        </div>

    `;


    for (

        let count = CONFIG.countdownTime;

        count >= 1;

        count--

    ) {

        sceneState.countdown = count;


        const countdown = contentElement.querySelector(

            "#departureCountdown"

        );


        if (countdown) {

            countdown.textContent = count;

        }


        emit("bts:launch:countdown", {

            count

        });


        if (window.BTS?.effect) {

            window.BTS.effect.vibrate(35);

        }


        await delay(1000);

    }


    await launchSpaceship();

}


/* =========================================
   16. SPACESHIP LAUNCH
========================================= */

async function launchSpaceship() {

    sceneState.mode = "launching";


    emit("bts:launch:start");


    if (window.BTS?.effect) {

        window.BTS.effect.shake(7, 600);

        window.BTS.effect.flash(

            "rgba(120,220,255,0.5)"

        );

    }


    contentElement.innerHTML = `

        <div class="departure-panel">

            <div class="departure-speaker">

                ENGINE ACTIVATED

            </div>


            <div class="departure-text">

                추진 엔진 가동.

                <br>

                우주선이 출발합니다.

            </div>


            <div

                class="departure-blueprint"

                style="min-height:300px"

            >

                <div

                    class="departure-ship departure-launching"

                    id="departureLaunchShip"

                >

                    ✧

                </div>

            </div>


            <div style="text-align:center;">

                <div class="departure-eyebrow">

                    DESTINATION

                </div>


                <div style="font-size:25px;">

                    EARTH

                </div>

            </div>

        </div>

    `;


    await delay(2500);


    sceneState.launchCompleted = true;

    sceneState.completed = true;

    sceneState.mode = "complete";


    const gameState = getGameState();


    if (gameState) {

        gameState.setStoryFlag(

            "shipCompleted",

            true

        );


        gameState.completeChapter(

            "departure"

        );


        gameState.setChapter(

            "survival"

        );


        gameState.setShipStatus(

            "hull",

            100

        );


        gameState.setShipStatus(

            "fuel",

            100

        );

    }


    emit("bts:departure:complete");


    emit("bts:survival:start");


    showLaunchComplete();

}


/* =========================================
   17. LAUNCH COMPLETE
========================================= */

function showLaunchComplete() {

    contentElement.innerHTML = `

        <div class="departure-panel">

            <div class="departure-speaker">

                MISSION STARTED

            </div>


            <div class="departure-text">

                지구를 향한 여정이 시작되었다.

                <br><br>

                이제 DEV에게 남은 것은

                <br>

                끝없는 우주에서 살아남는 것뿐이다.

            </div>


            <div class="departure-button-row">

                <button

                    class="departure-button"

                    data-departure-enter

                >

                    ENTER SPACESHIP →

                </button>

            </div>

        </div>

    `;

}


/* =========================================
   18. NEXT CHAPTER
========================================= */

function enterNextChapter() {

    if (!sceneState.completed) return;


    emit("bts:chaptertransition", {

        chapter: "survival"

    });


    const candidates = [

        "survival",

        "shipInterior",

        "spaceship",

        "game"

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


    if (nextScene && window.BTS?.screen) {

        window.BTS.screen.show(nextScene);

    }


    sceneState.active = false;

    sceneState.mode = "inactive";


    emit("bts:survival:enter");

}


/* =========================================
   19. START SCENE
========================================= */

function start() {

    if (sceneState.active) return;


    if (!sceneState.initialized) {

        init();

    }


    sceneState.active = true;

    sceneState.completed = false;

    sceneState.launching = false;

    sceneState.launchCompleted = false;

    sceneState.countdown = 0;

    sceneState.dialogueIndex = 0;

    sceneState.installedComponents = [];


    COMPONENTS.forEach(component => {

        component.installed = false;

    });


    if (window.BTS?.screen) {

        window.BTS.screen.show(

            CONFIG.sceneName

        );

    } else {

        sceneElement.classList.add("active");

    }


    const gameState = getGameState();


    if (gameState) {

        gameState.setChapter("departure");

    }


    emit("bts:departure:started");


    showIntroDialogue();

}


/* =========================================
   20. RESET
========================================= */

function reset() {

    sceneState.active = false;

    sceneState.completed = false;

    sceneState.launching = false;

    sceneState.launchCompleted = false;

    sceneState.dialogueIndex = 0;

    sceneState.countdown = 0;

    sceneState.installedComponents = [];


    COMPONENTS.forEach(component => {

        component.installed = false;

    });


    sceneState.mode = "inactive";


    if (sceneElement) {

        sceneElement.classList.remove("active");

    }

}


/* =========================================
   21. INPUT HANDLING
========================================= */

function bindInputs() {

    if (!sceneElement) return;


    sceneElement.addEventListener(

        "click",

        event => {

            const nextButton = event.target.closest(

                "[data-departure-next]"

            );


            const installButton = event.target.closest(

                "[data-install]"

            );


            const launchButton = event.target.closest(

                "[data-departure-launch]"

            );


            const enterButton = event.target.closest(

                "[data-departure-enter]"

            );


            if (nextButton) {

                nextDialogue();

                return;

            }


            if (installButton) {

                installComponent(

                    installButton.dataset.install

                );

                return;

            }


            if (launchButton) {

                beginLaunch();

                return;

            }


            if (enterButton) {

                enterNextChapter();

            }

        }

    );

}


/* =========================================
   22. EVENT CONNECTION
========================================= */

function bindEvents() {

    if (!window.BTS?.events) return;


    window.BTS.events.on(

        "bts:departure:start",

        () => {

            /*
                PrologueScene의 화면 전환 처리가
                끝난 뒤 출발 장면을 표시합니다.
            */

            setTimeout(() => {

                start();

            }, 0);

        }

    );


    window.BTS.events.on(

        "bts:reset",

        () => {

            reset();

        }

    );


}


/* =========================================
   23. INITIALIZATION
========================================= */

function init() {

    if (sceneState.initialized) return;


    createStyles();

    createScene();

    bindInputs();

    bindEvents();


    sceneState.initialized = true;


    console.log(

        "BEYOND THE STARS : DEPARTURE INITIALIZED"

    );


    emit("bts:departure:ready");

}


/* =========================================
   24. PUBLIC API
========================================= */

window.DepartureScene = {


    init,

    start,

    reset,


    getStatus() {

        return {

            ...sceneState,

            installedComponents: [

                ...sceneState.installedComponents

            ]

        };

    },


    getProgress,

    installComponent,

    beginLaunch,

    enterNextChapter

};


/* =========================================
   25. AUTO INITIALIZATION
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
   END OF DEPARTURE SCENE
========================================= */

})();