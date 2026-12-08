import { IDispatcher } from "../display/pixi/interface/IDispatcher";
import { EventHandler } from "./EventHandler";

export class EventDispatcher extends EventHandler implements IDispatcher{

    public handlers = new Map<string, Set<EventHandler>>();

    constructor() {
        super();
    }
    /**
     *
     * @param {String} on Event type
     * @param {Object} handler Scope
     */
    addEventHandler<T = unknown>(on: string, handler: EventHandler): void {
        let eventHandlers = this.handlers.get(on);
        if (!eventHandlers) {
            eventHandlers = new Set();
            this.handlers.set(on, eventHandlers);
        }

        eventHandlers.add(handler);
    }

    /**
     *
     * @param {String} on Event type
     * @param {Object} handler Scope
     * @returns {Object[] | Object | null} Array of scopes (objects with the matching event handler). If handler not undefined, the scope that was removed will be returned (returns null if handler scope not found)
     */
    removeEventHandler(on, handler) {
        if (!this.handlers.has(on)) {
            return;
        }

        var handlerSet = this.handlers.get(on);

        handlerSet.delete(handler);

        if (handlerSet.size === 0) {
            this.handlers.delete(on);
        }
    }
}