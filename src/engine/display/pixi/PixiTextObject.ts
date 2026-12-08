/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import { OutlineFilter } from '@pixi/filter-outline';
import { PixiContainerObject } from "./PixiContainerObject ";
import { IDispatcher } from "./interface/IDispatcher";
import { EventDispatcher } from "../../event/EventDispatcher";
import { EventHandler } from "../../event/EventHandler";
/**
 * @classdesc Display Object is the base class for all visual elements
 * @constructs DisplayObject
 * @extends module:Titan.EventHandler
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiTextObject extends PIXI.Text implements IDispatcher {
    public readonly events = new EventDispatcher();

    constructor(id) {
        super(id);
        this.construct(id);
    }

    construct(id) {

    }
    public dispose(): void {
        this.events.dispose();
    }

    public addEventHandler(type: string, handler: EventHandler): void {
        this.events.addEventListener(type, handler);
    }

    public removeEventHandler(type: string, handler: EventHandler): void {
        this.events.removeEventListener(type, handler);
    }
}
