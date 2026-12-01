/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import { PixiContainerObject } from "./pixi-container-object";
import DisplayObject from "./pixi-display-object";
import Utils from "../../utils/utils";
import Titan from "../../../core";
/**
 * @classdesc Rope Object
 * @constructs Bitmap Object
 * @memberOf module:Titan
 */
export default class PixiRopeObject extends DisplayObject {
    constructor(id) {
        super(id, []);
        PixiRopeObject.prototype.construct.call(this, id);
    }
    
    construct() {
        this.imageSet = false;
        this.addFormatter(this.bitmapObjectFormat);
        this.addInitializer(this.bitmapObjectInitialize);
    }
    /**
     * Includes all {@link DisplayContainerProperties}
     * @typedef {Object} BitmapObjectProperties
     * @property {Number} anchorX
     * @property {Number} anchorY
     * @property {Number} tint Hex value to add to the image
     * @property {Number} forceHidden Used for bitmap images that are initialized with no image loaded to stop the default image being shown
     * @property {Point[]} pointsArray
     * @property {Number} numberOfSegments
     * @property {ImageObject} [image]
     * @property {AssetObject} [asset]
     */
    /**
     * Adds {@link BitmapObjectProperties} properties to {@link DisplayContainerProperties} properties
     * @param {...BitmapObjectProperties} object JSON object from stage or component files
     */
    bitmapObjectFormat(object) {
        var image = null;
        if (object.anchorX !== undefined) {
            this.anchor.x = object.anchorX;
        }

        if (object.anchorY !== undefined) {
            this.anchor.y = object.anchorY;
        }

        if (object.tint !== undefined) {
            this.tint = object.tint;
        }

        if (object.forceHidden !== undefined) {
            this.forceHidden = object.forceHidden;
        }

        if (object.pointsArray !== undefined) {
            this.pointsArray = object.pointsArray;
        }

        if (object.numberOfSegments !== undefined) {
            this.numberOfSegments = object.numberOfSegments;
        }

        if (object.image !== undefined) {
            image = Titan.engine.assetManager.getAsset(object.image.id, object.image.group);
            if (image === null) {
                Utils.Logger.warn("image not found id: " + object.image.id + " group: " + object.image.group);
            }
            this.image = image.getTexture();
        } else if (object.asset !== undefined) {
            // multi image sprite sheet
            image = Titan.engine.assetManager.getAsset(object.asset.id, object.asset.group);
            if (image === null) {
                Utils.Logger.warn("image not found id: " + object.asset.id + " group: " + object.asset.group);
            } else {
                image = image.getTextureById(object.asset.sprite);
            }
            this.image = image;
        }
    }
    
    bitmapObjectInitialize() {
        this.points = [];
        if (this.numberOfSegments !== undefined) {
            var segmentWidth = this.image.width / this.numberOfSegments;
            for (var i = 0; i < this.numberOfSegments; i++) {
                this.points.push(new PIXI.Point(i * segmentWidth, 0));
            }
        } else if (this.pointsArray !== undefined) {
            this.pointsArray.forEach((point) => {
                this.points.push(new PIXI.Point(point.x, point.y));
            });
        } else {
            Utils.Logger.error("rope object: " + this.id + " missing segment definitions.");
        }

        this.strip = new PIXI.Mesh.Rope(this.image, this.points);
        this.addChild(this.strip);
    }

    dispose() {
        this.removeChild(this.strip);
        this.strip.destroy();
        super.dispose();
        super.destroy();
    }
}
