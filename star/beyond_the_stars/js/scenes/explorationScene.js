/* =========================================
   BEYOND THE STARS
   EXPLORATION SCENE

   Version : 1.0
   STEP    : SCENE 04

   Features:
   - Telescope Exploration
   - Celestial Tracking
   - Moving Target System
   - Mouse / Touch Control
   - Observation Difficulty
   - Scanning Progress
   - Encyclopedia Registration
   - Earth Coordinates Unlock
========================================= */


(() => {

    "use strict";


    /* =====================================
       01. CONFIGURATION
    ===================================== */


    const CONFIG = {

        sceneId: "telescope",

        chapter: "exploration",

        title: "별들의 기록",

        scanInterval: 100,

        progressGain: 8,

        progressLoss: 2.2,

        maxProgress: 100

    };


    let initialized = false;

    let screen = null;

    let scanTimer = null;

    let selectedTargetId = null;

    let activeTargetId = null;

    let scanProgress = 0;

    let scanElapsed = 0;

    let lastTick = null;

    let cursor = {

        x: 0.5,

        y: 0.5

    };


    let targetPosition = {

        x: 0.5,

        y: 0.5

    };


    const subscriptions = [];


    /* =====================================
       02. UTILITIES
    ===================================== */


    function getGameState() {

        return window.BTS?.state || window.GameState;

    }


    function notify(message, type = "info", duration) {

        window.BTS?.ui?.notify(

            message,

            type,

            duration

        );

    }


    function escapeHTML(value) {

        return String(value).replace(

            /[&<>"']/g,

            character => ({

                "&": "&amp;",

                "<": "&lt;",

                ">": "&gt;",

                '"': "&quot;",

                "'": "&#039;"

            })[character]

        );

    }


    function subscribe(eventName, callback) {

        if (!window.BTS?.events) return;


        const unsubscribe = window.BTS.events.on(

            eventName,

            callback

        );


        subscriptions.push(unsubscribe);

    }


    function getCatalog() {

        return getGameState()?.getCelestialCatalog() || [];

    }


    function getDiscovered() {

        return getGameState()?.getDiscoveredCelestialBodies() || [];

    }


    /* =====================================
       03. CREATE SCREEN
    ===================================== */


    function createScreen() {

        screen = document.querySelector(

            `[data-screen="${CONFIG.sceneId}"]`

        );


        if (!screen) {

            screen = document.createElement("section");

            screen.dataset.screen = CONFIG.sceneId;

            screen.className = "screen telescope-screen";


            const host =

                document.querySelector("#gameRoot") ||

                document.querySelector("main") ||

                document.body;


            host.appendChild(screen);

        }


        if (!screen.querySelector("[data-exploration-root]")) {

            screen.innerHTML = createLayout();

        }

    }


    /* =====================================
       04. MAIN LAYOUT
    ===================================== */


    function createLayout() {

        return `

        <div class="exploration-container"

             data-exploration-root>


            <!-- HEADER -->

            <header class="exploration-header">


                <div>

                    <span class="exploration-chapter">

                        CHAPTER 04 / EXPLORATION

                    </span>


                    <h1>

                        ${CONFIG.title}

                    </h1>


                    <p>

                        끝없는 어둠 속에서

                        새로운 별들의 흔적을 찾아라.

                    </p>

                </div>


                <div class="exploration-actions">


                    <button

                        type="button"

                        data-explore-action="save">

                        저장

                    </button>


                    <button

                        type="button"

                        data-explore-action="pause">

                        일시정지

                    </button>


                    <button

                        type="button"

                        data-explore-action="close">

                        나가기

                    </button>


                </div>


            </header>



            <!-- MAIN -->

            <main class="exploration-main">


                <!-- TELESCOPE -->

                <section class="telescope-panel">


                    <div class="telescope-heading">


                        <div>

                            <span>OPTICAL OBSERVATORY</span>

                            <h2>심우주 관측 장치</h2>

                        </div>


                        <span class="telescope-online">

                            ● SYSTEM ONLINE

                        </span>


                    </div>



                    <!-- SCOPE VIEW -->

                    <div class="scope-field"

                         data-scope-field>


                        <div class="scope-stars"></div>


                        <div class="scope-grid"></div>


                        <div class="scope-crosshair"

                             data-crosshair>


                            <span></span>

                        </div>


                        <div class="scope-target"

                             data-scope-target>


                            <div class="target-ring"></div>

                            <div class="target-core"></div>

                        </div>


                        <div class="scope-center-label"

                             data-scope-message>

                            SCANNING SYSTEM STANDBY

                        </div>


                        <div class="scope-coordinates"

                             data-coordinates>

                            RA 00h 00m 00s

                            <br>

                            DEC +00° 00' 00"

                        </div>


                        <div class="scope-instruction"

                             data-scope-instruction>

                            천체를 선택하고 탐색을 시작하세요.

                        </div>


                    </div>



                    <!-- SCAN STATUS -->

                    <div class="scan-status">


                        <div class="scan-status-header">


                            <span>OBSERVATION PROGRESS</span>


                            <strong data-scan-percentage>

                                0%

                            </strong>


                        </div>


                        <div class="scan-progress-track">


                            <div class="scan-progress-fill"

                                 data-scan-bar>

                            </div>


                        </div>


                        <div class="scan-status-footer">


                            <span data-scan-status>

                                대기 중

                            </span>


                            <span data-scan-accuracy>

                                SIGNAL : ---

                            </span>


                        </div>


                    </div>



                    <!-- TARGET INFO -->

                    <div class="target-information"

                         data-target-information>


                        <span>SELECTED CELESTIAL BODY</span>


                        <h3 data-target-name>

                            탐색 대상 없음

                        </h3>


                        <p data-target-type>

                            관측할 천체를 선택하세요.

                        </p>


                        <div class="target-difficulty"

                             data-target-difficulty>

                        </div>


                        <button

                            type="button"

                            class="exploration-primary-button"

                            data-explore-action="start">

                            탐색 시작

                        </button>


                    </div>


                </section>



                <!-- ENCYCLOPEDIA -->

                <aside class="encyclopedia-panel">


                    <div class="encyclopedia-heading">


                        <div>

                            <span>GALACTIC DATABASE</span>

                            <h2>천체 도감</h2>

                        </div>


                        <strong data-encyclopedia-count>

                            0 / 10

                        </strong>


                    </div>



                    <div class="encyclopedia-progress">


                        <div class="encyclopedia-progress-track">


                            <div

                                data-encyclopedia-bar

                                class="encyclopedia-progress-fill">

                            </div>


                        </div>


                        <span data-encyclopedia-percent>

                            COLLECTION 0%

                        </span>


                    </div>



                    <div class="celestial-list"

                         data-celestial-list>

                    </div>



                    <div class="encyclopedia-footer">


                        <span>DISCOVERED CELESTIAL BODIES</span>


                        <strong data-discovery-message>

                            새로운 천체를 기다리는 중...

                        </strong>


                    </div>


                </aside>


            </main>



            <!-- FOOTER -->

            <footer class="exploration-footer">


                <span>

                    BEYOND THE STARS

                </span>


                <span>

                    DEEP SPACE OBSERVATORY

                </span>


                <span>

                    DEV / EXPLORATION UNIT

                </span>


            </footer>


        </div>

        `;

    }


    /* =====================================
       05. ENCYCLOPEDIA RENDERING
    ===================================== */


    function updateEncyclopedia() {

        const game = getGameState();

        if (!game) return;


        const catalog = getCatalog();

        const discovered = getDiscovered();


        const progress = game.getEncyclopediaProgress();


        const list = screen.querySelector(

            "[data-celestial-list]"

        );


        if (!list) return;


        list.innerHTML = catalog.map((body, index) => {


            const isDiscovered = discovered.includes(body.id);

            const isSelected = selectedTargetId === body.id;


            return `

                <article

                    class="celestial-card

                    ${isDiscovered ? "discovered" : "undiscovered"}

                    ${isSelected ? "selected" : ""}">


                    <div class="celestial-number">

                        ${String(index + 1).padStart(2, "0")}

                    </div>


                    <div class="celestial-information">


                        <h3>

                            ${isDiscovered

                                ? escapeHTML(body.name)

                                : "미확인 천체"

                            }

                        </h3>


                        <span>

                            ${isDiscovered

                                ? escapeHTML(body.type)

                                : "UNKNOWN OBJECT"

                            }

                        </span>


                    </div>


                    <div class="celestial-card-status">


                        ${isDiscovered

                            ? "DISCOVERED"

                            : `LV.${body.difficulty}`

                        }


                    </div>


                    <button

                        type="button"

                        data-target-id="${escapeHTML(body.id)}"

                        ${isDiscovered ? "disabled" : ""}

                        aria-label="${escapeHTML(body.name)} 선택">

                        ${isDiscovered ? "✓" : "선택"}

                    </button>


                </article>

            `;


        }).join("");



        const count = screen.querySelector(

            "[data-encyclopedia-count]"

        );


        const percent = screen.querySelector(

            "[data-encyclopedia-percent]"

        );


        const bar = screen.querySelector(

            "[data-encyclopedia-bar]"

        );


        const message = screen.querySelector(

            "[data-discovery-message]"

        );


        if (count) {

            count.textContent =

                `${progress.discovered} / ${progress.total}`;

        }


        if (percent) {

            percent.textContent =

                `COLLECTION ${progress.percentage}%`;

        }


        if (bar) {

            bar.style.width =

                `${progress.percentage}%`;

        }


        if (message) {

            message.textContent =

                progress.percentage >= 100

                    ? "모든 천체의 기록이 완성되었습니다."

                    : `${progress.total - progress.discovered}개의 천체가 남았습니다.`;

        }

    }


    /* =====================================
       06. TARGET SELECTION
    ===================================== */


    function selectTarget(targetId) {

        if (scanTimer) {

            notify(

                "탐색 중에는 대상을 변경할 수 없습니다.",

                "warning"

            );

            return;

        }


        const target = getCatalog().find(

            body => body.id === targetId

        );


        if (!target) return;


        if (getDiscovered().includes(targetId)) {

            notify(

                "이미 관측한 천체입니다.",

                "info"

            );

            return;

        }


        selectedTargetId = targetId;


        renderTargetInformation();

        updateEncyclopedia();


        notify(

            `${target.name}을(를) 관측 대상으로 지정했습니다.`,

            "info"

        );

    }


    /* =====================================
       07. TARGET INFORMATION
    ===================================== */


    function renderTargetInformation() {

        const target = getCatalog().find(

            body => body.id === selectedTargetId

        );


        const name = screen.querySelector(

            "[data-target-name]"

        );


        const type = screen.querySelector(

            "[data-target-type]"

        );


        const difficulty = screen.querySelector(

            "[data-target-difficulty]"

        );


        const button = screen.querySelector(

            '[data-explore-action="start"]'

        );


        if (!target) {

            name.textContent = "탐색 대상 없음";

            type.textContent = "관측할 천체를 선택하세요.";

            difficulty.textContent = "";

            button.disabled = true;

            return;

        }


        name.textContent = target.name;

        type.textContent = target.type;


        difficulty.textContent =

            `탐색 난이도 : ${"★".repeat(target.difficulty)}` +

            `${"☆".repeat(7 - target.difficulty)}`;


        button.disabled = Boolean(scanTimer);


        button.textContent =

            scanTimer ? "탐색 진행 중" : "탐색 시작";

    }


    /* =====================================
       08. START OBSERVATION
    ===================================== */


    function startObservation() {

        const game = getGameState();


        if (!game) return;


        if (!selectedTargetId) {

            notify(

                "먼저 관측할 천체를 선택하세요.",

                "warning"

            );

            return;

        }


        const target = getCatalog().find(

            body => body.id === selectedTargetId

        );


        if (!target) return;


        const success = game.beginObservation(

            selectedTargetId

        );


        if (!success) return;


        activeTargetId = selectedTargetId;


        scanProgress = 0;

        scanElapsed = 0;

        lastTick = Date.now();


        cursor = {

            x: 0.5,

            y: 0.5

        };


        screen.classList.add("is-scanning");


        updateScanUI(0, false);


        setScopeMessage(

            "TARGET ACQUIRED",

            "천체의 신호를 추적하고 있습니다."

        );


        const instruction = screen.querySelector(

            "[data-scope-instruction]"

        );


        instruction.textContent =

            "움직이는 천체에 조준점을 맞추세요.";


        renderTargetInformation();


        notify(

            `${target.name} 탐색을 시작합니다.`,

            "success"

        );


        scanTimer = setInterval(

            () => updateScanning(),

            CONFIG.scanInterval

        );

    }


    /* =====================================
       09. TARGET MOVEMENT
    ===================================== */


    function moveTarget() {

        const target = getCatalog().find(

            body => body.id === activeTargetId

        );


        if (!target) return;


        const difficulty = target.difficulty;


        const speedX = 0.55 + difficulty * 0.06;

        const speedY = 0.73 + difficulty * 0.04;


        targetPosition.x =

            0.5 +

            Math.sin(scanElapsed * speedX) *

            (0.20 + difficulty * 0.005);


        targetPosition.y =

            0.5 +

            Math.cos(scanElapsed * speedY) *

            (0.14 + difficulty * 0.004);


        const targetElement = screen.querySelector(

            "[data-scope-target]"

        );


        if (!targetElement) return;


        targetElement.style.left =

            `${targetPosition.x * 100}%`;


        targetElement.style.top =

            `${targetPosition.y * 100}%`;

    }


    /* =====================================
       10. POINTER CONTROL
    ===================================== */


    function updateCursor(event) {

        if (!scanTimer) return;


        const field = screen.querySelector(

            "[data-scope-field]"

        );


        if (!field) return;


        const rect = field.getBoundingClientRect();


        cursor.x = Math.max(

            0,

            Math.min(

                1,

                (event.clientX - rect.left) / rect.width

            )

        );


        cursor.y = Math.max(

            0,

            Math.min(

                1,

                (event.clientY - rect.top) / rect.height

            )

        );


        const crosshair = screen.querySelector(

            "[data-crosshair]"

        );


        if (crosshair) {

            crosshair.style.left =

                `${cursor.x * 100}%`;


            crosshair.style.top =

                `${cursor.y * 100}%`;

        }

    }


    /* =====================================
       11. SCANNING ENGINE
    ===================================== */


    function updateScanning() {

        if (!scanTimer) return;


        const now = Date.now();


        const delta = Math.min(

            0.25,

            (now - lastTick) / 1000

        );


        lastTick = now;


        scanElapsed += delta;


        const target = getCatalog().find(

            body => body.id === activeTargetId

        );


        if (!target) {

            stopScanning(true);

            return;

        }


        moveTarget();


        const dx = cursor.x - targetPosition.x;

        const dy = cursor.y - targetPosition.y;


        const distance = Math.sqrt(

            dx * dx + dy * dy

        );


        const tolerance = Math.max(

            0.065,

            0.21 - target.difficulty * 0.018

        );


        const aligned = distance <= tolerance;


        const accuracy = Math.max(

            0,

            Math.min(

                100,

                (1 - distance / tolerance) * 100

            )

        );


        if (aligned) {

            scanProgress +=

                CONFIG.progressGain *

                (0.5 + accuracy / 200) *

                delta;

        } else {

            scanProgress -=

                CONFIG.progressLoss * delta;

        }


        scanProgress = Math.max(

            0,

            Math.min(

                CONFIG.maxProgress,

                scanProgress

            )

        );


        const game = getGameState();


        game.setObservationProgress(

            scanProgress

        );


        updateScanUI(

            accuracy,

            aligned

        );


        if (scanProgress >= 100) {

            finishObservation();

        }

    }


    /* =====================================
       12. SCAN UI
    ===================================== */


    function updateScanUI(accuracy, aligned) {

        const bar = screen.querySelector(

            "[data-scan-bar]"

        );


        const percentage = screen.querySelector(

            "[data-scan-percentage]"

        );


        const status = screen.querySelector(

            "[data-scan-status]"

        );


        const accuracyElement = screen.querySelector(

            "[data-scan-accuracy]"

        );


        if (bar) {

            bar.style.width =

                `${scanProgress}%`;

        }


        if (percentage) {

            percentage.textContent =

                `${Math.floor(scanProgress)}%`;

        }


        if (status) {

            status.textContent = !scanTimer

                ? "대기 중"

                : aligned

                    ? "신호 고정 성공"

                    : "천체 추적 중";

        }


        if (accuracyElement) {

            accuracyElement.textContent =

                `SIGNAL : ${Math.floor(accuracy)}%`;

        }

    }


    function setScopeMessage(title, instruction) {

        const message = screen.querySelector(

            "[data-scope-message]"

        );


        const guide = screen.querySelector(

            "[data-scope-instruction]"

        );


        if (message) {

            message.textContent = title;

        }


        if (guide) {

            guide.textContent = instruction;

        }

    }


    /* =====================================
       13. COMPLETE OBSERVATION
    ===================================== */


    function finishObservation() {

        if (!scanTimer) return;


        const target = getCatalog().find(

            body => body.id === activeTargetId

        );


        clearInterval(scanTimer);

        scanTimer = null;


        scanProgress = 100;


        const game = getGameState();


        game.setObservationProgress(100);


        const success = game.completeObservation();


        screen.classList.remove("is-scanning");


        activeTargetId = null;


        updateScanUI(100, true);


        renderTargetInformation();

        updateEncyclopedia();


        if (!success) {

            notify(

                "천체 등록에 실패했습니다.",

                "error"

            );

            return;

        }


        setScopeMessage(

            "OBSERVATION COMPLETE",

            `${target.name} 관측 데이터를 도감에 등록했습니다.`

        );


        const instruction = screen.querySelector(

            "[data-scope-instruction]"

        );


        if (instruction) {

            instruction.textContent =

                "새로운 천체를 선택하여 탐사를 계속하세요.";

        }


        notify(

            `${target.name} 발견! 천체 도감에 등록되었습니다.`,

            "success",

            4000

        );


        selectedTargetId = null;


        renderTargetInformation();

        updateEncyclopedia();

    }


    /* =====================================
       14. CANCEL OBSERVATION
    ===================================== */


    function stopScanning(resetState = true) {

        if (scanTimer) {

            clearInterval(scanTimer);

            scanTimer = null;

        }


        if (resetState) {

            getGameState()?.closeTelescope();

        }


        activeTargetId = null;

        scanProgress = 0;

        scanElapsed = 0;


        if (screen) {

            screen.classList.remove("is-scanning");

            updateScanUI(0, false);

            renderTargetInformation();

        }

    }


    /* =====================================
       15. REFRESH
    ===================================== */


    function refresh() {

        if (!screen) return;


        updateEncyclopedia();

        renderTargetInformation();

    }


    /* =====================================
       16. ACTION HANDLER
    ===================================== */


    function handleAction(event) {

        const targetButton = event.target.closest(

            "[data-target-id]"

        );


        if (targetButton) {

            selectTarget(

                targetButton.dataset.targetId

            );

            return;

        }


        const button = event.target.closest(

            "[data-explore-action]"

        );


        if (!button) return;


        const action = button.dataset.exploreAction;


        switch (action) {


            case "start":

                startObservation();

                break;


            case "save":

                window.BTS.events.emit("bts:save");

                break;


            case "pause":

                window.BTS.game.pause();

                break;


            case "close":

                closeScene();

                break;

        }

    }


    /* =====================================
       17. CLOSE SCENE
    ===================================== */


    function closeScene() {

        stopScanning(true);


        const game = getGameState();


        if (game) {

            game.closeTelescope();

        }


        if (

            document.querySelector(

                '[data-screen="survival"]'

            )

        ) {

            window.BTS.screen.show("survival");

        }

    }


    /* =====================================
       18. EVENT CONNECTION
    ===================================== */


    function bindEvents() {


        screen.addEventListener(

            "click",

            handleAction

        );


        const field = screen.querySelector(

            "[data-scope-field]"

        );


        if (field) {

            field.addEventListener(

                "pointermove",

                updateCursor

            );


            field.addEventListener(

                "pointerdown",

                updateCursor

            );

        }


        /* ENCYCLOPEDIA */

        subscribe(

            "bts:celestialdiscovered",

            refresh

        );


        subscribe(

            "bts:encyclopediacomplete",

            () => {

                refresh();


                setScopeMessage(

                    "GALACTIC DATABASE COMPLETE",

                    "지구의 좌표가 해금되었습니다."

                );

            }

        );


        /* OBSERVATION */

        subscribe(

            "bts:observationprogress",

            data => {

                scanProgress = data.progress;

            }

        );


        subscribe(

            "bts:observationstart",

            refresh

        );


        /* RESTORE */

        subscribe(

            "bts:staterestored",

            refresh

        );


        subscribe(

            "bts:statereset",

            () => {

                selectedTargetId = null;

                stopScanning(false);

                refresh();

            }

        );

    }


    /* =====================================
       19. SCENE LIFECYCLE
    ===================================== */


    const ExplorationScene = {


        init() {

            if (initialized) return;


            createScreen();

            bindEvents();


            initialized = true;


            refresh();


            console.log(

                "EXPLORATION SCENE INITIALIZED"

            );

        },


        enter() {

            if (!initialized) {

                this.init();

            }


            const game = getGameState();


            if (game) {

                game.openTelescope();

            }


            window.BTS.screen.show(

                CONFIG.sceneId

            );


            refresh();


            setScopeMessage(

                "OPTICAL OBSERVATORY READY",

                "관측할 천체를 선택하세요."

            );

        },


        exit() {

            if (scanTimer) {

                stopScanning(true);

            }

        },


        refresh() {

            refresh();

        },


        destroy() {

            stopScanning(true);


            subscriptions.forEach(unsubscribe => {

                if (typeof unsubscribe === "function") {

                    unsubscribe();

                }

            });


            subscriptions.length = 0;


            initialized = false;

        }

    };


    /* =====================================
       20. GLOBAL CONNECTION
    ===================================== */


    window.ExplorationScene = ExplorationScene;


    window.BTS.scenes = window.BTS.scenes || {};


    window.BTS.scenes.exploration = ExplorationScene;


    window.BTS.scenes.telescope = ExplorationScene;


    /* =====================================
       21. INITIALIZATION
    ===================================== */


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            () => ExplorationScene.init(),

            { once: true }

        );

    } else {

        ExplorationScene.init();

    }


})();