/* =========================================
   BEYOND THE STARS
   EVENT SYSTEM

   Version : 1.0
   STEP    : CORE SYSTEM

   Responsibilities:
   - Event Registration
   - Event Dispatching
   - Event Removal
   - One-Time Events
   - Event Priority
   - Error Handling
   - Event Monitoring
   - Global BTS Integration
========================================= */


(() => {

"use strict";


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    debugMode: false,

    maxListeners: 100

};


/* =========================================
   02. EVENT STORAGE
========================================= */


const EVENTS = new Map();


let listenerId = 0;


/* =========================================
   03. UTILITY FUNCTIONS
========================================= */


function validateEventName(eventName) {

    return (

        typeof eventName === "string" &&

        eventName.trim().length > 0

    );

}


function validateCallback(callback) {

    return typeof callback === "function";

}


function log(...args) {

    if (!CONFIG.debugMode) return;


    console.log(

        "[BTS EVENT SYSTEM]",

        ...args

    );

}


function getListeners(eventName) {

    if (!EVENTS.has(eventName)) {

        EVENTS.set(eventName, []);

    }


    return EVENTS.get(eventName);

}


/* =========================================
   04. EVENT REGISTRATION
========================================= */


function registerEvent(

    eventName,

    callback,

    priority = 0,

    once = false

) {

    if (!validateEventName(eventName)) {

        console.warn(

            "[BTS] Invalid event name:",

            eventName

        );

        return null;

    }


    if (!validateCallback(callback)) {

        console.warn(

            "[BTS] Invalid event callback:",

            eventName

        );

        return null;

    }


    const listeners = getListeners(eventName);


    if (listeners.length >= CONFIG.maxListeners) {

        console.warn(

            "[BTS] Maximum listeners reached:",

            eventName

        );

        return null;

    }


    const entry = {

        id: ++listenerId,

        callback,

        priority: Number.isFinite(Number(priority))
            ? Number(priority)
            : 0,

        once,

        active: true

    };


    listeners.push(entry);


    /* HIGHER PRIORITY EXECUTES FIRST */


    listeners.sort(

        (a, b) => b.priority - a.priority

    );


    log(

        "EVENT REGISTERED:",

        eventName,

        entry.id

    );


    return entry.id;

}


/* =========================================
   05. EVENT REMOVAL
========================================= */


function removeEntry(eventName, entry) {

    if (!entry) return false;


    const listeners = EVENTS.get(eventName);


    if (!listeners) return false;


    entry.active = false;


    const index = listeners.indexOf(entry);


    if (index !== -1) {

        listeners.splice(index, 1);

    }


    if (listeners.length === 0) {

        EVENTS.delete(eventName);

    }


    return true;

}


/* =========================================
   06. EVENT MANAGER
========================================= */


const EventManager = {


    /* ---------- REGISTER ---------- */


    on(eventName, callback, priority = 0) {

        return registerEvent(

            eventName,

            callback,

            priority,

            false

        );

    },


    /* ---------- ONE TIME EVENT ---------- */


    once(eventName, callback, priority = 0) {

        return registerEvent(

            eventName,

            callback,

            priority,

            true

        );

    },


    /* ---------- REMOVE ---------- */


    off(eventName, reference) {

        if (!validateEventName(eventName)) {

            return false;

        }


        const listeners = EVENTS.get(eventName);


        if (!listeners) return false;


        /* REMOVE ALL LISTENERS OF EVENT */


        if (reference === undefined) {

            listeners.forEach(

                entry => {

                    entry.active = false;

                }

            );


            EVENTS.delete(eventName);

            return true;

        }


        let removed = false;


        const targets = [...listeners];


        targets.forEach(entry => {

            if (

                entry.id === reference ||

                entry.callback === reference

            ) {

                removeEntry(eventName, entry);

                removed = true;

            }

        });


        return removed;

    },


    /* ---------- DISPATCH EVENT ---------- */


    emit(eventName, data = {}) {

        if (!validateEventName(eventName)) {

            return false;

        }


        const listeners = EVENTS.get(eventName);


        if (!listeners || listeners.length === 0) {

            return false;

        }


        /* CREATE EXECUTION SNAPSHOT */


        const queue = [...listeners];


        let executed = 0;


        for (const entry of queue) {


            if (!entry.active) continue;


            /* REMOVE ONCE BEFORE EXECUTION */


            if (entry.once) {

                removeEntry(

                    eventName,

                    entry

                );

            }


            try {

                entry.callback(data);

                executed++;


            } catch (error) {

                console.error(

                    `[BTS] Event error: ${eventName}`,

                    error

                );

            }

        }


        log(

            "EVENT EMITTED:",

            eventName,

            "EXECUTED:",

            executed

        );


        return executed > 0;

    },


    /* ---------- CLEAR EVENTS ---------- */


    clear(eventName) {

        if (eventName === undefined) {

            EVENTS.forEach(listeners => {

                listeners.forEach(entry => {

                    entry.active = false;

                });

            });


            EVENTS.clear();


            log("ALL EVENTS CLEARED");


            return true;

        }


        if (!validateEventName(eventName)) {

            return false;

        }


        const listeners = EVENTS.get(eventName);


        if (!listeners) return false;


        listeners.forEach(entry => {

            entry.active = false;

        });


        EVENTS.delete(eventName);


        return true;

    },


    /* ---------- EVENT INFORMATION ---------- */


    has(eventName) {

        return EVENTS.has(eventName);

    },


    listenerCount(eventName) {

        if (eventName === undefined) {

            let total = 0;


            EVENTS.forEach(listeners => {

                total += listeners.length;

            });


            return total;

        }


        return EVENTS.get(eventName)?.length || 0;

    },


    eventNames() {

        return Array.from(EVENTS.keys());

    },


    getListeners(eventName) {

        return (

            EVENTS.get(eventName) || []

        ).map(entry => ({

            id: entry.id,

            priority: entry.priority,

            once: entry.once

        }));

    },


    /* ---------- REMOVE ALL ---------- */


    removeAllListeners(eventName) {

        return this.clear(eventName);

    },


    /* ---------- SYSTEM STATUS ---------- */


    getStats() {

        return {

            totalEvents: EVENTS.size,

            totalListeners: this.listenerCount(),

            eventNames: this.eventNames()

        };

    }

};


/* =========================================
   07. GLOBAL BTS CONNECTION
========================================= */


/*
    Preserve existing BTS systems.

    Never overwrite the existing BTS object.
*/


window.BTS = window.BTS || {};


window.BTS.events = EventManager;


/* GLOBAL ACCESS */


window.BTSEventSystem = EventManager;


/* =========================================
   08. INITIALIZATION
========================================= */


log("EVENT SYSTEM INITIALIZED");


/* =========================================
   END OF EVENT SYSTEM
========================================= */


})();