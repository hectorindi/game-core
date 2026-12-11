import { Engine } from "../Engine";
import { Logger } from "../utils/Logger";
import { Event } from "./Event";

export class EventHandler {
    public  id:string
    public  _eventListeners? = [];
    public  class?;

    constructor(id='') {
        this.id = id;
        this._eventListeners = [];
    }

    /**
     *
     * @param {String} type
     * @param {function} listener
     */
    public addEventListener?(type: string, listener): void {
        this._eventListeners.push({ type: type, func: listener });
    }
     /**
     * Removes all instances of event listeners with a matching type and function
     * @param {String} type
     * @param {function} listener
     * @returns {function[]} Returns an array of the functions connected to the event listeners that were removed
     */
    removeEventListener?(type, listener) {
        var spliced = [],
            i = 0,
            current = null;
        if (this._eventListeners === null) {
            //Logger.warn("Listeners array is null object disposed " + this);
            return;
        }
        for (i = 0; i < this._eventListeners.length; i = i + 1) {
            current = this._eventListeners[i];

            if (current.type === type) {
                if (listener === undefined || listener === current.func) {
                    spliced.push(this._eventListeners.splice(i, 1)[0].func);
                    break;
                }
            }
        }

        return spliced;

        /* if (!listener) {
             this.listeners = this.listeners.filter(function(ltnr) {
                 return ltnr.type !== type;
             })
             return;
         }

         this.listeners = this.listeners.filter(function(ltnr) {
             return ltnr.type !== type || (ltnr.type === type && ltnr.func !== listener);
         })*/
    }
    /**
     * Removes all event listeners in the listeners array
     */
    removeAllEventListeners?() {
        if (this._eventListeners !== null) {
            this._eventListeners.length = 0; //Faster than shift
        }
        /*while(this.listeners.length > 0) {
            this.listeners.shift();
        }*/
    }
    /**
     *
     * @param {module:Titan.Event} event
     */
    call?(event) {
        var i = 0;
        if (!this._eventListeners) {
            return;
        }

        for (i = 0; i < this._eventListeners.length; i = i + 1) {
            var listener = this._eventListeners[i];

            if (listener.type === event.type) {
                if (listener.func !== undefined) {
                    listener.func.call(this, event);
                    Engine.getInstance()._eventFunctionCalls += 1;
                    if (this._eventListeners === null) {
                        break;
                    }
                } else {
                    // cant import Utils
                    Logger.warn("listener function not found for event type: " + event.type + " in handler: " + this.id + " - " + this.class);
                }
            }
        }
    }

    audioCall?(event) {
        var i = 0;
        if (!this._eventListeners) {
            return;
        }

        for (i = 0; i < this._eventListeners.length; i = i + 1) {
            var listener = this._eventListeners[i];

            if (listener.type === "audioTrigger") {
                if (listener.func !== undefined) {
                    listener.func.call(this, event);
                    if (this._eventListeners === null) {
                        break;
                    }
                } else {
                    // cant import Utils
                    Logger.warn("listener function not found for event type: " + event.type + " in handler: " + this.id + " - " + this.class);
                }
            }
        }
    }

    dispose() {
        var e = new Event("disposed");
        e.target = this;
        this.call(e);

        this._eventListeners = null;
    }
}