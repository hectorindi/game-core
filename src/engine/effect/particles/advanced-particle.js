/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import utils from "../../utils/utils";
import { Particle } from "./particle";

/**
 * Clone of a standard Titan particle with acceleration, damping and tint-per-particle
 */
export class AdvancedParticle extends Particle {
    constructor(id) {
        super(id);
        this.deltaX = 0;
        this.deltaY = 0;
        this.life = 0;
        this.maxLife = 10;
        this.maxAlpha = 1;
        this.startAlpha = 0;
        this.roatationSpeed = 0;
        this.acceleration = { x: 0, y: 0 };
        this.fadeIn = 0;
        this.fadeOut = 0;
    }

    /**
     * Animates this particle using the initialized variables
     * @param {Object} event
     */
    update(event) {
        var deltaTime = event.elapsed / 1000;

        this.life -= event.elapsed;
        if (this.life < 0) {
            return false;
        }

        var lifeDelta = (this.maxLife - this.life) / this.maxLife;
        this.deltaX += this.acceleration.x * deltaTime;
        this.deltaY += this.acceleration.y * deltaTime;

        this.x += this.deltaX * deltaTime;
        this.y += this.deltaY * deltaTime;

        this.rotation += this.deltaRotation * deltaTime;

        this.scale.x += this.deltaScaleX * deltaTime;
        this.scale.y += this.deltaScaleY * deltaTime;

        this.deltaX *= 1 - (this.dampX * deltaTime);
        this.deltaY *= 1 - (this.dampY * deltaTime);

        if (lifeDelta < this.fadeIn) {
            this.alpha = (lifeDelta / this.fadeIn) * this.maxAlpha;
        }

        if (lifeDelta > 1 - this.fadeOut) {
            let dt = (lifeDelta - (1 - this.fadeOut)) / (this.fadeOut);
            this.alpha = ((1 - dt) + (dt * this.deltaAlpha)) * this.maxAlpha;
        }

        if (this.alpha > 1) {
            this.alpha = 1;
        }

        if(this.deltaSettings.deltaTint !== undefined) {
            const end = utils.Misc.hexStringToRGB(this.deltaSettings.deltaTint);
            const start = this.initTint !== undefined ? utils.Misc.hexStringToRGB(this.initTint): end;
            for (let i = 0; i < this.children.length; i++) {

                const r = start.r + ((end.r - start.r) * lifeDelta);
                const g = start.g + ((end.g - start.g) * lifeDelta);
                const b = start.b + ((end.b - start.b) * lifeDelta);

                this.children[i].tint = utils.Misc.rgbToHexString(r, g, b);
            }
        }

        return true;
    }

    /**
     * Sets the variable values for this particle
     * @param {Number} x
     * @param {Number} y
     * @param {Number} wind
     * @param {Number} gravity
     * @param {Number} elapsed
     */
    init(x, y, wind, gravity, elapsed) {
        super.init(x, y, wind, gravity);

        this.maxLife = this.life;

        this.deltaScaleX *= 1000;
        this.deltaScaleY *= 1000;

        if (this.initSettings.acceleration !== undefined) {
            this.acceleration.x = wind + (Math.random() * (this.initSettings.acceleration.x[1] - this.initSettings.acceleration.x[0]) +
                this.initSettings.acceleration.x[0])
            this.acceleration.y = gravity + (Math.random() * (this.initSettings.acceleration.y[1] - this.initSettings.acceleration.y[0]) +
                this.initSettings.acceleration.y[0])
        }
        if (this.initSettings.damp !== undefined) {
            this.dampX =
                (Math.random() * (this.initSettings.damp.x[1] - this.initSettings.damp.x[0]) +
                    this.initSettings.damp.x[0])
            this.dampY =
                (Math.random() * (this.initSettings.damp.y[1] - this.initSettings.damp.y[0]) +
                    this.initSettings.damp.y[0])
        } else {
            this.dampX = 0;
            this.dampY = 0;
        }

        if (this.initSettings.maxAlpha !== undefined) {
            this.maxAlpha = this.initSettings.maxAlpha;
        }

        if (this.initSettings.fadeIn !== undefined) {
            this.fadeIn = this.initSettings.fadeIn;
        }

        if (this.initSettings.fadeOut !== undefined) {
            this.fadeOut = this.initSettings.fadeOut;
        }

        if (this.initSettings.tints !== undefined && this.initSettings.tints.length > 0) {
            const randomTintIndex = Math.floor(Math.random() * this.initSettings.tints.length);
            const randomTint = this.initSettings.tints[randomTintIndex];
            for (let i = 0; i < this.children.length; i++) {
                this.children[i].tint = randomTint;
            }
            this.initTint = randomTint;
        }

        if (this.initSettings.velocity !== undefined) {
            this.deltaX =
                (Math.random() * (this.initSettings.velocity.x[1] - this.initSettings.velocity.x[0]) +
                    this.initSettings.velocity.x[0])
            this.deltaY =
                (Math.random() * (this.initSettings.velocity.y[1] - this.initSettings.velocity.y[0]) +
                    this.initSettings.velocity.y[0])
        }

        // We calculate alpha differently:
        this.deltaAlpha =
            Math.random() * (this.deltaSettings.deltaAlpha[1] - this.deltaSettings.deltaAlpha[0]) +
            this.deltaSettings.deltaAlpha[0]

        this.startAlpha = this.alpha;

        this.update({elapsed: elapsed});
    }
}
