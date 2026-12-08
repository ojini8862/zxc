/* =========================================
   BEYOND THE STARS
   NOTIFICATION SYSTEM

   Version : 1.0
   STEP    : SYSTEM

   Responsibilities:
   - Notification Manager
   - Notification Types
   - Notification Queue
   - Auto Dismiss
   - Notification Animation
   - Event Integration
   - Responsive UI
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    maxVisible: 4,

    defaultDuration: 3500,

    animationDuration: 250,

    position: "top-right",

    debugMode: false

};


/* =========================================
   02. NOTIFICATION STATE
========================================= */


const STATE = {

    initialized: false,

    container: null,

    notifications: new Map(),

    pending: [],

    nextId: 0,

    eventBus: null

};


/* =========================================
   03. NOTIFICATION DATABASE
========================================= */


const NOTIFICATION_TYPES = {

    info: {

        title: "INFORMATION",

        icon: "i"

    },


    success: {

        title: "SUCCESS",

        icon: "✓"

    },


    warning: {

        title: "WARNING",

        icon: "!"

    },


    error: {

        title: "ERROR",

        icon: "×"

    }

};


/* =========================================
   04. UTILITY FUNCTIONS
========================================= */


function log(...args) {

    if (!CONFIG.debugMode) return;

    console.log(

        "[BTS NOTIFICATION]",

        ...args

    );

}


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


function normalizeType(type) {

    return NOTIFICATION_TYPES[type]

        ? type

        : "info";

}


/* =========================================
   05. STYLE SYSTEM
========================================= */


function createStyles() {

    if (

        document.getElementById(
            "btsNotificationStyles"
        )

    ) {

        return;

    }


    const style = document.createElement("style");

    style.id = "btsNotificationStyles";


    style.textContent = `


        /* NOTIFICATION CONTAINER */

        .bts-notification-container {

            position: fixed;

            top: 24px;

            right: 24px;

            width: min(360px, calc(100vw - 32px));

            display: flex;

            flex-direction: column;

            gap: 12px;

            z-index: 15000;

            pointer-events: none;

        }


        /* NOTIFICATION ITEM */

        .bts-notification {

            position: relative;

            display: flex;

            align-items: flex-start;

            gap: 13px;

            padding: 16px;

            overflow: hidden;

            background:

                linear-gradient(

                    145deg,

                    rgba(15, 35, 58, .97),

                    rgba(5, 15, 30, .98)

                );

            border: 1px solid rgba(130, 200, 255, .22);

            border-radius: 10px;

            box-shadow:

                0 12px 35px rgba(0, 0, 0, .35),

                0 0 20px rgba(50, 170, 255, .08);

            color: #eaf8ff;

            opacity: 0;

            transform: translateX(25px);

            transition:

                opacity .25s ease,

                transform .25s ease;

            pointer-events: auto;

        }


        /* VISIBLE */

        .bts-notification.visible {

            opacity: 1;

            transform: translateX(0);

        }


        /* EXIT */

        .bts-notification.removing {

            opacity: 0;

            transform: translateX(25px);

        }


        /* ICON */

        .bts-notification-icon {

            flex-shrink: 0;

            width: 30px;

            height: 30px;

            display: flex;

            align-items: center;

            justify-content: center;

            border-radius: 7px;

            font-size: 16px;

            font-weight: bold;

            background: rgba(100, 200, 255, .12);

            color: #8eeaff;

        }


        /* CONTENT */

        .bts-notification-content {

            flex: 1;

            min-width: 0;

        }


        /* TITLE */

        .bts-notification-title {

            margin-bottom: 5px;

            font-size: 11px;

            font-weight: 700;

            letter-spacing: 1.5px;

            color: #8eeaff;

        }


        /* MESSAGE */

        .bts-notification-message {

            font-size: 13px;

            line-height: 1.6;

            color: #c5d8e8;

            overflow-wrap: anywhere;

        }


        /* CLOSE BUTTON */

        .bts-notification-close {

            flex-shrink: 0;

            width: 24px;

            height: 24px;

            padding: 0;

            border: none;

            background: transparent;

            color: #7894aa;

            font-size: 19px;

            cursor: pointer;

        }


        .bts-notification-close:hover {

            color: #ffffff;

        }


        /* PROGRESS BAR */

        .bts-notification-progress {

            position: absolute;

            bottom: 0;

            left: 0;

            height: 2px;

            width: 100%;

            background: rgba(100, 210, 255, .7);

            transform-origin: left;

        }


        .bts-notification.visible
        .bts-notification-progress {

            animation:

                btsNotificationProgress

                var(--notification-duration)

                linear forwards;

        }


        @keyframes btsNotificationProgress {

            from {

                transform: scaleX(1);

            }

            to {

                transform: scaleX(0);

            }

        }


        /* SUCCESS */

        .bts-notification[data-type="success"] {

            border-left: 3px solid #48dba0;

        }


        .bts-notification[data-type="success"]
        .bts-notification-icon {

            color: #48dba0;

            background: rgba(72, 219, 160, .12);

        }


        .bts-notification[data-type="success"]
        .bts-notification-title {

            color: #48dba0;

        }


        /* WARNING */

        .bts-notification[data-type="warning"] {

            border-left: 3px solid #ffc76b;

        }


        .bts-notification[data-type="warning"]
        .bts-notification-icon {

            color: #ffc76b;

            background: rgba(255, 199, 107, .12);

        }


        .bts-notification[data-type="warning"]
        .bts-notification-title {

            color: #ffc76b;

        }


        /* ERROR */

        .bts-notification[data-type="error"] {

            border-left: 3px solid #ff7373;

        }


        .bts-notification[data-type="error"]
        .bts-notification-icon {

            color: #ff7373;

            background: rgba(255, 115, 115, .12);

        }


        .bts-notification[data-type="error"]
        .bts-notification-title {

            color: #ff7373;

        }


        /* MOBILE */

        @media (max-width: 600px) {

            .bts-notification-container {

                top: 12px;

                right: 12px;

                width: calc(100vw - 24px);

            }

            .bts-notification {

                padding: 13px;

            }

        }


        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {

            .bts-notification {

                transition: none;

            }

            .bts-notification-progress {

                animation: none !important;

            }

        }

    `;


    document.head.appendChild(style);

}


