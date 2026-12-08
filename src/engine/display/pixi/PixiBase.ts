import { Container2d } from "pixi-projection";
import { IDispatcher } from "./interface/IDispatcher";
import { EventDispatcher } from "../../event/EventDispatcher";
import { EventHandler } from "../../event/EventHandler";

export abstract class PixiBase extends Container2d implements IDispatcher {
    public readonly events = new EventDispatcher();

    addEventHandler(on: string, handler: EventHandler) { this.events.addEventHandler(on, handler); }
    removeEventHandler(on: string, handler: EventHandler) { return this.events.removeEventHandler(on, handler); }
    dispose() { this.events.dispose(); this.destroy({ children: true }); }
}