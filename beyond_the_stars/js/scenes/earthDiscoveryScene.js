/* =========================================
   BEYOND THE STARS
   EARTH DISCOVERY SCENE

   Version : 1.0
   STEP    : STORY SCENE

   Features:
   - Earth Discovery Cinematic
   - Telescope Completion Connection
   - Earth Approach Sequence
   - Atmospheric Entry
   - Spaceship Crash Landing
   - Story Progression
   - Dialogue System
   - Screen Effects
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    sceneName: "earth-discovery",

    nextChapter: "revelation",

    dialogueSpeed: 35,

    shakeIntensity: 12,

    crashShakeDuration: 700

};


let initialized = false;

let active = false;

let currentDialogue = 0;

let typingTimer = null;

let isTyping = false;

let currentText = "";


/* =========================================
   02. EARTH DISCOVERY STORY
========================================= */


const DIALOGUES = [

    {

        title: "MISSION COMPLETE",

        subtitle: "관측 시스템",

        text:
        "모든 천체 관측 데이터가 수집되었습니다. " +
        "우주 도감 완성률 100%.",

        speaker: "SHIP AI"

    },


    {

        title: "UNKNOWN SIGNAL",

        subtitle: "미확인 천체 감지",

        text:
        "잠깐... 미확인 행성 신호가 감지되었습니다. " +
        "기존 데이터베이스와 일치하지 않는 신호입니다.",

        speaker: "SHIP AI"

    },


    {

        title: "BLUE PLANET",

        subtitle: "푸른 행성",

        text:
        "망원경 너머로 푸른빛을 띠는 행성이 보입니다. " +
        "행성 표면에는 구름과 광활한 바다가 존재합니다.",

        speaker: "DEV"

    },


    {

        title: "COORDINATES VERIFIED",

        subtitle: "좌표 분석 완료",

        text:
        "행성의 위치를 분석합니다. " +
        "대기 구성, 표면 온도, 중력 수치... " +
        "모든 데이터가 지구의 기록과 일치합니다.",

        speaker: "SHIP AI"

    },


    {

        title: "EARTH CONFIRMED",

        subtitle: "지구 발견",

        text:
        "지구입니다. DEV, 우리가 그토록 찾아 헤매던 " +
        "푸른 행성을 마침내 발견했습니다.",

        speaker: "SHIP AI"

    },


    {

        title: "FINAL APPROACH",

        subtitle: "지구 접근",

        text:
        "DEV는 한동안 창밖을 바라보았습니다. " +
        "그곳에는 오래전 기억 속에서만 존재했던 " +
        "아름다운 푸른 행성이 있었습니다.",

        speaker: "NARRATOR"

    },


    {

        title: "ATMOSPHERIC ENTRY",

        subtitle: "대기권 진입",

        text:
        "경고. 우주선 외부 온도가 급격히 상승합니다. " +
        "선체 보호 시스템이 한계에 도달했습니다.",

        speaker: "SHIP AI"

    },


    {

        title: "CRITICAL DAMAGE",

        subtitle: "시스템 손상",

        text:
        "경고. 추진 장치 고장. " +
        "자세 제어 시스템 응답 없음. " +
        "비상 착륙 절차를 실행합니다.",

        speaker: "SHIP AI"

    },


    {

        title: "EMERGENCY LANDING",

        subtitle: "비상 착륙",

        text:
        "강한 충격과 함께 우주선이 지표면에 부딪혔습니다. " +
        "모든 시스템이 일시적으로 정지했습니다.",

        speaker: "NARRATOR"

    },


    {

        title: "SILENCE",

        subtitle: "정적",

        text:
        "얼마나 시간이 흘렀을까요. " +
        "희미한 빛이 우주선 내부로 들어오기 시작했습니다. " +
        "그리고 DEV는 천천히 눈을 떴습니다.",

        speaker: "NARRATOR"

    }

];


/* =========================================
   03. DOM CREATION
========================================= */


