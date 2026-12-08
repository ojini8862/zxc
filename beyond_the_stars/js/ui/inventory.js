/* =========================================
   BEYOND THE STARS
   INVENTORY SYSTEM

   Version : 1.0
   STEP    : 13

   Responsibilities:
   - Food Storage
   - Inventory Interface
   - Food Information
   - Food Consumption
   - Real-time Inventory Updates
   - Mobile Support
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    title: "SUPPLY STORAGE",

    subtitle: "SPACESHIP FOOD DATABASE",

    animationDuration: 300

};


let inventoryElement = null;

let initialized = false;

let isOpen = false;


/* =========================================
   02. FOOD ICON DATABASE
========================================= */


const FOOD_ICONS = {

    mealPack: "🍱",

    energyBar: "⚡",

    fruitCup: "🍎"

};


/* =========================================
   03. STYLE INJECTION
========================================= */


function injectStyles() {

    if (document.getElementById("inventoryStyles")) {

        return;

    }


    const style = document.createElement("style");

    style.id = "inventoryStyles";


    style.textContent = `

    .bts-inventory-overlay {

        position: fixed;

        inset: 0;

        z-index: 1000;

        display: flex;

        justify-content: center;

        align-items: center;

        background: rgba(2, 8, 20, .78);

        backdrop-filter: blur(12px);

        opacity: 0;

        visibility: hidden;

        transition: .3s ease;

        padding: 20px;

        box-sizing: border-box;

    }


    .bts-inventory-overlay.active {

        opacity: 1;

        visibility: visible;

    }


    .bts-inventory-panel {

        width: 100%;

        max-width: 850px;

        max-height: 85vh;

        overflow-y: auto;

        background:

            linear-gradient(

                145deg,

                #10243b,

                #081525

            );

        border: 1px solid rgba(125, 210, 255, .3);

        border-radius: 18px;

        padding: 32px;

        box-sizing: border-box;

        color: #edf7ff;

        box-shadow:

            0 25px 80px rgba(0,0,0,.5),

            inset 0 1px rgba(255,255,255,.08);

        transform: translateY(20px);

        transition: .3s ease;

    }


    .bts-inventory-overlay.active

    .bts-inventory-panel {

        transform: translateY(0);

    }


    .inventory-header {

        display: flex;

        justify-content: space-between;

        align-items: center;

        margin-bottom: 30px;

    }


    .inventory-title {

        font-size: 23px;

        letter-spacing: 4px;

        font-weight: 700;

        color: #a4e5ff;

    }


    .inventory-subtitle {

        margin-top: 7px;

        font-size: 10px;

        letter-spacing: 3px;

        color: #7d9bb5;

    }


    .inventory-close {

        width: 38px;

        height: 38px;

        border: 1px solid rgba(255,255,255,.15);

        border-radius: 50%;

        background: rgba(255,255,255,.05);

        color: white;

        font-size: 20px;

        cursor: pointer;

    }


    .inventory-close:hover {

        background: rgba(255,100,120,.2);

        border-color: #ff6478;

    }


    .inventory-summary {

        display: flex;

        justify-content: space-between;

        padding: 16px 20px;

        background: rgba(80,150,210,.08);

        border: 1px solid rgba(120,200,255,.12);

        border-radius: 10px;

        margin-bottom: 25px;

        font-size: 12px;

        color: #a9c6df;

    }


    .inventory-summary strong {

        color: #8ee4ff;

    }


    .inventory-grid {

        display: grid;

        grid-template-columns:

            repeat(3, minmax(0, 1fr));

        gap: 15px;

    }


    .inventory-card {

        position: relative;

        padding: 22px 16px;

        background:

            linear-gradient(

                145deg,

                rgba(36,66,94,.65),

                rgba(13,31,51,.8)

            );

        border: 1px solid rgba(120,190,230,.15);

        border-radius: 13px;

        transition: .25s ease;

    }


    .inventory-card:hover {

        border-color: rgba(100,220,255,.55);

        transform: translateY(-4px);

    }


    .inventory-card.empty {

        opacity: .45;

    }


    .inventory-icon {

        font-size: 38px;

        margin-bottom: 16px;

    }


    .inventory-name {

        font-size: 15px;

        font-weight: 700;

        margin-bottom: 8px;

    }


    .inventory-description {

        min-height: 35px;

        font-size: 11px;

        line-height: 1.6;

        color: #94adc4;

    }


    .inventory-count {

        margin-top: 15px;

        font-size: 12px;

        color: #a9e8ff;

    }


    .inventory-count strong {

        font-size: 19px;

        margin-left: 5px;

    }


    .inventory-effects {

        margin-top: 12px;

        font-size: 10px;

        line-height: 1.8;

        color: #a5c4d9;

    }


    .inventory-eat-button {

        width: 100%;

        margin-top: 17px;

        padding: 11px;

        border: 1px solid rgba(100,220,255,.35);

        border-radius: 7px;

        background: rgba(75,180,230,.12);

        color: #a8eaff;

        font-size: 11px;

        letter-spacing: 2px;

        cursor: pointer;

        transition: .2s ease;

    }


    .inventory-eat-button:hover:not(:disabled) {

        background: rgba(75,180,230,.3);

        color: white;

    }


    .inventory-eat-button:disabled {

        opacity: .3;

        cursor: not-allowed;

    }


    .inventory-footer {

        margin-top: 28px;

        padding-top: 18px;

        border-top: 1px solid rgba(255,255,255,.08);

        text-align: center;

        color: #637f98;

        font-size: 10px;

        letter-spacing: 2px;

    }


    @media(max-width: 650px) {

        .bts-inventory-panel {

            padding: 20px 15px;

            max-height: 90vh;

        }


        .inventory-title {

            font-size: 17px;

            letter-spacing: 2px;

        }


        .inventory-grid {

            grid-template-columns:

                repeat(2, minmax(0, 1fr));

            gap: 10px;

        }


        .inventory-card {

            padding: 15px 11px;

        }


        .inventory-icon {

            font-size: 30px;

        }


        .inventory-name {

            font-size: 13px;

        }


        .inventory-description {

            font-size: 10px;

        }

    }


    @media(max-width: 360px) {

        .inventory-grid {

            grid-template-columns: 1fr;

        }

    }

    `;


    document.head.appendChild(style);

}


