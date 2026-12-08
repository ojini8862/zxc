/* =========================================
   BEYOND THE STARS
   SURVIVAL SCENE

   Version : 1.0
   STEP    : SCENE 03

   Features:
   - Spaceship Living
   - Player Status Display
   - Food Storage
   - Eating System
   - Sleep System
   - Ship Status Display
   - Telescope Access
   - Save / Pause
========================================= */


(() => {

    "use strict";


    /* =====================================
       01. CONFIGURATION
    ===================================== */

    const CONFIG = {

        sceneId: "survival",

        chapter: "survival",

        title: "고독한 우주 생활",

        refreshInterval: 1000

    };


    let initialized = false;

    let screen = null;

    let refreshTimer = null;

    const subscriptions = [];


    /* =====================================
       02. UTILITIES
    ===================================== */


    function getGameState() {

        return window.BTS?.state || window.GameState;

    }


    function notify(message, type = "info") {

        window.BTS?.ui?.notify(message, type);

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

            screen.className = "screen survival-screen";


            const host =

                document.querySelector("#gameRoot") ||

                document.querySelector("main") ||

                document.body;


            host.appendChild(screen);

        }


        screen.setAttribute(

            "aria-label",

            "우주선 생존 화면"

        );


        if (!screen.querySelector("[data-survival-root]")) {

            screen.innerHTML = createLayout();

        }

    }


    /* =====================================
       04. SCREEN LAYOUT
    ===================================== */


    function createLayout() {

        return `

        <div class="survival-container"

             data-survival-root>


            <!-- HEADER -->

            <header class="survival-header">


                <div class="survival-heading">

                    <span class="survival-chapter">

                        CHAPTER 03 / SURVIVAL

                    </span>


                    <h1>

                        ${CONFIG.title}

                    </h1>


                    <p>

                        끝없는 우주 속에서

                        DEV의 새로운 하루가 시작된다.

                    </p>

                </div>


                <div class="survival-header-actions">


                    <button

                        type="button"

                        data-survival-action="save">

                        저장

                    </button>


                    <button

                        type="button"

                        data-survival-action="pause">

                        일시정지

                    </button>


                </div>


            </header>



            <!-- MAIN CONTENT -->

            <main class="survival-main">


                <!-- PLAYER STATUS -->

                <section class="survival-panel player-panel">


                    <div class="panel-heading">

                        <span>01</span>

                        <h2>DEV 상태</h2>

                    </div>


                    <div class="player-profile">

                        <div class="player-avatar">

                            <span>DEV</span>

                        </div>


                        <div>

                            <h3>DEV</h3>

                            <p>우주 탐사 생존자</p>

                        </div>

                    </div>


                    <div class="status-list">


                        <div class="status-item"

                             data-status="health">


                            <div class="status-label">

                                <span>체력</span>

                                <strong data-value="health">

                                    100%

                                </strong>

                            </div>


                            <div class="status-track">

                                <div class="status-fill health-fill"

                                     data-bar="health">

                                </div>

                            </div>

                        </div>



                        <div class="status-item"

                             data-status="hunger">


                            <div class="status-label">

                                <span>배고픔</span>

                                <strong data-value="hunger">

                                    15%

                                </strong>

                            </div>


                            <div class="status-track">

                                <div class="status-fill hunger-fill"

                                     data-bar="hunger">

                                </div>

                            </div>

                        </div>



                        <div class="status-item"

                             data-status="fatigue">


                            <div class="status-label">

                                <span>피로도</span>

                                <strong data-value="fatigue">

                                    10%

                                </strong>

                            </div>


                            <div class="status-track">

                                <div class="status-fill fatigue-fill"

                                     data-bar="fatigue">

                                </div>

                            </div>

                        </div>


                    </div>


                </section>



                <!-- SHIP STATUS -->

                <section class="survival-panel ship-panel">


                    <div class="panel-heading">

                        <span>02</span>

                        <h2>우주선 상태</h2>

                    </div>


                    <div class="ship-status-list">


                        <div class="ship-status-item">

                            <span>선체 내구도</span>

                            <strong data-value="hull">100%</strong>

                            <div class="status-track">

                                <div class="status-fill"

                                     data-bar="hull">

                                </div>

                            </div>

                        </div>


                        <div class="ship-status-item">

                            <span>산소 공급</span>

                            <strong data-value="oxygen">100%</strong>

                            <div class="status-track">

                                <div class="status-fill"

                                     data-bar="oxygen">

                                </div>

                            </div>

                        </div>


                        <div class="ship-status-item">

                            <span>전력</span>

                            <strong data-value="power">100%</strong>

                            <div class="status-track">

                                <div class="status-fill"

                                     data-bar="power">

                                </div>

                            </div>

                        </div>


                        <div class="ship-status-item">

                            <span>연료</span>

                            <strong data-value="fuel">100%</strong>

                            <div class="status-track">

                                <div class="status-fill"

                                     data-bar="fuel">

                                </div>

                            </div>

                        </div>


                    </div>


                    <div class="ship-system-status"

                         data-ship-systems>

                    </div>


                </section>



                <!-- FOOD STORAGE -->

                <section class="survival-panel food-panel">


                    <div class="panel-heading">

                        <span>03</span>

                        <h2>식품 저장고</h2>

                    </div>


                    <p class="panel-description">

                        저장된 식품을 확인하고

                        필요한 음식을 섭취할 수 있다.

                    </p>


                    <div class="food-list"

                         data-food-list>

                    </div>


                </section>



                <!-- SLEEP SYSTEM -->

                <section class="survival-panel sleep-panel">


                    <div class="panel-heading">

                        <span>04</span>

                        <h2>침실</h2>

                    </div>


                    <div class="sleep-content">


                        <div class="sleep-icon">

                            ✦

                        </div>


                        <h3>휴식 시간</h3>


                        <p>

                            잠시 눈을 감고 휴식을 취한다.

                            피로와 체력을 회복할 수 있다.

                        </p>


                        <button

                            type="button"

                            class="survival-primary-button"

                            data-survival-action="sleep">

                            수면하기

                        </button>


                    </div>


                </section>



                <!-- EXPLORATION -->

                <section class="survival-panel exploration-panel">


                    <div class="panel-heading">

                        <span>05</span>

                        <h2>우주 탐사</h2>

                    </div>


                    <p class="panel-description">

                        망원경을 통해 미지의 천체를 관측한다.

                    </p>


                    <button

                        type="button"

                        class="survival-primary-button"

                        data-survival-action="telescope">

                        망원경 사용하기

                    </button>


                    <div class="exploration-info"

                         data-exploration-progress>

                        도감 수집 현황을 확인할 수 있다.

                    </div>


                </section>



            </main>



            <!-- FOOTER -->

            <footer class="survival-footer">


                <span>

                    BEYOND THE STARS

                </span>


                <span>

                    MISSION TIME :

                    <strong data-survival-time>

                        00:00

                    </strong>

                </span>


                <span>

                    SYSTEM ONLINE

                </span>


            </footer>


        </div>

        `;

    }


    /* =====================================
       05. STATUS DISPLAY
    ===================================== */


    function updateMeter(name, value) {

        if (!screen) return;


        value = Math.max(

            0,

            Math.min(100, Number(value) || 0)

        );


        const bar = screen.querySelector(

            `[data-bar="${name}"]`

        );


        const label = screen.querySelector(

            `[data-value="${name}"]`

        );


        if (bar) {

            bar.style.width = `${value}%`;

            bar.setAttribute(

                "aria-valuenow",

                value

            );


            bar.classList.toggle(

                "status-danger",

                value >= 85 &&

                ["hunger", "fatigue"].includes(name)

            );

        }


        if (label) {

            label.textContent = `${Math.round(value)}%`;

        }

    }


    function updatePlayerStatus() {

        const game = getGameState();

        if (!game) return;


        const player = game.getPlayer();


        updateMeter("health", player.health);

        updateMeter("hunger", player.hunger);

        updateMeter("fatigue", player.fatigue);


        const healthItem = screen.querySelector(

            '[data-status="health"]'

        );


        if (healthItem) {

            healthItem.classList.toggle(

                "is-critical",

                player.health <= 25

            );

        }

    }


    /* =====================================
       06. SPACESHIP DISPLAY
    ===================================== */


    function updateShipStatus() {

        const game = getGameState();

        if (!game) return;


        const ship = game.getShip();


        updateMeter("hull", ship.hull);

        updateMeter("oxygen", ship.oxygen);

        updateMeter("power", ship.power);

        updateMeter("fuel", ship.fuel);


        const systemContainer = screen.querySelector(

            "[data-ship-systems]"

        );


        if (!systemContainer) return;


        const systemNames = {

            lifeSupport: "생명 유지 장치",

            telescope: "망원경",

            bedroom: "침실",

            foodStorage: "식품 저장고"

        };


        systemContainer.innerHTML = Object.entries(

            ship.systems

        ).map(([id, status]) => `

            <div class="system-indicator">


                <span>

                    ${systemNames[id] || escapeHTML(id)}

                </span>


                <strong class="system-${escapeHTML(status)}">

                    ${status === "online"

                        ? "ONLINE"

                        : status === "offline"

                            ? "OFFLINE"

                            : "DAMAGED"

                    }

                </strong>


            </div>

        `).join("");

    }


    /* =====================================
       07. FOOD STORAGE DISPLAY
    ===================================== */


    function updateFoodStorage() {

        const game = getGameState();

        if (!game) return;


        const storage = game.getFoodStorage();

        const database = game.getFoodDatabase();


        const container = screen.querySelector(

            "[data-food-list]"

        );


        if (!container) return;


        container.innerHTML = Object.entries(

            database

        ).map(([id, food]) => {


            const count = storage[id] || 0;


            return `

                <article class="food-card">


                    <div class="food-card-info">


                        <h3>

                            ${escapeHTML(food.name)}

                        </h3>


                        <p>

                            ${escapeHTML(food.description)}

                        </p>


                        <span class="food-count">

                            보유량 : ${count}개

                        </span>


                    </div>


                    <button

                        type="button"

                        data-survival-action="eat"

                        data-food-id="${escapeHTML(id)}"

                        ${count <= 0 ? "disabled" : ""}>

                        섭취하기

                    </button>


                </article>

            `;


        }).join("");

    }


    /* =====================================
       08. ENCYCLOPEDIA DISPLAY
    ===================================== */


    function updateExploration() {

        const game = getGameState();

        if (!game) return;


        const progress = game.getEncyclopediaProgress();


        const container = screen.querySelector(

            "[data-exploration-progress]"

        );


        if (!container) return;


        container.textContent =

            `천체 도감 : ${progress.discovered} / ` +

            `${progress.total} (${progress.percentage}%)`;

    }


    /* =====================================
       09. PLAY TIME DISPLAY
    ===================================== */


    function updatePlayTime() {

        const timeElement = screen.querySelector(

            "[data-survival-time]"

        );


        if (!timeElement) return;


        const elapsed = window.BTS?.game?.elapsed?.() || 0;


        const minutes = Math.floor(elapsed / 60);

        const seconds = elapsed % 60;


        timeElement.textContent =

            `${String(minutes).padStart(2, "0")}:` +

            `${String(seconds).padStart(2, "0")}`;

    }


    /* =====================================
       10. REFRESH ALL UI
    ===================================== */


    function refresh() {

        if (!screen) return;


        updatePlayerStatus();

        updateShipStatus();

        updateFoodStorage();

        updateExploration();

        updatePlayTime();

    }


    /* =====================================
       11. INTERACTION
    ===================================== */


    function handleAction(event) {

        const button = event.target.closest(

            "[data-survival-action]"

        );


        if (!button) return;


        const action = button.dataset.survivalAction;

        const game = getGameState();


        if (!game) return;


        switch (action) {


            case "eat": {

                const foodId = button.dataset.foodId;

                game.eat(foodId);

                refresh();

                break;

            }


            case "sleep": {

                const success = game.sleep();

                if (success) {

                    refresh();

                }

                break;

            }


            case "telescope": {

                const success = game.openTelescope();

                if (!success) return;


                const telescopeScreen = document.querySelector(

                    '[data-screen="telescope"]'

                );


                if (telescopeScreen) {

                    window.BTS.screen.show("telescope");

                }


                break;

            }


            case "save": {

                window.BTS.events.emit("bts:save");

                break;

            }


            case "pause": {

                window.BTS.game.pause();

                break;

            }

        }

    }


    /* =====================================
       12. EVENT CONNECTION
    ===================================== */


    function bindEvents() {


        screen.addEventListener(

            "click",

            handleAction

        );


        /* PLAYER */

        subscribe("bts:playerchange", refresh);

        subscribe("bts:needsupdate", refresh);

        subscribe("bts:playerdamage", refresh);


        /* FOOD */

        subscribe("bts:foodconsumed", refresh);

        subscribe("bts:foodadded", refresh);


        /* SHIP */

        subscribe("bts:shipchange", refresh);

        subscribe("bts:shipsystemchange", refresh);


        /* ENCYCLOPEDIA */

        subscribe("bts:celestialdiscovered", refresh);

        subscribe("bts:encyclopediacomplete", refresh);


        /* GAME STATE */

        subscribe("bts:statechange", refresh);

        subscribe("bts:staterestored", refresh);

        subscribe("bts:statereset", refresh);


        /* SCREEN CHANGE */

        subscribe(

            "bts:screenchange",

            data => {

                if (data.scene === CONFIG.sceneId) {

                    refresh();

                }

            }

        );


        /* GAME OVER */

        subscribe(

            "bts:gameover",

            () => {

                refresh();

            }

        );

    }


    /* =====================================
       13. SCENE LIFECYCLE
    ===================================== */


    const SurvivalScene = {


        init() {

            if (initialized) return;


            createScreen();

            bindEvents();


            initialized = true;


            refreshTimer = setInterval(

                () => {

                    if (

                        window.BTS?.app?.currentScene ===

                        CONFIG.sceneId

                    ) {

                        refresh();

                    }

                },

                CONFIG.refreshInterval

            );


            refresh();


            console.log(

                "SURVIVAL SCENE INITIALIZED"

            );

        },


        enter() {

            if (!initialized) {

                this.init();

            }


            window.BTS.screen.show(

                CONFIG.sceneId

            );


            refresh();


            notify(

                "우주선 생존 시스템에 접속했습니다.",

                "success"

            );

        },


        exit() {

            if (refreshTimer) {

                clearInterval(refreshTimer);

                refreshTimer = null;

            }

        },


        refresh() {

            refresh();

        },


        destroy() {

            if (refreshTimer) {

                clearInterval(refreshTimer);

                refreshTimer = null;

            }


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
       14. GLOBAL CONNECTION
    ===================================== */


    window.SurvivalScene = SurvivalScene;


    window.BTS.scenes = window.BTS.scenes || {};


    window.BTS.scenes.survival = SurvivalScene;


    /* =====================================
       15. INITIALIZATION
    ===================================== */


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            () => SurvivalScene.init(),

            { once: true }

        );

    } else {

        SurvivalScene.init();

    }


})();