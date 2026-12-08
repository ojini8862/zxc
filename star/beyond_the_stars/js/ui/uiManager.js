/* =========================================
   BEYOND THE STARS
   UI MANAGER

   Version : 1.0
   STEP    : UI-01

   Responsibilities:
   - Game HUD
   - Player Status Display
   - Spaceship Status Display
   - Food Inventory UI
   - Settings UI
   - Pause UI
   - Game Notifications
   - Responsive Interface
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    updateInterval: 1000,

    animationDuration: 300,

    showOnTitle: false

};


let initialized = false;

let updateTimer = null;

let root = null;

let modal = null;

let pauseOverlay = null;


/* =========================================
   02. UTILITY FUNCTIONS
========================================= */


function getGameState() {

    return window.GameState;

}


function getBTS() {

    return window.BTS;

}


function clamp(value, min, max) {

    return Math.max(

        min,

        Math.min(max, value)

    );

}


function formatTime(seconds) {

    seconds = Math.floor(seconds || 0);

    const minutes = Math.floor(seconds / 60);

    const remaining = seconds % 60;

    const hours = Math.floor(minutes / 60);

    if (hours > 0) {

        return (

            String(hours).padStart(2, "0") +

            ":" +

            String(minutes % 60).padStart(2, "0") +

            ":" +

            String(remaining).padStart(2, "0")

        );

    }

    return (

        String(minutes).padStart(2, "0") +

        ":" +

        String(remaining).padStart(2, "0")

    );

}


