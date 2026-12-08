/* =========================================
   BEYOND THE STARS
   INTERACTION SYSTEM

   Version : 1.0
   STEP    : 11

   Responsibilities:
   - Object Interaction
   - Keyboard Interaction
   - Mobile Touch Interaction
   - Food Storage Interface
   - Sleep Interface
   - Spaceship Console
   - Telescope Connection
   - Interaction Notifications
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const INTERACTION_CONFIG = {

    selector: "[data-interaction], [data-interact]",

    keyboardKey: "e",

    showPrompt: true,

    panelAnimation: 250

};


/* =========================================
   02. INTERACTION MANAGER
========================================= */


const InteractionManager = {


    initialized: false,

    activeTarget: null,

    panel: null,

    previousFocus: null,


    init() {

        if (this.initialized) return;

        this.initialized = true;


        this.createStyles();

        this.createPrompt();

        this.bindPointer();

        this.bindKeyboard();

        this.bindEvents();

        this.bindPanelEvents();


        console.log(

            "BEYOND THE STARS : INTERACTION SYSTEM READY"

        );

    },


/* =========================================
   03. STYLE SYSTEM
========================================= */


    createStyles() {

        if (document.getElementById("interactionStyles")) {
            return;
        }


        const style = document.createElement("style");

        style.id = "interactionStyles";


        style.textContent = `

            .bts-interaction-prompt {

                position: fixed;

                left: 50%;

                bottom: 9%;

                transform: translateX(-50%);

                padding: 12px 22px;

                background: rgba(5, 18, 35, 0.88);

                border: 1px solid rgba(120, 220, 255, 0.45);

                border-radius: 8px;

                color: #dff8ff;

                font-size: 14px;

                letter-spacing: 1px;

                backdrop-filter: blur(12px);

                box-shadow: 0 0 25px rgba(40, 180, 255, 0.12);

                z-index: 9000;

                opacity: 0;

                pointer-events: none;

                transition: opacity .2s ease;

            }


            .bts-interaction-prompt.visible {

                opacity: 1;

            }


            .bts-interaction-key {

                display: inline-block;

                margin-right: 9px;

                padding: 4px 9px;

                border-radius: 4px;

                background: rgba(100, 210, 255, .18);

                border: 1px solid rgba(130, 225, 255, .5);

                color: #8eeaff;

                font-weight: bold;

            }


            .bts-interaction-overlay {

                position: fixed;

                inset: 0;

                display: flex;

                align-items: center;

                justify-content: center;

                padding: 20px;

                background: rgba(1, 7, 17, .76);

                backdrop-filter: blur(9px);

                z-index: 10000;

                opacity: 0;

                transition: opacity .25s ease;

            }


            .bts-interaction-overlay.visible {

                opacity: 1;

            }


            .bts-interaction-panel {

                width: min(460px, 100%);

                max-height: 85vh;

                overflow-y: auto;

                padding: 28px;

                color: #eaf8ff;

                background:

                    linear-gradient(

                        145deg,

                        rgba(15, 35, 58, .98),

                        rgba(5, 15, 30, .99)

                    );

                border: 1px solid rgba(110, 210, 255, .35);

                border-radius: 14px;

                box-shadow:

                    0 20px 70px rgba(0, 0, 0, .55),

                    0 0 35px rgba(50, 170, 255, .12);

                transform: translateY(15px);

                transition: transform .25s ease;

            }


            .bts-interaction-overlay.visible
            .bts-interaction-panel {

                transform: translateY(0);

            }


            .bts-panel-header {

                display: flex;

                justify-content: space-between;

                align-items: center;

                margin-bottom: 22px;

                padding-bottom: 16px;

                border-bottom: 1px solid rgba(140, 210, 255, .15);

            }


            .bts-panel-title {

                margin: 0;

                font-size: 21px;

                font-weight: 600;

                letter-spacing: 1px;

            }


            .bts-panel-close {

                width: 34px;

                height: 34px;

                border: 1px solid rgba(150, 210, 255, .25);

                border-radius: 6px;

                background: rgba(255, 255, 255, .05);

                color: #dff8ff;

                font-size: 20px;

                cursor: pointer;

            }


            .bts-panel-close:hover {

                background: rgba(100, 200, 255, .2);

            }


            .bts-panel-description {

                margin-bottom: 20px;

                color: #9db8ce;

                font-size: 13px;

                line-height: 1.7;

            }


            .bts-food-item {

                display: flex;

                align-items: center;

                justify-content: space-between;

                gap: 12px;

                margin-bottom: 10px;

                padding: 15px;

                background: rgba(255, 255, 255, .045);

                border: 1px solid rgba(130, 200, 255, .12);

                border-radius: 8px;

            }


            .bts-food-name {

                font-size: 14px;

                font-weight: 600;

            }


            .bts-food-description {

                margin-top: 5px;

                color: #8ba6bd;

                font-size: 11px;

                line-height: 1.5;

            }


            .bts-food-count {

                margin-top: 5px;

                color: #8eeaff;

                font-size: 12px;

            }


            .bts-action-button {

                min-width: 85px;

                padding: 10px 15px;

                border: 1px solid rgba(100, 210, 255, .4);

                border-radius: 6px;

                background: rgba(70, 160, 220, .15);

                color: #bcefff;

                cursor: pointer;

                transition: .2s;

            }


            .bts-action-button:hover:not(:disabled) {

                background: rgba(70, 180, 255, .3);

            }


            .bts-action-button:disabled {

                opacity: .35;

                cursor: not-allowed;

            }


            .bts-status-row {

                display: flex;

                justify-content: space-between;

                padding: 12px 0;

                border-bottom: 1px solid rgba(150, 200, 255, .1);

                font-size: 13px;

            }


            .bts-status-value {

                color: #8eeaff;

            }


            .bts-panel-footer {

                margin-top: 22px;

                text-align: center;

                color: #68849b;

                font-size: 11px;

            }


            @media (max-width: 600px) {

                .bts-interaction-prompt {

                    bottom: 14%;

                    font-size: 12px;

                }

                .bts-interaction-panel {

                    padding: 22px 18px;

                }

                .bts-panel-title {

                    font-size: 18px;

                }

            }

        `;


        document.head.appendChild(style);

    },


/* =========================================
   04. INTERACTION PROMPT
========================================= */


    createPrompt() {

        if (document.getElementById("interactionPrompt")) {
            return;
        }


        const prompt = document.createElement("div");

        prompt.id = "interactionPrompt";

        prompt.className = "bts-interaction-prompt";


        document.body.appendChild(prompt);

    },


    showPrompt(target) {

        if (!target) return;


        const prompt = document.getElementById(
            "interactionPrompt"
        );


        if (!prompt) return;


        const label = this.getLabel(target);


        prompt.replaceChildren();


        const key = document.createElement("span");

        key.className = "bts-interaction-key";

        key.textContent = "E";


        const text = document.createElement("span");

        text.textContent = `${label} 상호작용`;


        prompt.append(key, text);

        prompt.classList.add("visible");

    },


    hidePrompt() {

        const prompt = document.getElementById(
            "interactionPrompt"
        );


        if (prompt) {

            prompt.classList.remove("visible");

        }

    },


/* =========================================
   05. TARGET MANAGEMENT
========================================= */


    getType(element) {

        return (

            element.dataset.interaction ||

            element.dataset.interact ||

            ""

        ).toLowerCase().trim().replace(/[_\s]+/g, "-");

    },


    getLabel(element) {

        return (

            element.dataset.interactionLabel ||

            element.dataset.label ||

            element.dataset.interaction ||

            element.dataset.interact ||

            "오브젝트"

        );

    },


    isVisible(element) {

        if (!element || !element.isConnected) {
            return false;
        }


        if (!element.getClientRects().length) {
            return false;
        }


        if (element.closest('[aria-hidden="true"]')) {
            return false;
        }


        const style = getComputedStyle(element);


        return (

            style.display !== "none" &&

            style.visibility !== "hidden"

        );

    },


    setActiveTarget(target) {

        if (target && !this.isVisible(target)) {
            target = null;
        }


        this.activeTarget = target;


        if (target) {

            this.showPrompt(target);

        } else {

            this.hidePrompt();

        }

    },


    findNearestTarget() {

        const targets = Array.from(

            document.querySelectorAll(
                INTERACTION_CONFIG.selector
            )

        ).filter(target => {

            return (

                this.isVisible(target) &&

                !target.disabled

            );

        });


        if (!targets.length) return null;


        const root = document.querySelector("#gameRoot");

        const rect = root
            ? root.getBoundingClientRect()
            : {

                left: 0,

                top: 0,

                width: window.innerWidth,

                height: window.innerHeight

            };


        const centerX = rect.left + rect.width / 2;

        const centerY = rect.top + rect.height / 2;


        let nearest = null;

        let shortestDistance = Infinity;


        targets.forEach(target => {

            const targetRect = target.getBoundingClientRect();


            const x = targetRect.left + targetRect.width / 2;

            const y = targetRect.top + targetRect.height / 2;


            const distance = Math.hypot(

                centerX - x,

                centerY - y

            );


            if (distance < shortestDistance) {

                shortestDistance = distance;

                nearest = target;

            }

        });


        return nearest;

    },


/* =========================================
   06. POINTER INTERACTION
========================================= */


    bindPointer() {


        document.addEventListener(

            "pointerover",

            event => {

                const target = event.target.closest(
                    INTERACTION_CONFIG.selector
                );


                if (!target) return;

                if (!this.isVisible(target)) return;


                this.setActiveTarget(target);

            }

        );


        document.addEventListener(

            "focusin",

            event => {

                const target = event.target.closest(
                    INTERACTION_CONFIG.selector
                );


                if (target) {

                    this.setActiveTarget(target);

                }

            }

        );


        document.addEventListener(

            "click",

            event => {

                const target = event.target.closest(
                    INTERACTION_CONFIG.selector
                );


                if (!target) return;


                event.preventDefault();


                this.setActiveTarget(target);

                this.interact(target);

            }

        );


        document.addEventListener(

            "keydown",

            event => {

                if (

                    event.target.matches(
                        "button, a, input, textarea, select"
                    )

                ) {

                    return;

                }


                const target = event.target.closest(
                    INTERACTION_CONFIG.selector
                );


                if (!target) return;


                if (

                    event.key === "Enter" ||

                    event.key === " "

                ) {

                    event.preventDefault();

                    this.interact(target);

                }

            }

        );

    },


/* =========================================
   07. KEYBOARD INTERACTION
========================================= */


    bindKeyboard() {


        if (

            window.BTS &&

            window.BTS.events

        ) {

            window.BTS.events.on(

                "bts:interact",

                () => {

                    this.interactActiveTarget();

                }

            );

        }

    },


    interactActiveTarget() {

        let target = this.activeTarget;


        if (!this.isVisible(target)) {

            target = this.findNearestTarget();

        }


        if (!target) {

            return false;

        }


        return this.interact(target);

    },


/* =========================================
   08. EVENT CONNECTION
========================================= */


    bindEvents() {


        if (

            !window.BTS ||

            !window.BTS.events

        ) {

            return;

        }


        window.BTS.events.on(

            "bts:screenchange",

            () => {

                this.setActiveTarget(null);

                this.closePanel();

            }

        );


        window.BTS.events.on(

            "bts:escape",

            () => {

                if (this.panel) {

                    this.closePanel();

                }

            }

        );


        window.BTS.events.on(

            "bts:staterestored",

            () => {

                this.refreshPanel();

            }

        );

    },


/* =========================================
   09. INTERACTION ROUTER
========================================= */


    interact(target) {

        if (!target) return false;

        if (!this.isVisible(target)) return false;


        const type = this.getType(target);


        if (!type) return false;


        const data = {

            type,

            label: this.getLabel(target),

            element: target

        };


        if (window.BTS?.effect) {

            window.BTS.effect.vibrate(20);

        }


        if (window.BTS?.events) {

            window.BTS.events.emit(

                "bts:interaction",

                data

            );

        }


        switch (type) {


            /* BED */

            case "bed":

            case "sleep":

            case "bedroom":

            case "침대":

                this.openSleepPanel();

                break;


            /* FOOD STORAGE */

            case "food":

            case "food-storage":

            case "storage":

            case "식품저장고":

            case "식량저장고":

                this.openFoodPanel();

                break;


            /* TELESCOPE */

            case "telescope":

            case "망원경":

                this.openTelescope();

                break;


            /* SPACESHIP CONSOLE */

            case "console":

            case "ship-console":

            case "control-panel":

            case "우주선제어장치":

                this.openShipPanel();

                break;


            /* GENERAL INTERACTION */

            default:

                this.openCustomInteraction(target, type);

                break;

        }


        return true;

    },


/* =========================================
   10. PANEL SYSTEM
========================================= */


    createPanel(title, description = "") {

        this.closePanel();


        this.previousFocus = document.activeElement;


        const overlay = document.createElement("div");

        overlay.className = "bts-interaction-overlay";

        overlay.setAttribute("role", "presentation");


        const panel = document.createElement("section");

        panel.className = "bts-interaction-panel";

        panel.setAttribute("role", "dialog");

        panel.setAttribute("aria-modal", "true");

        panel.setAttribute("aria-label", title);


        const header = document.createElement("header");

        header.className = "bts-panel-header";


        const heading = document.createElement("h2");

        heading.className = "bts-panel-title";

        heading.textContent = title;


        const closeButton = document.createElement("button");

        closeButton.className = "bts-panel-close";

        closeButton.textContent = "×";

        closeButton.setAttribute("aria-label", "닫기");

        closeButton.dataset.panelClose = "true";


        header.append(heading, closeButton);


        const content = document.createElement("div");

        content.className = "bts-panel-content";


        if (description) {

            const paragraph = document.createElement("p");

            paragraph.className = "bts-panel-description";

            paragraph.textContent = description;

            content.appendChild(paragraph);

        }


        const footer = document.createElement("div");

        footer.className = "bts-panel-footer";

        footer.textContent = "BEYOND THE STARS";


        panel.append(header, content, footer);

        overlay.appendChild(panel);


        document.body.appendChild(overlay);


        this.panel = {

            overlay,

            panel,

            content

        };


        requestAnimationFrame(() => {

            overlay.classList.add("visible");

        });


        closeButton.focus();


        if (window.BTS?.events) {

            window.BTS.events.emit(

                "bts:interactionpanelopen",

                { title }

            );

        }


        return content;

    },


    closePanel() {

        if (!this.panel) return;


        const currentPanel = this.panel;


        this.panel = null;


        currentPanel.overlay.classList.remove(
            "visible"
        );


        setTimeout(() => {

            currentPanel.overlay.remove();

        }, INTERACTION_CONFIG.panelAnimation);


        if (

            this.previousFocus &&

            this.previousFocus.isConnected

        ) {

            this.previousFocus.focus();

        }


        if (window.BTS?.events) {

            window.BTS.events.emit(
                "bts:interactionpanelclose"
            );

        }

    },


    bindPanelEvents() {

        document.addEventListener(

            "click",

            event => {

                const closeButton = event.target.closest(
                    "[data-panel-close]"
                );


                if (closeButton) {

                    this.closePanel();

                    return;

                }


                if (

                    this.panel &&

                    event.target === this.panel.overlay

                ) {

                    this.closePanel();

                }


                const foodButton = event.target.closest(
                    "[data-interaction-food]"
                );


                if (foodButton) {

                    const foodId = foodButton.dataset.interactionFood;

                    this.consumeFood(foodId);

                }


                const command = event.target.closest(
                    "[data-interaction-command]"
                );


                if (command) {

                    this.executeCommand(
                        command.dataset.interactionCommand
                    );

                }

            }

        );

    },


/* =========================================
   11. SLEEP INTERFACE
========================================= */


    openSleepPanel() {

        const state = window.GameState;

        if (!state) return;


        const player = state.getPlayer();


        const content = this.createPanel(

            "REST CHAMBER",

            "침실 시스템이 정상적으로 작동하고 있습니다. 충분한 휴식을 취할 수 있습니다."

        );


        this.addStatusRow(

            content,

            "현재 피로도",

            `${Math.round(player.fatigue)}%`

        );


        this.addStatusRow(

            content,

            "현재 체력",

            `${Math.round(player.health)} / ${player.maxHealth}`

        );


        this.addStatusRow(

            content,

            "현재 배고픔",

            `${Math.round(player.hunger)}%`

        );


        const button = this.createButton(

            "수면 시작",

            "sleep"

        );


        content.appendChild(button);


        button.addEventListener(

            "click",

            () => {

                const success = state.sleep();


                if (success) {

                    this.closePanel();

                }

            }

        );

    },


/* =========================================
   12. FOOD STORAGE INTERFACE
========================================= */


    openFoodPanel() {

        const state = window.GameState;

        if (!state) return;


        const content = this.createPanel(

            "FOOD STORAGE",

            "우주선에 보관된 식량입니다. 식품을 선택하면 DEV가 음식을 섭취합니다."

        );


        this.renderFoodList(content);

    },


    renderFoodList(content) {

        const state = window.GameState;


        if (!state) return;


        const storage = state.getFoodStorage();

        const database = state.getFoodDatabase();


        content.replaceChildren();


        Object.entries(database).forEach(

            ([foodId, food]) => {


                const count = storage[foodId] || 0;


                const item = document.createElement("div");

                item.className = "bts-food-item";


                const info = document.createElement("div");


                const name = document.createElement("div");

                name.className = "bts-food-name";

                name.textContent = food.name;


                const description = document.createElement("div");

                description.className = "bts-food-description";

                description.textContent = food.description;


                const quantity = document.createElement("div");

                quantity.className = "bts-food-count";

                quantity.textContent = `보유 수량 : ${count}개`;


                info.append(name, description, quantity);


                const button = this.createButton(

                    "섭취",

                    foodId

                );


                button.dataset.interactionFood = foodId;

                button.disabled = count <= 0;


                item.append(info, button);


                content.appendChild(item);

            }

        );


        const hunger = state.getPlayer().hunger;


        const status = document.createElement("div");

        status.className = "bts-panel-footer";

        status.textContent =

            `현재 배고픔 : ${Math.round(hunger)}%`;


        content.appendChild(status);

    },


    consumeFood(foodId) {

        const state = window.GameState;

        if (!state) return;


        const success = state.eat(foodId);


        if (!success) return;


        if (this.panel) {

            this.renderFoodList(
                this.panel.content
            );

        }

    },


/* =========================================
   13. SPACESHIP CONSOLE
========================================= */


    openShipPanel() {

        const state = window.GameState;

        if (!state) return;


        const ship = state.getShip();


        const content = this.createPanel(

            "SPACESHIP STATUS",

            "우주선의 주요 시스템 상태를 확인합니다."

        );


        this.addStatusRow(

            content,

            "선체 내구도",

            `${Math.round(ship.hull)}%`

        );


        this.addStatusRow(

            content,

            "산소 공급",

            `${Math.round(ship.oxygen)}%`

        );


        this.addStatusRow(

            content,

            "전력",

            `${Math.round(ship.power)}%`

        );


        this.addStatusRow(

            content,

            "연료",

            `${Math.round(ship.fuel)}%`

        );


        Object.entries(ship.systems).forEach(

            ([name, status]) => {


                const names = {

                    lifeSupport: "생명 유지 장치",

                    telescope: "망원경",

                    bedroom: "침실",

                    foodStorage: "식품 저장고"

                };


                this.addStatusRow(

                    content,

                    names[name] || name,

                    status.toUpperCase()

                );

            }

        );

    },


/* =========================================
   14. TELESCOPE CONNECTION
========================================= */


    openTelescope() {

        const state = window.GameState;

        if (!state) return;


        const success = state.openTelescope();


        if (!success) return;


        if (

            document.querySelector(
                '[data-screen="telescope"]'
            )

        ) {

            window.BTS.screen.show("telescope");

        }


        window.BTS.events.emit(

            "bts:interaction:telescope",

            {}

        );

    },


/* =========================================
   15. CUSTOM INTERACTION
========================================= */


    openCustomInteraction(target, type) {

        const title = this.getLabel(target);


        const description =

            target.dataset.description ||

            "이 장치와 상호작용하고 있습니다.";


        const content = this.createPanel(

            title,

            description

        );


        const eventName = target.dataset.event;


        if (eventName && window.BTS?.events) {

            window.BTS.events.emit(

                eventName,

                {

                    type,

                    element: target

                }

            );

        }


        const button = this.createButton(

            "확인",

            "close"

        );


        button.addEventListener(

            "click",

            () => this.closePanel()

        );


        content.appendChild(button);

    },


/* =========================================
   16. COMMON UI FUNCTIONS
========================================= */


    addStatusRow(container, label, value) {

        const row = document.createElement("div");

        row.className = "bts-status-row";


        const name = document.createElement("span");

        name.textContent = label;


        const status = document.createElement("span");

        status.className = "bts-status-value";

        status.textContent = value;


        row.append(name, status);


        container.appendChild(row);

    },


    createButton(text, command) {

        const button = document.createElement("button");

        button.className = "bts-action-button";

        button.textContent = text;

        button.dataset.interactionCommand = command;


        return button;

    },


    executeCommand(command) {

        switch (command) {


            case "close":

                this.closePanel();

                break;


            case "sleep":

                if (window.GameState?.sleep()) {

                    this.closePanel();

                }

                break;


        }

    },


/* =========================================
   17. PANEL REFRESH
========================================= */


    refreshPanel() {

        if (!this.panel) return;


        const title = this.panel.panel.querySelector(
            ".bts-panel-title"
        );


        if (!title) return;


        if (title.textContent === "FOOD STORAGE") {

            this.renderFoodList(
                this.panel.content
            );

        }

    },


/* =========================================
   18. PUBLIC API
========================================= */


    interactById(id) {

        const target = document.getElementById(id);


        if (!target) return false;


        return this.interact(target);

    },


    getActiveTarget() {

        return this.activeTarget;

    },


    getStatus() {

        return {

            initialized: this.initialized,

            activeTarget: this.activeTarget
                ? this.activeTarget.id ||
                  this.getType(this.activeTarget)
                : null,

            panelOpen: Boolean(this.panel)

        };

    }

};


/* =========================================
   19. GLOBAL CONNECTION
========================================= */


window.InteractionManager = InteractionManager;


/* =========================================
   20. INITIALIZATION
========================================= */


document.addEventListener(

    "DOMContentLoaded",

    () => {

        InteractionManager.init();

    }

);


/* =========================================
   END OF INTERACTION SYSTEM
========================================= */


})();