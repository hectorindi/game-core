/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import { PixiContainerObject } from "./pixi-container-object";
import Titan from "../../../core";
import Utils from "../../utils/utils";
/**
 * @classdesc Graphics Object
 * @constructs GraphicsObject
 * @extends module:Titan.BitmapObject
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiGraphicsObject extends window.hyperion_mixin(PIXI.Graphics, PixiContainerObject) {
    constructor(id) {
        super(id);
        PixiGraphicsObject.prototype.construct.call(this, id);
    }

    construct() {
        this.geometries = [];

        this.addFormatter(PixiGraphicsObject.prototype.graphicsObjectFormat);
    }

    /**
     * Draws shapes from geometry array to a canvas
     */
    createImage() {
        var i, geom;
        for (i = 0; i < this.geometries.length; i = i + 1) {
            geom = this.geometries[i];

            // Change to dyamic colour if using
            if (geom.fillColour !== undefined) {
                if (geom.fillColour.charAt(0) === "@") {
                    geom.fillColour = Utils.Misc.getTintFromCode(geom.fillColour);
                }
            }

            let alpha = 1;
            if(geom.alpha !== undefined) {
                alpha = geom.alpha;
            }

            this.beginFill(geom.fillColour, alpha);
            if (geom.line !== undefined) {
                this.lineStyle(geom.line.width, geom.line.colour, geom.line.alpha);
            }
            //x: number, y: number, radius: number, startAngle: number, endAngle: number, counterclockwise?: boolean | undefined
            if (geom.arc !== undefined) {
                this.arc(
                    geom.arc.x,
                    geom.arc.y,
                    geom.arc.radius,
                    geom.arc.startAngle,
                    geom.arc.endAngle,
                    geom.arc.counterClockwise
                );
            }
            switch (geom.type) {
                case "round-rect":
                    this.drawRoundedRect(geom.x, geom.y, geom.width, geom.height, geom.radius);
                    break;
                case "rect":
                    this.drawRect(geom.x, geom.y, geom.width, geom.height);
                    break;
                case "circle":
                    this.drawCircle(geom.x, geom.y, geom.radius);
                    break;
                case "line":
                    this.moveTo(geom.start.x, geom.start.y);
                    this.lineTo(geom.end.x, geom.end.y);
                    break;
                case "ellipse":
                    if(!geom.fadeLength){
                        this.drawEllipse(geom.x, geom.y, geom.width, geom.height);
                    }else{
                        this.fadeEdgesEllipse(geom);
                    }
                    break;
                case "polygon":
                    this.drawPolygon(geom.path);
                    break;
                case "holes":
                    this.drawHoles(geom);
                    break
                case "quadratic":
                    this.quadraticCurveTo(
                        geom.controlPoint1.x,
                        geom.controlPoint1.y,
                        geom.controlPoint2.x,
                        geom.controlPoint2.y
                    );
                    break;
                default:
                    break;
            }
            this.endFill();
            if(geom.blur){
                const blurFilter = new PIXI.BlurFilter(geom.blur);
                if(!this.filters){
                    this.filters = [];
                }
                this.filters.push(blurFilter);
                const mask = new PIXI.Graphics();
                mask.beginFill(0xffffff);
                mask.drawRoundedRect(geom.x, geom.y, geom.width, geom.height, geom.radius);  // Same size as the frosted window
                mask.endFill();
                this.mask = mask;
            }
            if(geom.noise){
                const noiseFilter = new PIXI.NoiseFilter(geom.noise);
                if(!this.filters){
                    this.filters = [];
                }
                this.filters.push(noiseFilter);
            }
            if(geom.type !== "ellipse" && geom.fadedEdges){
                this.fadeEdges(geom);
            }
        }
    }

    drawHoles(maskInfo){
        this.clear();
        this.beginFill(0xffffff, 1);
        this.drawRect(maskInfo.x, maskInfo.y, maskInfo.width, maskInfo.height);
        this.endFill();

        maskInfo.holes.forEach(hole => {
            this.beginHole();
            this.drawRect(hole.x, hole.y, hole.width, hole.height);
            this.endHole();
        })

    }

    fadeEdges(geom){
        const fadeLength = geom.fadeLength || 10;
        const steps = geom.steps || 10;
        const baseAlpha = geom.alpha !== undefined ? geom.alpha : 1;

        const faded = {
            left: geom.fadedEdges.includes("left"),
            right: geom.fadedEdges.includes("right"),
            top: geom.fadedEdges.includes("top"),
            bottom: geom.fadedEdges.includes("bottom")
        };

        const x = geom.x;
        const y = geom.y;
        const width = geom.width;
        const height = geom.height;

        // LEFT FADE (0 → alpha)
        if (faded.left) {
            for (let i = 0; i < steps; i++) {
                const startX = x - fadeLength + (i * fadeLength) / steps;
                const endX = x - fadeLength + ((i + 1) * fadeLength) / steps;
                const relAlpha = ((i + 1) / steps) * baseAlpha;
                this.beginFill(geom.fillColour, relAlpha);
                this.drawRect(startX, y, endX - startX, height);
                this.endFill();
            }
        }

        // RIGHT FADE (alpha → 0)
        if (faded.right) {
            for (let i = 0; i < steps; i++) {
                const startX = x + width + (i * fadeLength) / steps;
                const endX = x + width + ((i + 1) * fadeLength) / steps;
                const relAlpha = ((steps - i) / steps) * baseAlpha;
                this.beginFill(geom.fillColour, relAlpha);
                this.drawRect(startX, y, endX - startX, height);
                this.endFill();
            }
        }

        // TOP FADE (0 → alpha)
        if (faded.top) {
            for (let i = 0; i < steps; i++) {
                const startY = y - fadeLength + (i * fadeLength) / steps;
                const endY = y - fadeLength + ((i + 1) * fadeLength) / steps;
                const relAlpha = ((i + 1) / steps) * baseAlpha;
                this.beginFill(geom.fillColour, relAlpha);
                this.drawRect(x, startY, width, endY - startY);
                this.endFill();
            }
        }

        // BOTTOM FADE (alpha → 0)
        if (faded.bottom) {
            for (let i = 0; i < steps; i++) {
                const startY = y + height + (i * fadeLength) / steps;
                const endY = y + height + ((i + 1) * fadeLength) / steps;
                const relAlpha = ((steps - i) / steps) * baseAlpha;
                this.beginFill(geom.fillColour, relAlpha);
                this.drawRect(x, startY, width, endY - startY);
                this.endFill();
            }
        }
    }

    fadeEdgesEllipse(geom) {
        const fadeLength = geom.fadeLength || 10;
        const steps = geom.steps || 10;
        const baseAlpha = geom.alpha !== undefined ? geom.alpha : 1;
        const color = geom.fillColour || 0xffffff;

        const cx = geom.x;
        const cy = geom.y;
        const width = geom.width;
        const height = geom.height;

        // The full ellipse (inner region)
        this.beginFill(color, baseAlpha);
        this.drawEllipse(cx, cy, width / 2, height / 2);
        this.endFill();

        // Draw fading rings outward
        for (let i = 0; i < steps; i++) {
            const t = (i + 1) / steps;
            const alpha = baseAlpha * (1 - t); // fade outward
            const rx = (width / 2) + (fadeLength * t);
            const ry = (height / 2) + (fadeLength * t);

            this.beginFill(color, alpha);
            this.drawEllipse(cx, cy, rx, ry);
            this.endFill();
        }
    }

    /**
     * Adds {@link GraphicsObjectProperties} properties to {@link BitmapObjectProperties} properties
     * @param {...GraphicsObjectProperties} object
     */
    graphicsObjectFormat(object) {
        var i = 0;
        if (object.geometry !== undefined) {
            this.clearGeometry();
            this.geometries = [];
            for (i = 0; i < object.geometry.length; i += 1) {
                this.geometries.push(object.geometry[i]);
            }

            this.createImage();
        }
        if (object.tint !== undefined) {
            if (object.tint.charAt(0) === "@") {
                this.tint = Utils.Misc.getTintFromCode(object.tint);
            } else {
                this.tint = object.tint;
            }
        }
    }
    /**
     *
     * @param {...RectangleGeometry | ...CircleGeometry | ...LineGeometry} geometry
     */
    drawGeometry(geometry) {
        this.geometries.push(geometry);
        this.createImage();
    }
    /**
     * Clears all geometry objects
     */
    clearGeometry() {
        this.clear(); // Clear the underlying pixi graphics object.
        this.geometries.length = 0; //Faster than shift
        // No point calling createImage here, it won't do anything.
    }
    /**
     *
     * @param {Number} width
     */
    setWidth(width) {
        this.Width = width;
        this.createImage();
    }
    /**
     *
     * @param {Number} height
     */
    setHeight(height) {
        this.Height = height;
        this.createImage();
    }

    layoutChange(event) {
        let component = Titan.engine.stageFactory.getComponentFromLayout(this, event);
        
        // If layout has new geometry, clear existing graphics data before reformatting
        if (component && component.geometries) {
            this.clearGeometry();
        }
        super.layoutChange(event);
    }

    dispose() {
        super.dispose();
        super.destroy();
    }
}