function escapeHTML(value) {

    return String(value).replace(

        /[&<>"']/g,

        char => ({

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#039;"

        })[char]

    );

}


/* =========================================
   03. UI CREATION
========================================= */


function createUI() {

    const gameScreen =

        document.querySelector(

            '[data-screen="game"]'

        );


    const gameRoot =

        document.querySelector("#gameRoot");


    const mount =

        gameScreen ||

        gameRoot ||

        document.body;


    root = document.createElement("div");

    root.id = "btsUI";

    root.className = "bts-ui-root";


    root.innerHTML = `

        <!-- TOP HUD -->

        <header class="bts-hud-top">

            <div class="bts-brand">

                <span class="bts-brand-symbol">✦</span>

                <div>

                    <strong>BEYOND THE STARS</strong>

                    <small>SPACE EXPLORATION SYSTEM</small>

                </div>

            </div>


            <div class="bts-chapter">

                <small>CURRENT CHAPTER</small>

                <strong id="uiChapter">

                    잊혀진 기억

                </strong>

            </div>


            <div class="bts-top-controls">

                <div class="bts-playtime">

                    <small>MISSION TIME</small>

                    <strong id="uiPlaytime">00:00</strong>

                </div>


                <button

                    type="button"

                    data-ui-action="save"

                    aria-label="게임 저장"

                >

                    SAVE

                </button>


                <button

                    type="button"

                    data-ui-action="pause"

                    aria-label="일시정지"

                >

                    Ⅱ

                </button>

            </div>

        </header>


        <!-- LEFT STATUS PANEL -->

        <aside class="bts-status-panel">

            <div class="bts-panel-heading">

                <span>DEV STATUS</span>

                <span class="bts-online">

                    ● ONLINE

                </span>

            </div>


            <div class="bts-player-name">

                DEV

                <small>CREW MEMBER 001</small>

            </div>


            <div class="bts-status-item">

                <div>

                    <span>체력</span>

                    <strong id="uiHealthValue">100</strong>

                </div>

                <div class="bts-status-bar">

                    <div

                        id="uiHealthBar"

                        class="bts-bar-fill health"

                    ></div>

                </div>

            </div>


            <div class="bts-status-item">

                <div>

                    <span>배고픔</span>

                    <strong id="uiHungerValue">15</strong>

                </div>

                <div class="bts-status-bar">

                    <div

                        id="uiHungerBar"

                        class="bts-bar-fill hunger"

                    ></div>

                </div>

            </div>


            <div class="bts-status-item">

                <div>

                    <span>피로도</span>

                    <strong id="uiFatigueValue">10</strong>

                </div>

                <div class="bts-status-bar">

                    <div

                        id="uiFatigueBar"

                        class="bts-bar-fill fatigue"

                    ></div>

                </div>

            </div>

        </aside>


        <!-- RIGHT SHIP PANEL -->

        <aside class="bts-ship-panel">

            <div class="bts-panel-heading">

                <span>SPACESHIP STATUS</span>

                <span class="bts-online">

                    ● SYSTEM ACTIVE

                </span>

            </div>


            <div class="bts-ship-item">

                <span>선체 내구도</span>

                <strong id="uiHullValue">100%</strong>

                <div class="bts-status-bar">

                    <div

                        id="uiHullBar"

                        class="bts-bar-fill ship"

                    ></div>

                </div>

            </div>


            <div class="bts-ship-item">

                <span>산소 공급</span>

                <strong id="uiOxygenValue">100%</strong>

                <div class="bts-status-bar">

                    <div

                        id="uiOxygenBar"

                        class="bts-bar-fill oxygen"

                    ></div>

                </div>

            </div>


            <div class="bts-ship-item">

                <span>전력</span>

                <strong id="uiPowerValue">100%</strong>

                <div class="bts-status-bar">

                    <div

                        id="uiPowerBar"

                        class="bts-bar-fill power"

                    ></div>

                </div>

            </div>


            <div class="bts-ship-item">

                <span>연료</span>

                <strong id="uiFuelValue">100%</strong>

                <div class="bts-status-bar">

                    <div

                        id="uiFuelBar"

                        class="bts-bar-fill fuel"

                    ></div>

                </div>

            </div>

        </aside>


        <!-- BOTTOM QUICK MENU -->

        <nav class="bts-quick-menu">

            <button

                type="button"

                data-ui-action="inventory"

            >

                <span>▣</span>

                <small>식량 저장고</small>

            </button>


            <button

                type="button"

                data-ui-action="sleep"

            >

                <span>☾</span>

                <small>수면</small>

            </button>


            <button

                type="button"

                data-ui-action="telescope"

            >

                <span>◎</span>

                <small>망원경</small>

            </button>


            <button

                type="button"

                data-ui-action="encyclopedia"

            >

                <span>✧</span>

                <small>천체 도감</small>

            </button>


            <button

                type="button"

                data-ui-action="settings"

            >

                <span>⚙</span>

                <small>설정</small>

            </button>

        </nav>


        <!-- ENCYCLOPEDIA PROGRESS -->

        <div class="bts-discovery-progress">

            <span>CELESTIAL DISCOVERY</span>

            <strong id="uiDiscoveryValue">

                0 / 10

            </strong>

            <div class="bts-status-bar">

                <div

                    id="uiDiscoveryBar"

                    class="bts-bar-fill discovery"

                ></div>

            </div>

        </div>


        <!-- MODAL -->

        <div

            id="btsUIModal"

            class="bts-ui-modal"

            hidden

        >

            <div class="bts-modal-content">

                <button

                    type="button"

                    class="bts-modal-close"

                    data-ui-action="close-panel"

                >

                    ×

                </button>


                <h2 id="uiModalTitle"></h2>


                <div id="uiModalBody"></div>

            </div>

        </div>


        <!-- PAUSE SCREEN -->

        <div

            id="btsPauseOverlay"

            class="bts-pause-overlay"

            hidden

        >

            <div class="bts-pause-content">

                <small>BEYOND THE STARS</small>

                <h1>PAUSED</h1>

                <p>우주 탐사가 일시 정지되었습니다.</p>


                <button

                    type="button"

                    data-ui-action="resume"

                >

                    게임 계속하기

                </button>


                <button

                    type="button"

                    data-ui-action="save"

                >

                    게임 저장

                </button>


                <button

                    type="button"

                    data-ui-action="settings"

                >

                    설정

                </button>


                <button

                    type="button"

                    data-ui-action="return-title"

                >

                    타이틀로 돌아가기

                </button>

            </div>

        </div>

    `;


    mount.appendChild(root);


    modal = root.querySelector("#btsUIModal");

    pauseOverlay = root.querySelector(

        "#btsPauseOverlay"

    );

}


/* =========================================
   04. PLAYER STATUS DISPLAY
========================================= */


function updateBar(id, value, maxValue = 100) {

    const bar = document.getElementById(id);

    if (!bar) return;


    const percentage = clamp(

        (value / maxValue) * 100,

        0,

        100

    );


    bar.style.width = percentage + "%";


    if (percentage <= 20) {

        bar.classList.add("critical");

    } else {

        bar.classList.remove("critical");

    }

}


function updatePlayerStatus(player) {

    if (!player) return;


    const health = Math.round(player.health);

    const hunger = Math.round(player.hunger);

    const fatigue = Math.round(player.fatigue);


    document.getElementById(

        "uiHealthValue"

    ).textContent = health;


    document.getElementById(

        "uiHungerValue"

    ).textContent = hunger;


    document.getElementById(

        "uiFatigueValue"

    ).textContent = fatigue;


    updateBar(

        "uiHealthBar",

        health,

        player.maxHealth

    );


    updateBar(

        "uiHungerBar",

        hunger

    );


    updateBar(

        "uiFatigueBar",

        fatigue

    );

}


/* =========================================
   05. SPACESHIP STATUS DISPLAY
========================================= */


function updateShipStatus(ship) {

    if (!ship) return;


    const properties = [

        "hull",

        "oxygen",

        "power",

        "fuel"

    ];


    properties.forEach(property => {

        const value = Math.round(

            ship[property]

        );


        const valueElement = document.getElementById(

            "ui" +

            property.charAt(0).toUpperCase() +

            property.slice(1) +

            "Value"

        );


        if (valueElement) {

            valueElement.textContent = value + "%";

        }


        const barId =

            "ui" +

            property.charAt(0).toUpperCase() +

            property.slice(1) +

            "Bar";


        updateBar(

            barId,

            value

        );

    });

}


/* =========================================
   06. CHAPTER DISPLAY
========================================= */


function updateChapter() {

    const chapter = getGameState().getCurrentChapter();


    if (!chapter) return;


    const element = document.getElementById(

        "uiChapter"

    );


    if (element) {

        element.textContent = chapter.title;

    }

}


/* =========================================
   07. ENCYCLOPEDIA DISPLAY
========================================= */


function updateEncyclopedia() {

    const progress = getGameState().getEncyclopediaProgress();


    const value = document.getElementById(

        "uiDiscoveryValue"

    );


    if (value) {

        value.textContent =

            `${progress.discovered} / ${progress.total}`;

    }


    updateBar(

        "uiDiscoveryBar",

        progress.discovered,

        progress.total

    );

}


/* =========================================
   08. PLAY TIME DISPLAY
========================================= */


function updatePlaytime() {

    const element = document.getElementById(

        "uiPlaytime"

    );


    if (!element) return;


    const elapsed = getBTS().game.elapsed();


    element.textContent = formatTime(elapsed);

}


/* =========================================
   09. COMPLETE HUD UPDATE
========================================= */


function updateHUD() {

    if (!initialized) return;


    const state = getGameState().getState();


    updatePlayerStatus(state.player);

    updateShipStatus(state.ship);

    updateChapter();

    updateEncyclopedia();

    updatePlaytime();

}


/* =========================================
   10. INVENTORY UI
========================================= */


function openInventory() {

    const database = getGameState().getFoodDatabase();

    const storage = getGameState().getFoodStorage();


    let html = `

        <div class="bts-inventory-description">

            우주선 식량 저장고

        </div>


        <div class="bts-food-list">

    `;


    Object.entries(database).forEach(

        ([id, food]) => {

            const count = storage[id] || 0;


            html += `

                <div class="bts-food-item">

                    <div class="bts-food-info">

                        <strong>

                            ${escapeHTML(food.name)}

                        </strong>

                        <p>

                            ${escapeHTML(food.description)}

                        </p>

                        <small>

                            보유 수량 : ${count}

                        </small>

                    </div>


                    <button

                        type="button"

                        data-ui-action="eat"

                        data-food-id="${escapeHTML(id)}"

                        ${count <= 0 ? "disabled" : ""}

                    >

                        섭취하기

                    </button>

                </div>

            `;

        }

    );


    html += `</div>`;


    openPanel(

        "식량 저장고",

        html,

        "inventory"

    );

}


/* =========================================
   11. SETTINGS UI
========================================= */


function openSettings() {

    const settings = getBTS().app.settings;


    const html = `

        <div class="bts-settings-list">


            <div class="bts-setting-item">

                <label>배경 음악 볼륨</label>

                <input

                    type="range"

                    min="0"

                    max="1"

                    step="0.05"

                    value="${settings.musicVolume}"

                    data-ui-setting="musicVolume"

                >

                <span>

                    ${Math.round(settings.musicVolume * 100)}%

                </span>

            </div>


            <div class="bts-setting-item">

                <label>효과음 볼륨</label>

                <input

                    type="range"

                    min="0"

                    max="1"

                    step="0.05"

                    value="${settings.soundVolume}"

                    data-ui-setting="soundVolume"

                >

                <span>

                    ${Math.round(settings.soundVolume * 100)}%

                </span>

            </div>


            <div class="bts-setting-item">

                <label>대화 속도</label>

                <input

                    type="range"

                    min="10"

                    max="100"

                    step="5"

                    value="${settings.textSpeed}"

                    data-ui-setting="textSpeed"

                >

                <span>

                    ${settings.textSpeed}

                </span>

            </div>


            <div class="bts-setting-item">

                <label>모바일 진동</label>

                <button

                    type="button"

                    data-ui-action="toggle-vibration"

                >

                    ${settings.vibration ? "ON" : "OFF"}

                </button>

            </div>


        </div>

    `;


    openPanel(

        "환경 설정",

        html,

        "settings"

    );

}


/* =========================================
   12. MODAL SYSTEM
========================================= */


function openPanel(title, content, type = "default") {

    if (!modal) return;


    modal.dataset.panel = type;


    document.getElementById(

        "uiModalTitle"

    ).textContent = title;


    document.getElementById(

        "uiModalBody"

    ).innerHTML = content;


    modal.hidden = false;


    requestAnimationFrame(() => {

        modal.classList.add("active");

    });

}


function closePanel() {

    if (!modal) return;


    modal.classList.remove("active");


    modal.hidden = true;

    modal.dataset.panel = "";

}


/* =========================================
   13. PAUSE SYSTEM
========================================= */


function showPause() {

    if (!pauseOverlay) return;


    pauseOverlay.hidden = false;

}


function hidePause() {

    if (!pauseOverlay) return;


    pauseOverlay.hidden = true;

}


/* =========================================
   14. ACTION HANDLER
========================================= */


function handleAction(action, button) {

    const game = getGameState();

    const bts = getBTS();


    switch (action) {


        case "inventory":

            openInventory();

            break;


        case "eat": {

            const foodId = button.dataset.foodId;


            const success = game.eat(foodId);


            if (success) {

                openInventory();

                updateHUD();

            }

            break;

        }


        case "sleep":

            game.sleep();

            updateHUD();

            break;


        case "telescope":

            game.openTelescope();

            break;


        case "encyclopedia":

            bts.events.emit("bts:encyclopedia");

            break;


        case "settings":

            openSettings();

            break;


        case "save":

            game.save();

            break;


        case "pause":

            bts.game.pause();

            break;


        case "resume":

            bts.game.resume();

            break;


        case "close-panel":

            closePanel();

            break;


        case "toggle-vibration": {

            const current = bts.app.settings.vibration;


            bts.settings.update(

                "vibration",

                !current

            );


            openSettings();

            break;

        }


        case "return-title":

            closePanel();

            bts.game.pause();

            bts.screen.show("title");

            break;

    }

}


/* =========================================
   15. SETTINGS INPUT HANDLER
========================================= */


function handleSettingChange(event) {

    const input = event.target.closest(

        "[data-ui-setting]"

    );


    if (!input) return;


    const setting = input.dataset.uiSetting;


    const value = Number(input.value);


    getBTS().settings.update(

        setting,

        value

    );


    const output = input.parentElement.querySelector(

        "span"

    );


    if (output) {

        output.textContent =

            setting === "textSpeed"

                ? value

                : Math.round(value * 100) + "%";

    }

}


/* =========================================
   16. EVENT BINDING
========================================= */


function bindUIEvents() {


    /* BUTTON EVENTS */

    root.addEventListener(

        "click",

        event => {

            const button = event.target.closest(

                "[data-ui-action]"

            );


            if (!button) return;


            handleAction(

                button.dataset.uiAction,

                button

            );

        }

    );


    /* SETTINGS */

    root.addEventListener(

        "change",

        handleSettingChange

    );


    /* MODAL BACKGROUND */

    modal.addEventListener(

        "click",

        event => {

            if (event.target === modal) {

                closePanel();

            }

        }

    );


    /* GAME EVENTS */

    const events = getBTS().events;


    events.on("bts:statechange", updateHUD);

    events.on("bts:needsupdate", updateHUD);

    events.on("bts:playerchange", updateHUD);

    events.on("bts:shipchange", updateHUD);

    events.on("bts:foodadded", updateHUD);

    events.on("bts:foodconsumed", updateHUD);

    events.on("bts:celestialdiscovered", updateHUD);

    events.on("bts:chapterchange", updateHUD);

    events.on("bts:staterestored", updateHUD);

    events.on("bts:statereset", updateHUD);


    events.on(

        "bts:pause",

        showPause

    );


    events.on(

        "bts:resume",

        hidePause

    );


    events.on(

        "bts:inventory",

        openInventory

    );


    events.on(

        "bts:settings",

        openSettings

    );


    events.on(

        "bts:escape",

        () => {

            if (modal && !modal.hidden) {

                closePanel();

            } else {

                btsPause();

            }

        }

    );


    events.on(

        "bts:screenchange",

        data => {

            const visible =

                CONFIG.showOnTitle ||

                data.scene !== "title";


            root.classList.toggle(

                "ui-visible",

                visible

            );

        }

    );

}


function btsPause() {

    getBTS().game.pause();

}


/* =========================================
   17. MAIN INITIALIZATION
========================================= */


function init() {

    if (initialized) return;


    if (!window.BTS || !window.GameState) {

        console.error(

            "BTS UI ERROR: Required systems are missing."

        );

        return;

    }


    createUI();


    initialized = true;


    bindUIEvents();


    updateHUD();


    root.classList.toggle(

        "ui-visible",

        CONFIG.showOnTitle ||

        getBTS().app.currentScene !== "title"

    );


    updateTimer();


    console.log(

        "BEYOND THE STARS : UI MANAGER INITIALIZED"

    );

}


function updateTimer() {

    if (updateTimer.interval) {

        clearInterval(updateTimer.interval);

    }


    updateTimer.interval = setInterval(

        () => {

            updatePlaytime();

        },

        CONFIG.updateInterval

    );

}


/* =========================================
   18. PUBLIC API
========================================= */


const BTSUI = {


    init,


    update: updateHUD,


    inventory: openInventory,


    settings: openSettings,


    close: closePanel,


    pause: showPause,


    resume: hidePause,


    get initialized() {

        return initialized;

    }

};


window.BTSUI = BTSUI;


/* =========================================
   19. INITIALIZE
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
   END OF UI MANAGER
========================================= */


})();