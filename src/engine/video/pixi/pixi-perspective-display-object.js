/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import * as PixiProjection from 'pixi-projection';
import { PixiContainerObject } from "./pixi-container-object";
/**
 * @classdesc Display Object is the base class for all visual elements
 * @constructs DisplayObject
 * @extends module:Titan.EventHandler
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiPerspectivenDisplayObject extends window.hyperion_mixin(
    PixiProjection.Container2d,
    PixiContainerObject
) {
    constructor(id) {
        super(id);
        PixiPerspectivenDisplayObject.prototype.construct.call(this, id);
    }
    construct(id) {
        this.addFormatter(this.displayObjectFormat);
        this.addInitializer(this.displayObjectInitialize);
    }
    /**
     * @param {@link DisplayContainerProperties} object JSON object from stage or component files
     */
    displayObjectFormat(object) {}
    
    displayObjectInitialize() {}

    dispose() {
        super.dispose();
        super.destroy({ children: true, texture: false, baseTexture: false });
    }
}