function createScene() {

    if (

        document.querySelector(

            `[data-screen="${CONFIG.sceneName}"]`

        )

    ) {

        return;

    }


    const root =

        document.querySelector("#gameRoot") ||

        document.body;


    const scene = document.createElement("section");


    scene.className = "screen earth-discovery-screen";

    scene.dataset.screen = CONFIG.sceneName;

    scene.setAttribute("aria-hidden", "true");


    scene.innerHTML = `

        <div class="earth-scene-background">

            <div class="earth-stars"></div>

            <div class="earth-nebula"></div>

            <div class="earth-planet-container">

                <div class="earth-glow"></div>

                <div class="earth-planet"></div>

                <div class="earth-atmosphere"></div>

            </div>

        </div>


        <div class="earth-scene-overlay">


            <header class="earth-scene-header">

                <div class="earth-logo">

                    BEYOND THE STARS

                </div>

                <div class="earth-mission-status">

                    DEEP SPACE MISSION

                </div>

            </header>


            <div class="earth-scene-content">


                <div class="earth-chapter-label">

                    FINAL DESTINATION

                </div>


                <h1 id="earthSceneTitle">

                    UNKNOWN

                </h1>


                <p id="earthSceneSubtitle">

                    SCANNING...

                </p>


                <div class="earth-dialogue-panel">


                    <div class="earth-speaker"

                         id="earthSceneSpeaker">

                        SHIP AI

                    </div>


                    <p id="earthSceneText">

                    </p>


                    <div class="earth-dialogue-footer">

                        <span id="earthDialogueCounter">

                            01 / 10

                        </span>


                        <button

                            type="button"

                            id="earthNextButton"

                            data-no-advance

                        >

                            계속하기

                            <span> → </span>

                        </button>

                    </div>


                </div>


            </div>


            <div class="earth-scene-bottom">

                <span>EARTH APPROACH PROTOCOL</span>

                <span id="earthSceneStatus">

                    SYSTEM ONLINE

                </span>

            </div>


        </div>


        <div class="earth-crash-overlay"

             id="earthCrashOverlay">

        </div>


        <div class="earth-arrival-screen"

             id="earthArrivalScreen"

             hidden>


            <div class="earth-arrival-content">


                <span class="earth-arrival-label">

                    END OF JOURNEY

                </span>


                <h1>

                    EARTH

                </h1>


                <p>

                    마침내, 집으로 돌아왔습니다.

                </p>


                <div class="earth-arrival-divider"></div>


                <span class="earth-arrival-caption">

                    CHAPTER COMPLETE

                </span>


                <button

                    type="button"

                    id="earthArrivalButton"

                    data-no-advance

                >

                    눈을 떠보세요 →

                </button>


            </div>


        </div>


    `;


    root.appendChild(scene);


}


/* =========================================
   04. ELEMENT REFERENCES
========================================= */


const Elements = {


    get scene() {

        return document.querySelector(

            `[data-screen="${CONFIG.sceneName}"]`

        );

    },


    get title() {

        return document.querySelector(

            "#earthSceneTitle"

        );

    },


    get subtitle() {

        return document.querySelector(

            "#earthSceneSubtitle"

        );

    },


    get speaker() {

        return document.querySelector(

            "#earthSceneSpeaker"

        );

    },


    get text() {

        return document.querySelector(

            "#earthSceneText"

        );

    },


    get counter() {

        return document.querySelector(

            "#earthDialogueCounter"

        );

    },


    get nextButton() {

        return document.querySelector(

            "#earthNextButton"

        );

    },


    get status() {

        return document.querySelector(

            "#earthSceneStatus"

        );

    },


    get crashOverlay() {

        return document.querySelector(

            "#earthCrashOverlay"

        );

    },


    get arrivalScreen() {

        return document.querySelector(

            "#earthArrivalScreen"

        );

    }

};


/* =========================================
   05. SCENE INITIALIZATION
========================================= */


function init() {

    if (initialized) return;


    createScene();


    bindEvents();


    initialized = true;


    console.log(

        "EARTH DISCOVERY SCENE INITIALIZED"

    );

}


/* =========================================
   06. SCENE START
========================================= */


