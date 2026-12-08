import { Container2d } from "pixi-projection";
import { EventDispatcher } from "../../event/EventDispatcher";
import { IDispatcher } from "./interface/IDispatcher";
import { EventHandler } from "../../event/EventHandler";

export class PixiDisplayObject extends Container2d implements IDispatcher {
  public readonly events = new EventDispatcher();

  constructor(public readonly id: string) {
    super();
    this.construct(id);
  }

  public addEventHandler(type: string, handler: EventHandler): void {
    this.events.addEventListener(type, handler);
  }

  public removeEventHandler(type: string, handler: EventHandler): void {
    this.events.removeEventListener(type, handler);
  }

  protected construct(id: string): void {
    // initialization logic
  }

  public dispose(): void {
    this.events.dispose();
  }
}