/* =========================================
   06. CONTAINER SYSTEM
========================================= */


function createContainer() {

    if (STATE.container) return;


    const container = document.createElement("div");

    container.id = "btsNotificationContainer";

    container.className =

        "bts-notification-container";


    container.setAttribute(

        "aria-label",

        "게임 알림"

    );


    container.setAttribute(

        "aria-live",

        "polite"

    );


    container.setAttribute(

        "aria-relevant",

        "additions"

    );


    document.body.appendChild(container);


    STATE.container = container;

}


/* =========================================
   07. NOTIFICATION CREATION
========================================= */


function createNotification(

    message,

    type = "info",

    duration = CONFIG.defaultDuration

) {


    type = normalizeType(type);


    const settings = NOTIFICATION_TYPES[type];


    const id = ++STATE.nextId;


    /* REMOVE OLDEST NOTIFICATION */

    if (

        STATE.notifications.size >=

        CONFIG.maxVisible

    ) {

        const oldestId =

            STATE.notifications.keys().next().value;


        removeNotification(oldestId);

    }


    /* MAIN ELEMENT */

    const element = document.createElement("div");

    element.className = "bts-notification";

    element.dataset.type = type;


    element.setAttribute(

        "role",

        type === "error" ? "alert" : "status"

    );


    /* ICON */

    const icon = document.createElement("div");

    icon.className = "bts-notification-icon";

    icon.textContent = settings.icon;


    /* CONTENT */

    const content = document.createElement("div");

    content.className = "bts-notification-content";


    /* TITLE */

    const title = document.createElement("div");

    title.className = "bts-notification-title";

    title.textContent = settings.title;


    /* MESSAGE */

    const text = document.createElement("div");

    text.className = "bts-notification-message";

    text.textContent = String(message);


    content.append(title, text);


    /* CLOSE BUTTON */

    const closeButton = document.createElement("button");

    closeButton.className = "bts-notification-close";

    closeButton.textContent = "×";

    closeButton.setAttribute(

        "aria-label",

        "알림 닫기"

    );


    closeButton.addEventListener(

        "click",

        () => removeNotification(id)

    );


    /* PROGRESS */

    const progress = document.createElement("div");

    progress.className = "bts-notification-progress";


    element.style.setProperty(

        "--notification-duration",

        `${duration}ms`

    );


    element.append(

        icon,

        content,

        closeButton,

        progress

    );


    STATE.container.appendChild(element);


    const notification = {

        id,

        message,

        type,

        element,

        timer: null,

        createdAt: Date.now()

    };


    STATE.notifications.set(id, notification);


    /* SHOW ANIMATION */

    requestAnimationFrame(() => {

        element.classList.add("visible");

    });


    /* AUTO REMOVE */

    if (duration > 0) {

        notification.timer = setTimeout(

            () => {

                removeNotification(id);

            },

            duration

        );

    } else {

        progress.style.display = "none";

    }


    emit("bts:notification:show", {

        id,

        message,

        type,

        duration

    });


    log("NOTIFICATION CREATED", notification);


    return id;

}