/* =========================================
   04. CREATE INVENTORY
========================================= */


function createInventory() {

    if (inventoryElement) return;


    inventoryElement = document.createElement("div");

    inventoryElement.id = "btsInventory";

    inventoryElement.className =

        "bts-inventory-overlay";


    inventoryElement.innerHTML = `

        <div class="bts-inventory-panel">


            <header class="inventory-header">

                <div>

                    <div class="inventory-title">

                        ${CONFIG.title}

                    </div>


                    <div class="inventory-subtitle">

                        ${CONFIG.subtitle}

                    </div>

                </div>


                <button

                    class="inventory-close"

                    data-inventory-action="close"

                    aria-label="Close inventory"

                >

                    ×

                </button>

            </header>


            <div class="inventory-summary">

                <span>

                    AVAILABLE SUPPLIES

                </span>


                <span id="inventoryTotal">

                    TOTAL : 0

                </span>

            </div>


            <div

                class="inventory-grid"

                id="inventoryGrid"

            ></div>


            <footer class="inventory-footer">

                DEV / SPACESHIP STORAGE SYSTEM

            </footer>


        </div>

    `;


    document.body.appendChild(inventoryElement);


    bindInterfaceEvents();

}


/* =========================================
   05. GET GAME DATA
========================================= */


function getGameState() {

    return window.GameState ||

        window.BTS?.state ||

        null;

}


/* =========================================
   06. RENDER INVENTORY
========================================= */


function render() {

    const game = getGameState();

    if (!game) return;


    const storage = game.getFoodStorage();

    const database = game.getFoodDatabase();


    const grid = document.getElementById(

        "inventoryGrid"

    );


    if (!grid) return;


    grid.innerHTML = "";


    let totalItems = 0;


    Object.keys(database).forEach(foodId => {

        const food = database[foodId];

        const count = storage[foodId] || 0;


        totalItems += count;


        const card = document.createElement("div");

        card.className =

            "inventory-card" +

            (count <= 0 ? " empty" : "");


        card.innerHTML = `

            <div class="inventory-icon">

                ${FOOD_ICONS[foodId] || "📦"}

            </div>


            <div class="inventory-name">

                ${food.name}

            </div>


            <div class="inventory-description">

                ${food.description}

            </div>


            <div class="inventory-count">

                QUANTITY

                <strong>${count}</strong>

            </div>


            <div class="inventory-effects">

                ${getFoodEffects(food)}

            </div>


            <button

                class="inventory-eat-button"

                data-inventory-action="eat"

                data-food-id="${foodId}"

                ${count <= 0 ? "disabled" : ""}

            >

                ${count > 0 ? "CONSUME" : "OUT OF STOCK"}

            </button>

        `;


        grid.appendChild(card);

    });


    const totalElement = document.getElementById(

        "inventoryTotal"

    );


    if (totalElement) {

        totalElement.innerHTML =

            `TOTAL : <strong>${totalItems}</strong>`;

    }

}


