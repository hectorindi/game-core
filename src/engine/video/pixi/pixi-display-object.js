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
export default class PixiDisplayObject extends window.hyperion_mixin(PixiProjection.Container2d, PixiContainerObject) {
    constructor(id) {
        super(id);
        PixiDisplayObject.prototype.construct.call(this, id);
    }
    construct(id) {
        this.addFormatter(this.displayObjectFormat);
        this.addInitializer(this.displayObjectInitialize);
    }
    /**
     * @param {@link DisplayContainerProperties} object JSON object from stage or component files
     */
    displayObjectFormat(object) {
        if (object.projection !== undefined) {
            var tempImage = new PixiProjection.Sprite2d(PIXI.Texture.WHITE);
            this.addChild(tempImage);
            tempImage.width = object.projection.width;
            tempImage.height = object.projection.height;
            tempImage.alpha = 0;
            var quad = [
                new PIXI.ObservablePoint(null, null, object.projection.points[0].x, object.projection.points[0].y),
                new PIXI.ObservablePoint(null, null, object.projection.points[1].x, object.projection.points[1].y),
                new PIXI.ObservablePoint(null, null, object.projection.points[2].x, object.projection.points[2].y),
                new PIXI.ObservablePoint(null, null, object.projection.points[3].x, object.projection.points[3].y),
            ];
            this.proj.mapQuad(this, quad);
        }
    }
    
    displayObjectInitialize() {}

    dispose() {
        super.dispose();
        super.destroy({ children: true, texture: false, baseTexture: false });
    }
}
