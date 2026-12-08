/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { Event } from "../../event/event";
import Titan from "../../../core";
import { BaseParticle } from "./base-particle";
/**
 * @classdesc Particle
 * @constructs Particle
 * @extends module:Titan.BaseParticle
 * @memberOf module:Titan
 * @param {String} id
 */
export class Particle extends BaseParticle {
    constructor(id) {
        super(id);
        Particle.prototype.construct.call(this);
    }

    construct() {
        this.deltaX = 0;
        this.DeltaY = 0;
        this.life = 0;
        this.roatationSpeed = 0;

        this.addFormatter(Particle.prototype.format);
    }
    /**
     * Adds object properties to {@link BaseParticleProperties} properties
     * @param {Object} object
     * @param {Object} initSettings Object containg initialization paramaters
     * @param {Object} deltaSettings Object contating changing paramater ranges
     * @param {Object} deathSettings Object containg details for how the particle should be removed
     */
    format(object) {
        if (object.initSettings !== undefined) {
            this.initSettings = object.initSettings;
        }
        if (object.deltaSettings !== undefined) {
            this.deltaSettings = object.deltaSettings;
        }
        if (object.deathSettings !== undefined) {
            this.deathSettings = object.deathSettings;
        }
    }
    /**
     * Animates this particle using the initialized variables
     * @param {Object} event
     */
    update(event) {
        this.life -= event.elapsed;
        if (this.life >= 0) {
            this.deltaX += this.wind * event.elapsed;
            this.x += this.deltaX * event.elapsed;

            this.deltaY -= this.gravity * event.elapsed;
            this.y += this.deltaY * event.elapsed;

            this.rotation += this.deltaRotation * event.elapsed;

            this.scale.x += this.deltaScaleX * event.elapsed;
            this.scale.y += this.deltaScaleY * event.elapsed;
            this.alpha += this.deltaAlpha * event.elapsed;
            if (this.alpha > 1) {
                this.alpha = 1;
            }
            return true;
        } else {
            return false;
        }
    }
    /**
     * Sets the variable values for this particle
     * @param {Object} emitter
     * @param {Number} x
     * @param {Number} y
     * @param {Number} wind
     * @param {Number} gravity
     */
    init(x, y, wind, gravity) {
        this.x = x;
        this.y = y;
        this.life = Math.round(
            Math.random() * (this.initSettings.lifeRange[1] - this.initSettings.lifeRange[0]) +
                this.initSettings.lifeRange[0]
        );
        if (this.initSettings.uniformScale === true) {
            this.scale.y = this.scale.x =
                Math.random() * (this.initSettings.scaleXRange[1] - this.initSettings.scaleXRange[0]) +
                this.initSettings.scaleXRange[0];
        } else {
            this.scale.x =
                Math.random() * (this.initSettings.scaleXRange[1] - this.initSettings.scaleXRange[0]) +
                this.initSettings.scaleXRange[0];
            this.scale.y =
                Math.random() * (this.initSettings.scaleYRange[1] - this.initSettings.scaleYRange[0]) +
                this.initSettings.scaleYRange[0];
        }
        this.rotation =
            Math.random() * (this.initSettings.rotationRange[1] - this.initSettings.rotationRange[0]) +
            this.initSettings.rotationRange[0];
        this.alpha =
            Math.random() * (this.initSettings.alphaRange[1] - this.initSettings.alphaRange[0]) +
            this.initSettings.alphaRange[0];

        this.deltaAlpha =
            (Math.random() * (this.deltaSettings.deltaAlpha[1] - this.deltaSettings.deltaAlpha[0]) +
                this.deltaSettings.deltaAlpha[0] -
                this.alpha) /
            this.life;

        if (this.deltaSettings.deltaXRange[1] === 0 && this.deltaSettings.deltaXRange[0] === 0) {
            this.deltaX = 0;
        } else {
            this.deltaX =
                (Math.random() * (this.deltaSettings.deltaXRange[1] - this.deltaSettings.deltaXRange[0]) +
                    this.deltaSettings.deltaXRange[0] -
                    this.x) /
                this.life;
        }
        if (this.deltaSettings.deltaYRange[1] === 0 && this.deltaSettings.deltaYRange[0] === 0) {
            this.deltaY = 0;
        } else {
            this.deltaY =
                (Math.random() * (this.deltaSettings.deltaYRange[1] - this.deltaSettings.deltaYRange[0]) +
                    this.deltaSettings.deltaYRange[0] -
                    this.y) /
                this.life;
        }

        if (this.deltaSettings.uniformScale === true) {
            this.deltaScaleY = this.deltaScaleX =
                (Math.random() * (this.deltaSettings.deltaScaleXRange[1] - this.deltaSettings.deltaScaleXRange[0]) +
                    this.deltaSettings.deltaScaleXRange[0] -
                    this.scale.x) /
                this.life;
        } else {
            this.deltaScaleX =
                (Math.random() * (this.deltaSettings.deltaScaleXRange[1] - this.deltaSettings.deltaScaleXRange[0]) +
                    this.deltaSettings.deltaScaleXRange[0] -
                    this.scale.x) /
                this.life;
            this.deltaScaleY =
                (Math.random() * (this.deltaSettings.deltaScaleYRange[1] - this.deltaSettings.deltaScaleYRange[0]) +
                    this.deltaSettings.deltaScaleYRange[0] -
                    this.scale.y) /
                this.life;
        }
        this.deltaRotation =
            Math.random() * (this.deltaSettings.deltaRotationRange[1] - this.deltaSettings.deltaRotationRange[0]) +
            this.deltaSettings.deltaRotationRange[0];

        this.gravity = gravity;
        this.wind = wind;
    }
    /**
     * Calls kill event
     */
    stop() {
        var i, ev, current;

        super.stop();

        for (i = this.children.length - 1; i >= 0; i--) {
            current = this.children[i];
            Titan.engine.removeEventHandler("update", current);
            current.removeEventListener("update", current.onUpdate);
            if (current.dispose !== undefined) {
                current.dispose();
            }
            this.removeChild(current);
        }
    }
    /**
     * Removes the onUpdate event
     */
    dispose() {
        var i, ev, current;

        super.dispose();

        for (i = this.children.length - 1; i >= 0; i--) {
            current = this.children[i];
            if (current.dispose !== undefined) {
                current.dispose();
            }
            Titan.engine.removeEventHandler("update", current);
            current.removeEventListener("update", current.onUpdate);
            this.removeChild(current);
        }

        Titan.engine.removeEventHandler("update", this);
        this.removeEventListener("update", this.onUpdate);
    }
}
