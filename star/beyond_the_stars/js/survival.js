/* =========================================
   BEYOND THE STARS
   SURVIVAL SYSTEM

   Version : 1.0
   STEP    : 13

   Features:
   - Health System
   - Hunger System
   - Fatigue System
   - Food Inventory
   - Food Consumption
   - Food Storage
   - Sleep System
   - Health Recovery
   - Survival Warning
   - Save / Load Integration
   - Survival HUD
========================================= */


(() => {


/* =========================================
   01. SURVIVAL CONFIGURATION
========================================= */


const SURVIVAL_CONFIG = {

    maxHealth: 100,

    maxHunger: 100,

    maxFatigue: 100,


    hungerDrainPerMinute: 3.2,

    fatigueGainPerMinute: 2.8,


    starvingHealthLossPerMinute: 3.5,

    exhaustedHealthLossPerMinute: 1.5,


    tickInterval: 250,


    sleepDuration: 8,

    sleepHungerCost: 4,

    sleepHealthRecovery: 8,


    warningHunger: 25,

    warningFatigue: 80

};


/* =========================================
   02. FOOD DATABASE
========================================= */


const FOOD_DATABASE = {


    ration: {

        id: "ration",

        name: "우주 식량",

        description: "장시간 탐사에 적합한 기본 식량.",

        hunger: 45,

        health: 0,

        fatigue: 0,

        icon: "🥫"

    },


    energy_bar: {

        id: "energy_bar",

        name: "에너지바",

        description: "간편하게 에너지를 보충한다.",

        hunger: 25,

        health: 0,

        fatigue: -5,

        icon: "🍫"

    },


    fruit: {

        id: "fruit",

        name: "합성 과일",

        description: "영양소가 풍부한 인공 재배 과일.",

        hunger: 18,

        health: 4,

        fatigue: 0,

        icon: "🍎"

    },


    meal: {

        id: "meal",

        name: "특수 영양식",

        description: "체력과 포만감을 동시에 회복한다.",

        hunger: 65,

        health: 12,

        fatigue: -8,

        icon: "🍱"

    }

};


/* =========================================
   03. DEFAULT INVENTORY
========================================= */


const DEFAULT_INVENTORY = {

    ration: 3,

    energy_bar: 2,

    fruit: 2,

    meal: 1

};


/* =========================================
   04. SURVIVAL STATE
========================================= */


const SurvivalState = {

    health: 100,

    hunger: 100,

    fatigue: 10,


    inventory: {

        ...DEFAULT_INVENTORY

    },


    active: false,

    sleeping: false,

    gameOver: false,


    sleepRemaining: 0,

    previousPlayerEnabled: false,


    lastWarning: {

        hunger: false,

        fatigue: false

    }

};


/* =========================================
   05. SURVIVAL MANAGER
========================================= */


const SurvivalManager = {


    initialized: false,

    timer: null,

    lastTickAt: null,


    hud: null,

    storagePanel: null,

    sleepOverlay: null,


    storageContent: null,


    /* =====================================
       INITIALIZATION
    ===================================== */


    init() {


        if (this.initialized) return;


        if (!window.BTS) {

            console.error(

                "SURVIVAL SYSTEM: BTS not found."

            );

            return;

        }


        this.initialized = true;


        this.injectStyles();


        this.createHUD();


        this.createStoragePanel();


        this.createSleepOverlay();


        this.bindEvents();


        this.bindUI();


        this.updateUI();


        console.log(

            "BEYOND THE STARS : SURVIVAL SYSTEM READY"

        );

    },


    /* =====================================
       06. CSS INJECTION
    ===================================== */


    injectStyles() {


        const style = document.createElement("style");

        style.id = "survivalStyles";


        style.textContent = `


        /* SURVIVAL HUD */


        #survivalHUD {

            position: fixed;

            top: 22px;

            left: 22px;

            width: 250px;

            padding: 18px;

            z-index: 500;

            color: #e7f5ff;

            background: rgba(5, 18, 35, .88);

            border: 1px solid rgba(111, 205, 255, .28);

            border-radius: 12px;

            backdrop-filter: blur(15px);

            box-shadow:

                0 8px 35px rgba(0,0,0,.35),

                inset 0 0 20px rgba(70,160,255,.05);

            font-family: Arial, sans-serif;

            display: none;

        }


        .survival-header {

            display: flex;

            justify-content: space-between;

            align-items: center;

            margin-bottom: 17px;

        }


        .survival-title {

            font-size: 12px;

            letter-spacing: 3px;

            color: #83dfff;

            font-weight: bold;

        }


        .survival-status {

            font-size: 9px;

            color: #76e9b2;

            letter-spacing: 1px;

        }


        .survival-stat {

            margin-bottom: 15px;

        }


        .survival-stat:last-of-type {

            margin-bottom: 5px;

        }


        .survival-stat-header {

            display: flex;

            justify-content: space-between;

            font-size: 11px;

            margin-bottom: 7px;

        }


        .survival-stat-name {

            color: #b6d8eb;

            letter-spacing: 1px;

        }


        .survival-stat-value {

            color: #ffffff;

            font-weight: bold;

        }


        .survival-bar {

            width: 100%;

            height: 5px;

            overflow: hidden;

            background: rgba(255,255,255,.1);

            border-radius: 10px;

        }


        .survival-bar-fill {

            height: 100%;

            width: 100%;

            border-radius: 10px;

            transition: width .3s ease;

        }


        .health-fill {

            background: linear-gradient(

                90deg,

                #ff536b,

                #ff8792

            );

        }


        .hunger-fill {

            background: linear-gradient(

                90deg,

                #ffae42,

                #ffe18c

            );

        }


        .fatigue-fill {

            background: linear-gradient(

                90deg,

                #65a8ff,

                #9bcaff

            );

        }


        .survival-footer {

            margin-top: 16px;

            padding-top: 13px;

            border-top: 1px solid rgba(255,255,255,.1);

        }


        .survival-storage-button {

            width: 100%;

            padding: 10px;

            color: #aeeaff;

            background: rgba(65,150,220,.12);

            border: 1px solid rgba(100,190,255,.3);

            border-radius: 6px;

            cursor: pointer;

            font-size: 11px;

            letter-spacing: 1px;

        }


        .survival-storage-button:hover {

            background: rgba(65,150,220,.3);

        }


        /* STORAGE PANEL */


        #survivalStorage {

            position: fixed;

            inset: 0;

            z-index: 1000;

            display: none;

            justify-content: center;

            align-items: center;

            background: rgba(0,0,0,.7);

            backdrop-filter: blur(8px);

        }


        .storage-window {

            width: min(430px, 90vw);

            max-height: 85vh;

            overflow-y: auto;

            padding: 25px;

            color: white;

            background: linear-gradient(

                145deg,

                #102b46,

                #071526

            );

            border: 1px solid rgba(120,210,255,.35);

            border-radius: 14px;

            box-shadow: 0 20px 70px rgba(0,0,0,.5);

        }


        .storage-header {

            display: flex;

            justify-content: space-between;

            align-items: center;

            margin-bottom: 10px;

        }


        .storage-header h2 {

            margin: 0;

            color: #a5e8ff;

            font-size: 18px;

            letter-spacing: 2px;

        }


        .storage-description {

            color: #8daec6;

            font-size: 11px;

            margin-bottom: 22px;

        }


        .storage-close {

            color: #a8cce2;

            background: transparent;

            border: none;

            font-size: 24px;

            cursor: pointer;

        }


        .food-item {

            display: flex;

            align-items: center;

            gap: 12px;

            padding: 13px;

            margin-bottom: 9px;

            background: rgba(255,255,255,.045);

            border: 1px solid rgba(130,200,255,.13);

            border-radius: 8px;

        }


        .food-icon {

            font-size: 27px;

        }


        .food-information {

            flex: 1;

            min-width: 0;

        }


        .food-name {

            font-size: 13px;

            font-weight: bold;

            color: #d7f2ff;

        }


        .food-description {

            margin-top: 5px;

            color: #8daec6;

            font-size: 10px;

            line-height: 1.5;

        }


        .food-count {

            color: #8ee3ff;

            font-size: 11px;

            margin-top: 5px;

        }


        .food-eat-button {

            padding: 9px 13px;

            color: #d8f6ff;

            background: rgba(50,150,210,.25);

            border: 1px solid rgba(100,200,255,.35);

            border-radius: 5px;

            cursor: pointer;

            font-size: 11px;

        }


        .food-eat-button:disabled {

            opacity: .3;

            cursor: not-allowed;

        }


        /* SLEEP OVERLAY */


        #survivalSleep {

            position: fixed;

            inset: 0;

            z-index: 1100;

            display: none;

            justify-content: center;

            align-items: center;

            flex-direction: column;

            color: #c9edff;

            background: rgba(2,8,20,.96);

            font-family: Arial, sans-serif;

        }


        .sleep-icon {

            font-size: 55px;

            margin-bottom: 25px;

            animation: sleepPulse 2s infinite;

        }


        .sleep-title {

            font-size: 20px;

            letter-spacing: 5px;

        }


        .sleep-description {

            margin-top: 15px;

            color: #719bb9;

            font-size: 12px;

        }


        .sleep-countdown {

            margin-top: 25px;

            color: #8ce5ff;

            font-size: 30px;

        }


        @keyframes sleepPulse {

            0%, 100% {

                opacity: .6;

                transform: scale(1);

            }

            50% {

                opacity: 1;

                transform: scale(1.1);

            }

        }


        @media(max-width:600px) {


            #survivalHUD {

                top: 12px;

                left: 12px;

                width: 190px;

                padding: 12px;

            }


            .survival-title {

                font-size: 10px;

            }


            .survival-stat-header {

                font-size: 9px;

            }


            .storage-window {

                padding: 18px;

            }

        }


        `;


        document.head.appendChild(style);

    },


    /* =====================================
       07. CREATE SURVIVAL HUD
    ===================================== */


    createHUD() {


        if (document.querySelector("#survivalHUD")) {

            this.hud = document.querySelector(

                "#survivalHUD"

            );

            return;

        }


        const hud = document.createElement("section");


        hud.id = "survivalHUD";


        hud.innerHTML = `


            <div class="survival-header">

                <span class="survival-title">

                    DEV / VITALS

                </span>


                <span class="survival-status">

                    ● ONLINE

                </span>

            </div>


            <div class="survival-stat">

                <div class="survival-stat-header">

                    <span class="survival-stat-name">

                        HEALTH

                    </span>

                    <span

                        class="survival-stat-value"

                        data-stat-value="health"

                    >

                        100 / 100

                    </span>

                </div>


                <div class="survival-bar">

                    <div

                        class="survival-bar-fill health-fill"

                        data-stat-bar="health"

                    ></div>

                </div>

            </div>


            <div class="survival-stat">

                <div class="survival-stat-header">

                    <span class="survival-stat-name">

                        HUNGER

                    </span>

                    <span

                        class="survival-stat-value"

                        data-stat-value="hunger"

                    >

                        100%

                    </span>

                </div>


                <div class="survival-bar">

                    <div

                        class="survival-bar-fill hunger-fill"

                        data-stat-bar="hunger"

                    ></div>

                </div>

            </div>


            <div class="survival-stat">

                <div class="survival-stat-header">

                    <span class="survival-stat-name">

                        FATIGUE

                    </span>

                    <span

                        class="survival-stat-value"

                        data-stat-value="fatigue"

                    >

                        10%

                    </span>

                </div>


                <div class="survival-bar">

                    <div

                        class="survival-bar-fill fatigue-fill"

                        data-stat-bar="fatigue"

                    ></div>

                </div>

            </div>


            <div class="survival-footer">

                <button

                    class="survival-storage-button"

                    data-survival-action="open-storage"

                >

                    ◈ FOOD STORAGE

                </button>

            </div>


        `;


        document.body.appendChild(hud);


        this.hud = hud;

    },


    /* =====================================
       08. CREATE FOOD STORAGE
    ===================================== */


    createStoragePanel() {


        const panel = document.createElement("div");


        panel.id = "survivalStorage";


        panel.innerHTML = `


            <div class="storage-window">


                <div class="storage-header">

                    <h2>FOOD STORAGE</h2>


                    <button

                        class="storage-close"

                        data-survival-action="close-storage"

                    >

                        ×

                    </button>

                </div>


                <div class="storage-description">

                    우주선 식품 저장고 / 보유 식량 관리

                </div>


                <div id="foodStorageContent"></div>


            </div>

        `;


        document.body.appendChild(panel);


        this.storagePanel = panel;


        this.storageContent = panel.querySelector(

            "#foodStorageContent"

        );

    },


    /* =====================================
       09. CREATE SLEEP OVERLAY
    ===================================== */


    createSleepOverlay() {


        const overlay = document.createElement("div");


        overlay.id = "survivalSleep";


        overlay.innerHTML = `


            <div class="sleep-icon">

                ✦

            </div>


            <div class="sleep-title">

                SLEEP MODE

            </div>


            <div class="sleep-description">

                DEV의 휴식 시간이 진행 중입니다.

            </div>


            <div

                class="sleep-countdown"

                id="sleepCountdown"

            >

                8

            </div>


        `;


        document.body.appendChild(overlay);


        this.sleepOverlay = overlay;

    },


    /* =====================================
       10. EVENT BINDING
    ===================================== */


    bindEvents() {


        BTS.events.on(

            "bts:start",

            () => this.activate()

        );


        BTS.events.on(

            "bts:newgame",

            () => {

                this.reset();

                this.activate();

            }

        );


        BTS.events.on(

            "bts:reset",

            () => this.reset()

        );


        BTS.events.on(

            "bts:pause",

            () => this.stopLoop()

        );


        BTS.events.on(

            "bts:resume",

            () => {

                if (SurvivalState.active) {

                    this.startLoop();

                }

            }

        );


        BTS.events.on(

            "bts:windowhidden",

            () => this.stopLoop()

        );


        BTS.events.on(

            "bts:windowvisible",

            () => {

                if (

                    SurvivalState.active &&

                    !BTS.app.paused

                ) {

                    this.startLoop();

                }

            }

        );


        BTS.events.on(

            "bts:playerinteract",

            data => this.handleInteraction(data)

        );


        BTS.events.on(

            "bts:save",

            () => this.save()

        );


        BTS.events.on(

            "bts:loaded",

            data => {

                if (data.gameData?.survival) {

                    this.restore(

                        data.gameData.survival

                    );

                }

            }

        );


        BTS.events.on(

            "bts:continue",

            () => {


                const saved = BTS.save.read();


                if (!saved) {

                    BTS.ui.notify(

                        "저장된 게임이 없습니다.",

                        "error"

                    );

                    return;

                }


                this.restore(

                    saved.gameData?.survival

                );


                this.activate();

            }

        );

    },


    /* =====================================
       11. UI EVENT BINDING
    ===================================== */


    bindUI() {


        document.addEventListener(

            "click",

            event => {


                const button = event.target.closest(

                    "[data-survival-action]"

                );


                if (!button) return;


                const action =

                    button.dataset.survivalAction;


                switch (action) {


                    case "open-storage":

                        this.openStorage();

                        break;


                    case "close-storage":

                        this.closeStorage();

                        break;


                    case "sleep":

                        this.sleep();

                        break;

                }

            }

        );


        document.addEventListener(

            "click",

            event => {


                const button = event.target.closest(

                    "[data-survival-eat]"

                );


                if (!button) return;


                this.eat(

                    button.dataset.survivalEat

                );

            }

        );


    },


    /* =====================================
       12. ACTIVATE SURVIVAL
    ===================================== */


    activate() {


        SurvivalState.active = true;


        SurvivalState.gameOver = false;


        this.hud.style.display = "block";


        this.startLoop();


        this.updateUI();


        this.emitChange();

    },


    /* =====================================
       13. RESET SURVIVAL
    ===================================== */


    reset() {


        this.stopLoop();


        SurvivalState.health = 100;

        SurvivalState.hunger = 100;

        SurvivalState.fatigue = 10;


        SurvivalState.inventory = {

            ...DEFAULT_INVENTORY

        };


        SurvivalState.active = false;

        SurvivalState.sleeping = false;

        SurvivalState.gameOver = false;


        SurvivalState.sleepRemaining = 0;


        SurvivalState.lastWarning = {

            hunger: false,

            fatigue: false

        };


        this.closeStorage();


        this.sleepOverlay.style.display = "none";


        this.hud.style.display = "none";


        this.updateUI();


        this.emitChange();

    },


    /* =====================================
       14. START TIMER
    ===================================== */


    startLoop() {


        if (this.timer) return;


        if (!SurvivalState.active) return;


        this.lastTickAt = Date.now();


        this.timer = setInterval(

            () => this.tick(),

            SURVIVAL_CONFIG.tickInterval

        );

    },


    /* =====================================
       15. STOP TIMER
    ===================================== */


    stopLoop() {


        if (this.timer) {

            clearInterval(this.timer);

            this.timer = null;

        }


        this.lastTickAt = null;

    },


    /* =====================================
       16. SURVIVAL TICK
    ===================================== */


    tick() {


        if (!SurvivalState.active) return;


        if (BTS.app.paused) return;


        const now = Date.now();


        let delta = (

            now - this.lastTickAt

        ) / 1000;


        this.lastTickAt = now;


        delta = Math.min(delta, 2);


        if (delta <= 0) return;


        if (SurvivalState.sleeping) {

            this.updateSleep(delta);

            return;

        }


        this.updateHunger(delta);


        this.updateFatigue(delta);


        this.updateHealth(delta);


        this.checkWarnings();


        this.updateUI();


        this.emitChange();


    },


    /* =====================================
       17. HUNGER SYSTEM
    ===================================== */


    updateHunger(delta) {


        SurvivalState.hunger -=

            (

                SURVIVAL_CONFIG.hungerDrainPerMinute *

                delta / 60

            );


        SurvivalState.hunger = Math.max(

            0,

            SurvivalState.hunger

        );

    },


    /* =====================================
       18. FATIGUE SYSTEM
    ===================================== */


    updateFatigue(delta) {


        SurvivalState.fatigue +=

            (

                SURVIVAL_CONFIG.fatigueGainPerMinute *

                delta / 60

            );


        SurvivalState.fatigue = Math.min(

            100,

            SurvivalState.fatigue

        );

    },


    /* =====================================
       19. HEALTH SYSTEM
    ===================================== */


    updateHealth(delta) {


        let damage = 0;


        if (SurvivalState.hunger <= 0) {


            damage +=

                SURVIVAL_CONFIG.starvingHealthLossPerMinute *

                delta / 60;

        }


        if (SurvivalState.fatigue >= 100) {


            damage +=

                SURVIVAL_CONFIG.exhaustedHealthLossPerMinute *

                delta / 60;

        }


        if (damage > 0) {


            SurvivalState.health -= damage;


            SurvivalState.health = Math.max(

                0,

                SurvivalState.health

            );


            if (SurvivalState.health <= 0) {

                this.gameOver();

            }

        }

    },


    /* =====================================
       20. WARNING SYSTEM
    ===================================== */


    checkWarnings() {


        if (

            SurvivalState.hunger <=

            SURVIVAL_CONFIG.warningHunger

        ) {


            if (!SurvivalState.lastWarning.hunger) {


                SurvivalState.lastWarning.hunger = true;


                BTS.ui.notify(

                    "경고: DEV의 영양 상태가 위험합니다.",

                    "warning"

                );


                BTS.events.emit(

                    "bts:survivalwarning",

                    {

                        type: "hunger"

                    }

                );

            }

        }

        else {

            SurvivalState.lastWarning.hunger = false;

        }


        if (

            SurvivalState.fatigue >=

            SURVIVAL_CONFIG.warningFatigue

        ) {


            if (!SurvivalState.lastWarning.fatigue) {


                SurvivalState.lastWarning.fatigue = true;


                BTS.ui.notify(

                    "경고: DEV의 피로도가 위험합니다.",

                    "warning"

                );


                BTS.events.emit(

                    "bts:survivalwarning",

                    {

                        type: "fatigue"

                    }

                );

            }

        }

        else {

            SurvivalState.lastWarning.fatigue = false;

        }

    },


    /* =====================================
       21. FOOD CONSUMPTION
    ===================================== */


    eat(foodId) {


        if (!SurvivalState.active) return false;


        if (SurvivalState.sleeping) return false;


        if (SurvivalState.gameOver) return false;


        const food = FOOD_DATABASE[foodId];


        if (!food) return false;


        if (SurvivalState.inventory[foodId] <= 0) {


            BTS.ui.notify(

                "해당 식량의 재고가 없습니다.",

                "error"

            );


            return false;

        }


        SurvivalState.inventory[foodId]--;


        SurvivalState.hunger = Math.min(

            SURVIVAL_CONFIG.maxHunger,

            SurvivalState.hunger + food.hunger

        );


        SurvivalState.health = Math.min(

            SURVIVAL_CONFIG.maxHealth,

            SurvivalState.health + food.health

        );


        SurvivalState.fatigue = Math.max(

            0,

            SurvivalState.fatigue + food.fatigue

        );


        this.updateUI();


        this.renderStorage();


        this.emitChange();


        BTS.events.emit(

            "bts:foodeaten",

            {

                foodId,

                food,

                state: this.getState()

            }

        );


        BTS.ui.notify(

            `${food.name}을(를) 섭취했습니다.`,

            "success"

        );


        return true;

    },


    /* =====================================
       22. ADD FOOD
    ===================================== */


    addFood(foodId, amount = 1) {


        if (!FOOD_DATABASE[foodId]) return false;


        if (!Number.isInteger(amount) || amount <= 0) {

            return false;

        }


        SurvivalState.inventory[foodId] += amount;


        this.renderStorage();


        this.emitChange();


        BTS.ui.notify(

            `${FOOD_DATABASE[foodId].name} ${amount}개 획득`,

            "success"

        );


        return true;

    },


    /* =====================================
       23. OPEN STORAGE
    ===================================== */


    openStorage() {


        if (!SurvivalState.active) return;


        if (SurvivalState.sleeping) return;


        this.renderStorage();


        this.storagePanel.style.display = "flex";


        BTS.events.emit(

            "bts:storagopen"

        );

    },


    /* =====================================
       24. CLOSE STORAGE
    ===================================== */


    closeStorage() {


        if (!this.storagePanel) return;


        this.storagePanel.style.display = "none";

    },


    /* =====================================
       25. RENDER FOOD STORAGE
    ===================================== */


    renderStorage() {


        if (!this.storageContent) return;


        this.storageContent.innerHTML = "";


        Object.values(FOOD_DATABASE).forEach(food => {


            const count =

                SurvivalState.inventory[food.id] || 0;


            const item = document.createElement("div");


            item.className = "food-item";


            const icon = document.createElement("div");

            icon.className = "food-icon";

            icon.textContent = food.icon;


            const information = document.createElement("div");

            information.className = "food-information";


            const name = document.createElement("div");

            name.className = "food-name";

            name.textContent = food.name;


            const description = document.createElement("div");

            description.className = "food-description";

            description.textContent = food.description;


            const stock = document.createElement("div");

            stock.className = "food-count";

            stock.textContent = `보유 수량: ${count}개`;


            information.appendChild(name);

            information.appendChild(description);

            information.appendChild(stock);


            const button = document.createElement("button");

            button.className = "food-eat-button";

            button.textContent = "섭취";


            button.dataset.survivalEat = food.id;


            button.disabled = count <= 0;


            item.appendChild(icon);

            item.appendChild(information);

            item.appendChild(button);


            this.storageContent.appendChild(item);

        });

    },


    /* =====================================
       26. SLEEP SYSTEM
    ===================================== */


    sleep() {


        if (!SurvivalState.active) return false;


        if (SurvivalState.sleeping) return false;


        if (SurvivalState.gameOver) return false;


        SurvivalState.sleeping = true;


        SurvivalState.sleepRemaining =

            SURVIVAL_CONFIG.sleepDuration;


        SurvivalState.previousPlayerEnabled =

            BTS.player

                ? BTS.player.getState().enabled

                : false;


        if (BTS.player) {

            BTS.player.disable();

        }


        this.closeStorage();


        this.sleepOverlay.style.display = "flex";


        BTS.events.emit(

            "bts:sleepstart"

        );


        this.startLoop();


        return true;

    },


    /* =====================================
       27. SLEEP UPDATE
    ===================================== */


    updateSleep(delta) {


        const duration =

            SURVIVAL_CONFIG.sleepDuration;


        SurvivalState.sleepRemaining -= delta;


        const recoveryPerSecond =

            100 / duration;


        SurvivalState.fatigue = Math.max(

            0,

            SurvivalState.fatigue -

            recoveryPerSecond * delta

        );


        SurvivalState.hunger = Math.max(

            0,

            SurvivalState.hunger -

            (

                SURVIVAL_CONFIG.sleepHungerCost /

                duration

            ) * delta

        );


        const countdown = document.querySelector(

            "#sleepCountdown"

        );


        if (countdown) {


            countdown.textContent = Math.max(

                0,

                Math.ceil(

                    SurvivalState.sleepRemaining

                )

            );

        }


        if (SurvivalState.sleepRemaining <= 0) {


            this.finishSleep();

        }


        this.updateUI();


        this.emitChange();

    },


    /* =====================================
       28. FINISH SLEEP
    ===================================== */


    finishSleep() {


        SurvivalState.sleeping = false;


        SurvivalState.sleepRemaining = 0;


        SurvivalState.fatigue = 0;


        SurvivalState.health = Math.min(

            SURVIVAL_CONFIG.maxHealth,

            SurvivalState.health +

            SURVIVAL_CONFIG.sleepHealthRecovery

        );


        this.sleepOverlay.style.display = "none";


        if (

            BTS.player &&

            SurvivalState.previousPlayerEnabled

        ) {

            BTS.player.enable();

        }


        this.updateUI();


        this.emitChange();


        BTS.events.emit(

            "bts:sleepcomplete",

            this.getState()

        );


        BTS.ui.notify(

            "휴식이 완료되었습니다. 피로도가 회복되었습니다.",

            "success"

        );

    },


    /* =====================================
       29. OBJECT INTERACTION
    ===================================== */


    handleInteraction(data) {


        if (!data || !data.target) return;


        const target = data.target;


        const type = target.dataset.interactable;


        if (

            type === "bed" ||

            type === "bedroom"

        ) {


            this.sleep();


        }


        if (

            type === "food-storage" ||

            type === "pantry" ||

            type === "fridge"

        ) {


            this.openStorage();

        }


        if (type === "food") {


            const foodId = target.dataset.foodId;


            if (foodId) {

                this.eat(foodId);

            }

        }

    },


    /* =====================================
       30. GAME OVER
    ===================================== */


    gameOver() {


        if (SurvivalState.gameOver) return;


        SurvivalState.gameOver = true;


        SurvivalState.active = false;


        this.stopLoop();


        if (BTS.player) {

            BTS.player.disable();

        }


        BTS.ui.notify(

            "DEV의 생명 유지 시스템이 정지했습니다.",

            "error",

            5000

        );


        BTS.events.emit(

            "bts:survivalgameover",

            this.getState()

        );


    },


    /* =====================================
       31. UPDATE HUD
    ===================================== */


    updateUI() {


        if (!this.hud) return;


        const stats = {

            health: SurvivalState.health,

            hunger: SurvivalState.hunger,

            fatigue: SurvivalState.fatigue

        };


        Object.entries(stats).forEach(

            ([name, value]) => {


                const bar = this.hud.querySelector(

                    `[data-stat-bar="${name}"]`

                );


                const text = this.hud.querySelector(

                    `[data-stat-value="${name}"]`

                );


                if (!bar || !text) return;


                const percentage = Math.max(

                    0,

                    Math.min(100, value)

                );


                bar.style.width =

                    `${percentage}%`;


                if (name === "health") {

                    text.textContent =

                        `${Math.ceil(value)} / 100`;

                }

                else {

                    text.textContent =

                        `${Math.ceil(value)}%`;

                }

            }

        );

    },


    /* =====================================
       32. SAVE DATA
    ===================================== */


    serialize() {


        return {

            health: SurvivalState.health,

            hunger: SurvivalState.hunger,

            fatigue: SurvivalState.fatigue,


            inventory: {

                ...SurvivalState.inventory

            }

        };

    },


    /* =====================================
       33. SAVE SYSTEM
    ===================================== */


    save() {


        try {


            let existingGameData = {};


            const raw = localStorage.getItem(

                BTS.config.saveKey

            );


            if (raw) {


                const parsed = JSON.parse(raw);


                existingGameData =

                    parsed.gameData || {};

            }


            return BTS.save.write({

                ...existingGameData,

                survival: this.serialize()

            });


        }

        catch (error) {


            console.error(

                "SURVIVAL SAVE ERROR",

                error

            );


            return false;

        }

    },


    /* =====================================
       34. RESTORE DATA
    ===================================== */


    restore(data) {


        if (!data) return false;


        SurvivalState.health = Math.max(

            0,

            Math.min(

                100,

                Number(data.health) || 0

            )

        );


        SurvivalState.hunger = Math.max(

            0,

            Math.min(

                100,

                Number(data.hunger) || 0

            )

        );


        SurvivalState.fatigue = Math.max(

            0,

            Math.min(

                100,

                Number(data.fatigue) || 0

            )

        );


        if (data.inventory) {


            Object.keys(FOOD_DATABASE).forEach(id => {


                const amount = Number(

                    data.inventory[id]

                );


                SurvivalState.inventory[id] =

                    Number.isInteger(amount)

                        ? Math.max(0, amount)

                        : 0;

            });

        }


        SurvivalState.sleeping = false;


        SurvivalState.gameOver =

            SurvivalState.health <= 0;


        this.updateUI();


        this.emitChange();


        return true;

    },


    /* =====================================
       35. GET CURRENT STATE
    ===================================== */


    getState() {


        return {

            health: SurvivalState.health,

            hunger: SurvivalState.hunger,

            fatigue: SurvivalState.fatigue,


            inventory: {

                ...SurvivalState.inventory

            },


            active: SurvivalState.active,

            sleeping: SurvivalState.sleeping,

            gameOver: SurvivalState.gameOver

        };

    },


    /* =====================================
       36. EVENT EMITTER
    ===================================== */


    emitChange() {


        BTS.events.emit(

            "bts:survivalchange",

            this.getState()

        );

    }

};


/* =========================================
   37. GLOBAL SURVIVAL API
========================================= */


window.SurvivalManager = SurvivalManager;


BTS.survival = {


    getState: () =>

        SurvivalManager.getState(),


    eat: foodId =>

        SurvivalManager.eat(foodId),


    addFood: (foodId, amount) =>

        SurvivalManager.addFood(foodId, amount),


    sleep: () =>

        SurvivalManager.sleep(),


    openStorage: () =>

        SurvivalManager.openStorage(),


    save: () =>

        SurvivalManager.save(),


    restore: data =>

        SurvivalManager.restore(data)

};


/* =========================================
   38. INITIALIZE
========================================= */


if (document.readyState === "loading") {


    document.addEventListener(

        "DOMContentLoaded",

        () => SurvivalManager.init()

    );


}

else {


    SurvivalManager.init();

}


/* =========================================
   END OF SURVIVAL.JS
========================================= */


})();