function start() {

    init();


    if (active) return;


    if (!window.GameState) {

        console.error(

            "GameState is not available."

        );

        return;

    }


    /* VERIFY EARTH UNLOCK */

    if (

        !window.GameState.getStoryFlag(

            "earthDiscovered"

        )

    ) {

        const discovered =

            window.GameState.discoverEarth();


        if (!discovered) {

            return;

        }

    }


    active = true;


    currentDialogue = 0;


    window.BTS.app.dialogueActive = true;


    window.BTS.screen.show(

        CONFIG.sceneName

    );


    renderDialogue();


    console.log(

        "EARTH DISCOVERY SEQUENCE STARTED"

    );

}


/* =========================================
   07. DIALOGUE RENDER
========================================= */


function renderDialogue() {

    if (!active) return;


    const dialogue =

        DIALOGUES[currentDialogue];


    if (!dialogue) {

        finishDialogue();

        return;

    }


    Elements.title.textContent =

        dialogue.title;


    Elements.subtitle.textContent =

        dialogue.subtitle;


    Elements.speaker.textContent =

        dialogue.speaker;


    Elements.counter.textContent =

        `${String(currentDialogue + 1).padStart(2, "0")} / ${DIALOGUES.length}`;


    Elements.text.textContent = "";


    currentText = dialogue.text;


    updateSceneVisuals();


    startTyping();


}


/* =========================================
   08. TYPEWRITER EFFECT
========================================= */


function startTyping() {

    clearInterval(typingTimer);


    isTyping = true;


    let index = 0;


    const speed =

        window.BTS.app.settings.textSpeed ||

        CONFIG.dialogueSpeed;


    typingTimer = setInterval(

        () => {


            if (!active) {

                clearInterval(typingTimer);

                return;

            }


            Elements.text.textContent +=

                currentText[index];


            index++;


            if (index >= currentText.length) {

                finishTyping();

            }


        },

        speed

    );

}


function finishTyping() {

    clearInterval(typingTimer);


    typingTimer = null;


    isTyping = false;


    Elements.text.textContent = currentText;


}


/* =========================================
   09. DIALOGUE ADVANCE
========================================= */


function advance() {

    if (!active) return;


    if (isTyping) {

        finishTyping();

        return;

    }


    currentDialogue++;


    if (

        currentDialogue >= DIALOGUES.length

    ) {

        finishDialogue();

        return;

    }


    renderDialogue();


}


/* =========================================
   10. SCENE VISUAL EFFECTS
========================================= */


function updateSceneVisuals() {

    const scene = Elements.scene;


    if (!scene) return;


    scene.dataset.phase =

        currentDialogue;


    if (currentDialogue === 0) {

        Elements.status.textContent =

            "MISSION COMPLETE";

    }


    if (currentDialogue === 1) {

        Elements.status.textContent =

            "UNKNOWN SIGNAL DETECTED";

    }


    if (currentDialogue === 2) {

        Elements.status.textContent =

            "PLANET IDENTIFIED";

    }


    if (currentDialogue === 3) {

        Elements.status.textContent =

            "ANALYZING COORDINATES";

    }


    if (currentDialogue === 4) {

        Elements.status.textContent =

            "EARTH CONFIRMED";


        if (window.BTS.effect) {

            window.BTS.effect.flash(

                "rgba(100, 190, 255, 0.25)"

            );

        }

    }


    if (currentDialogue === 5) {

        Elements.status.textContent =

            "APPROACHING EARTH";

    }


    if (currentDialogue === 6) {

        Elements.status.textContent =

            "ATMOSPHERIC ENTRY";


        if (window.BTS.effect) {

            window.BTS.effect.vibrate(40);

        }

    }


    if (currentDialogue === 7) {

        Elements.status.textContent =

            "CRITICAL DAMAGE";


        if (window.BTS.effect) {

            window.BTS.effect.shake(

                6,

                350

            );

        }

    }


    if (currentDialogue === 8) {

        Elements.status.textContent =

            "EMERGENCY LANDING";


        crashLanding();

    }


    if (currentDialogue === 9) {

        Elements.status.textContent =

            "SYSTEMS OFFLINE";

    }

}


/* =========================================
   11. CRASH LANDING
========================================= */