/* =========================================
   08. NOTIFICATION REMOVAL
========================================= */


function removeNotification(id) {

    const notification =

        STATE.notifications.get(id);


    if (!notification) return false;


    clearTimeout(notification.timer);


    const element = notification.element;


    STATE.notifications.delete(id);


    element.classList.remove("visible");

    element.classList.add("removing");


    setTimeout(

        () => {

            element.remove();

        },

        CONFIG.animationDuration

    );


    emit("bts:notification:hide", {

        id,

        type: notification.type

    });


    return true;

}


/* =========================================
   09. NOTIFICATION MANAGER
========================================= */


const NotificationManager = {


    init() {

        if (STATE.initialized) {

            connectBTS();

            return;

        }


        if (!document.body) {

            return;

        }


        STATE.initialized = true;


        createStyles();

        createContainer();


        connectBTS();


        /* PROCESS PENDING NOTIFICATIONS */

        const pending = STATE.pending.splice(0);


        pending.forEach(item => {

            this.notify(

                item.message,

                item.type,

                item.duration

            );

        });


        log("NOTIFICATION SYSTEM INITIALIZED");

        emit("bts:notification:ready");

    },


    notify(

        message,

        type = "info",

        duration = CONFIG.defaultDuration

    ) {

        if (message === undefined || message === null) {

            return false;

        }


        if (!STATE.initialized) {

            STATE.pending.push({

                message,

                type,

                duration

            });


            this.init();


            return true;

        }


        return createNotification(

            message,

            type,

            Math.max(0, Number(duration) || 0)

        );

    },


    info(message, duration) {

        return this.notify(

            message,

            "info",

            duration

        );

    },


    success(message, duration) {

        return this.notify(

            message,

            "success",

            duration

        );

    },


    warning(message, duration) {

        return this.notify(

            message,

            "warning",

            duration

        );

    },


    error(message, duration) {

        return this.notify(

            message,

            "error",

            duration

        );

    },


    remove(id) {

        return removeNotification(id);

    },


    clear() {

        const ids = [

            ...STATE.notifications.keys()

        ];


        ids.forEach(id => {

            removeNotification(id);

        });

    },


    getActive() {

        return Array.from(

            STATE.notifications.values()

        ).map(item => ({

            id: item.id,

            message: item.message,

            type: item.type,

            createdAt: item.createdAt

        }));

    },


    getStatus() {

        return {

            initialized: STATE.initialized,

            activeCount: STATE.notifications.size,

            maxVisible: CONFIG.maxVisible

        };

    }

};


/* =========================================
   10. BTS EVENT CONNECTION
========================================= */


function connectBTS() {

    if (!window.BTS) return;


    /* PRESERVE EXISTING UI API */

    window.BTS.ui = window.BTS.ui || {};


    /* CONNECT NOTIFICATION API */

    window.BTS.ui.notify =

        NotificationManager.notify.bind(

            NotificationManager

        );


    window.BTS.ui.notification =

        NotificationManager;


    /* EVENT BUS */

    const events = window.BTS.events;


    if (

        !events ||

        typeof events.on !== "function" ||

        STATE.eventBus === events

    ) {

        return;

    }


    STATE.eventBus = events;


    /* EXTERNAL NOTIFICATION EVENT */

    events.on(

        "bts:notify",

        data => {

            if (!data) return;


            NotificationManager.notify(

                data.message,

                data.type || "info",

                data.duration

            );

        }

    );

}


/* =========================================
   11. PUBLIC API
========================================= */


window.NotificationSystem =

    NotificationManager;


/* =========================================
   12. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            NotificationManager.init();

        },

        { once: true }

    );

} else {

    NotificationManager.init();

}


/* =========================================
   END OF NOTIFICATION SYSTEM
========================================= */


})();