/* =========================================
   07. FOOD EFFECT INFORMATION
========================================= */


function getFoodEffects(food) {

    const effects = [];


    if (food.hunger < 0) {

        effects.push(

            `포만감 +${Math.abs(food.hunger)}`

        );

    }


    if (food.health > 0) {

        effects.push(

            `체력 +${food.health}`

        );

    }


    if (food.fatigue < 0) {

        effects.push(

            `피로 회복 +${Math.abs(food.fatigue)}`

        );

    }


    return effects.join("<br>");

}


/* =========================================
   08. CONSUME FOOD
========================================= */


function consumeFood(foodId) {

    const game = getGameState();

    if (!game) return;


    const success = game.eat(foodId);


    if (success) {

        render();

        updateStatus();

    }

}


/* =========================================
   09. UPDATE PLAYER STATUS
========================================= */


function updateStatus() {

    if (!window.BTS) return;


    window.BTS.events.emit(

        "bts:inventoryupdated",

        {

            timestamp: Date.now()

        }

    );

}


/* =========================================
   10. OPEN INVENTORY
========================================= */


function open() {

    if (!inventoryElement) return;


    if (window.BTS?.app?.paused) {

        return;

    }


    render();


    inventoryElement.classList.add("active");


    isOpen = true;


    if (window.BTS?.effect) {

        window.BTS.effect.vibrate(20);

    }


    if (window.BTS?.events) {

        window.BTS.events.emit(

            "bts:inventoryopened"

        );

    }

}


/* =========================================
   11. CLOSE INVENTORY
========================================= */


function close() {

    if (!inventoryElement) return;


    inventoryElement.classList.remove("active");


    isOpen = false;


    if (window.BTS?.events) {

        window.BTS.events.emit(

            "bts:inventoryclosed"

        );

    }

}


/* =========================================
   12. TOGGLE INVENTORY
========================================= */


function toggle() {

    if (isOpen) {

        close();

    } else {

        open();

    }

}


/* =========================================
   13. INTERFACE EVENTS
========================================= */


function bindInterfaceEvents() {

    inventoryElement.addEventListener(

        "click",

        event => {

            const button = event.target.closest(

                "[data-inventory-action]"

            );


            if (button) {

                const action =

                    button.dataset.inventoryAction;


                if (action === "close") {

                    close();

                }


                if (action === "eat") {

                    consumeFood(

                        button.dataset.foodId

                    );

                }

                return;

            }


            if (event.target === inventoryElement) {

                close();

            }

        }

    );

}


/* =========================================
   14. GAME EVENT CONNECTION
========================================= */


function bindGameEvents() {

    if (!window.BTS?.events) return;


    /* OPEN INVENTORY */

    BTS.events.on(

        "bts:inventory",

        () => {

            toggle();

        }

    );


    /* FOOD CONSUMED */

    BTS.events.on(

        "bts:foodconsumed",

        () => {

            if (isOpen) render();

        }

    );


    /* FOOD ADDED */

    BTS.events.on(

        "bts:foodadded",

        () => {

            if (isOpen) render();

        }

    );


    /* GAME RESET */

    BTS.events.on(

        "bts:statereset",

        () => {

            if (isOpen) render();

        }

    );


    /* GAME RESTORE */

    BTS.events.on(

        "bts:staterestored",

        () => {

            if (isOpen) render();

        }

    );


    /* ESCAPE KEY */

    BTS.events.on(

        "bts:escape",

        () => {

            if (isOpen) close();

        }

    );

}


/* =========================================
   15. INITIALIZATION
========================================= */


function init() {

    if (initialized) return;


    if (!window.BTS || !getGameState()) {

        console.warn(

            "INVENTORY WAITING FOR GAME SYSTEMS"

        );

        return;

    }


    injectStyles();

    createInventory();

    bindGameEvents();


    initialized = true;


    console.log(

        "BEYOND THE STARS : INVENTORY INITIALIZED"

    );

}


/* =========================================
   16. PUBLIC API
========================================= */


window.BTS_INVENTORY = {


    init,


    open,

    close,

    toggle,


    render,


    isOpen() {

        return isOpen;

    },


    getElement() {

        return inventoryElement;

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

} else {

    init();

}


/* =========================================
   END OF INVENTORY.JS
========================================= */


})();