function crashLanding() {

    const scene = Elements.scene;


    if (!scene) return;


    scene.classList.add(

        "earth-crash-sequence"

    );


    if (window.BTS.effect) {

        window.BTS.effect.shake(

            CONFIG.shakeIntensity,

            CONFIG.crashShakeDuration

        );


        window.BTS.effect.vibrate(

            [100, 50, 200, 50, 300]

        );


        window.BTS.effect.flash(

            "rgba(255,255,255,0.85)"

        );

    }


    Elements.status.textContent =

        "SHIP SYSTEM FAILURE";


}


/* =========================================
   12. DIALOGUE COMPLETE
========================================= */


function finishDialogue() {

    clearInterval(typingTimer);


    isTyping = false;


    window.BTS.app.dialogueActive = false;


    Elements.scene.classList.add(

        "earth-arrival-complete"

    );


    Elements.arrivalScreen.hidden = false;


    if (window.BTS.effect) {

        window.BTS.effect.flash(

            "rgba(20, 50, 80, 0.8)"

        );

    }


}


/* =========================================
   13. ARRIVAL COMPLETE
========================================= */


function completeScene() {

    if (!active) return;


    active = false;


    window.BTS.app.dialogueActive = false;


    clearInterval(typingTimer);


    /* UPDATE STORY CHAPTER */

    window.GameState.setChapter(

        CONFIG.nextChapter

    );


    /* COMPLETE EARTH DISCOVERY CHAPTER */

    window.GameState.completeChapter(

        "earth_discovery"

    );


    /* EMIT ARRIVAL EVENT */

    window.BTS.events.emit(

        "bts:eartharrivalcomplete",

        {

            chapter: "earth_discovery",

            nextChapter: "revelation",

            timestamp: Date.now()

        }

    );


    console.log(

        "EARTH ARRIVAL COMPLETE"

    );


    /* CHECK NEXT SCENE */

    const nextScene = document.querySelector(

        '[data-screen="revelation"]'

    );


    if (nextScene) {

        window.BTS.screen.show(

            "revelation"

        );

    }


    else {

        window.BTS.ui.notify(

            "지구 도착. 다음 장면을 준비합니다.",

            "success",

            4000

        );

    }

}


/* =========================================
   14. EVENT CONNECTION
========================================= */


function bindEvents() {


    /* 100% ENCYCLOPEDIA COMPLETION */

    window.BTS.events.on(

        "bts:earthunlock",

        () => {

            start();

        }

    );


    /* GLOBAL DIALOGUE ADVANCE */

    window.BTS.events.on(

        "bts:advance",

        () => {

            advance();

        }

    );


    /* NEXT BUTTON */

    Elements.nextButton.addEventListener(

        "click",

        () => {

            advance();

        }

    );


    /* ARRIVAL BUTTON */

    document.querySelector(

        "#earthArrivalButton"

    ).addEventListener(

        "click",

        () => {

            completeScene();

        }

    );


    /* SCREEN CHANGE */

    window.BTS.events.on(

        "bts:screenchange",

        data => {


            if (

                data.scene !== CONFIG.sceneName &&

                active

            ) {

                active = false;


                window.BTS.app.dialogueActive = false;


                clearInterval(typingTimer);

            }

        }

    );


}


/* =========================================
   15. RESET
========================================= */


function reset() {

    clearInterval(typingTimer);


    active = false;

    currentDialogue = 0;

    isTyping = false;


    window.BTS.app.dialogueActive = false;


    const scene = Elements.scene;


    if (scene) {

        scene.classList.remove(

            "earth-crash-sequence",

            "earth-arrival-complete"

        );

    }


    if (Elements.arrivalScreen) {

        Elements.arrivalScreen.hidden = true;

    }

}


/* =========================================
   16. PUBLIC API
========================================= */


window.EarthDiscoveryScene = {


    init,

    start,

    advance,

    reset,


    getActive() {

        return active;

    },


    getProgress() {

        return {

            current: currentDialogue + 1,

            total: DIALOGUES.length

        };

    }

};


/* =========================================
   17. AUTO INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        init

    );

}

else {

    init();

}


/* =========================================
   END OF EARTH DISCOVERY SCENE
========================================= */


})();