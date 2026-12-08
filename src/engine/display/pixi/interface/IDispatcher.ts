// IDispatcher.ts
import { EventHandler } from "../../../event/EventHandler"; // adjust the relative path

export interface IDispatcher {
    addEventHandler(on: string, handler: EventHandler): void;
    removeEventHandler(on: string, handler: EventHandler): void;
    dispose(): void;
}