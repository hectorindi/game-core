/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { EventHandler } from "../../event/event-handler";
import { Event } from "../../event/event";
import { TweenTarget } from "./tween-target";
import Easing from "./easing";
import Utils from "../../utils/utils";
import Titan from "../../../core";

/**
 * @classdesc Tween
 * @constructs Tween
 * @extends module:Titan.EventHandler
 * @memberOf module:Titan
 * @param {Object[]} targets
 * @param {Object[]} properties Contains each property to be changed along with their start and end values (If start value is set to null the tween with using the current value as the start point)
 * Example: {"x" : {start : 15, end : 100), "y" : {start : null, end : 100)...}
 * @param {Number} duration Milliseconds
 * @param {String | function} easingfunc [Functions]{@link module:Titan.Easing}. Alternatively, a different function can be passed through
 * @param {Number} [startDelay] Milliseconds
 * @param {Number} [overshoot]
 * @param {Number} [amplitude]
 * @param {Number} [period]
 *
 */
export class Tween extends EventHandler {
    constructor(targets, properties, duration, easingfunc, yoyo, startDelay, overshoot, amplitude, period, loop) {
        super();
        if (duration === 0) {
            Utils.Logger.error("Tween Note created duration set to 0");
            return null;
        }
        var i, target;
        this.swappedProperties = false;

        if (typeof easingfunc === "string") {
            this.easing = Easing[easingfunc];
        } else if (typeof easingfunc === "function") {
            this.easing = easingfunc;
        }

        if (this.easing === undefined) {
            Utils.Logger.error("unrecognized easing function");
            return null;
        }

        this.yoyo = yoyo;
        this.loop = loop;

        this.easeFunction = this.ease;
        this.duration = duration;

        this.elapsed = 0;
        this.overshoot = overshoot === null ? undefined : overshoot;
        this.amplitude = amplitude === null ? undefined : amplitude;
        this.period = period === null ? undefined : period;

        this.targets = [];
        for (target in targets) {
            var targetobj = new TweenTarget();
            targetobj.setProperties(targets[target], properties);
            this.targets.push(targetobj);
        }
        this.properties = JSON.parse(JSON.stringify(properties)); //deep copy

        if (this.targets.length === 1) {
            this.target = this.targets[0];
            this.easeFunction = this.easeSingle;
        } else {
            this.target = null;
            this.easeFunction = this.easeMultiple;
        }

        this.running = false;
        this.paused = false;

        this.addEventListener("update", this.onUpdate);

        if (!startDelay) {
            this.start();
        } else {
            this.delayTimer = new Utils.Timer(startDelay, 1);
            this.delayTimer.addEventListener("complete", () => {
                this.delayTimer.removeEventListener("complete");
                this.start();
                this.delayTimer = null;
            });
            this.delayTimer.start();
        }
    }

    addTarget(target) {
        var targetobj = new TweenTarget();
        targetobj.setProperties(target, this.properties);
        if (this.swappedProperties) {
            targetobj.swapProperties();
        }
        this.targets.push(targetobj);
        if (this.targets.length === 1) {
            this.target = this.targets[0];
            this.easeFunction = this.easeSingle;
        } else {
            this.target = null;
            this.easeFunction = this.easeMultiple;
        }
        return targetobj;
    }

    removeTarget(target) {
        var i,
            targetlength = this.targets.length;
        for (i = 0; i < targetlength; i += 1) {
            if (target === this.targets[i].object) {
                this.targets.splice(i, 1);
                i = targetlength;
            }
        }
    }

    start() {
        var e = new Event("start");
        e.target = this;
        this.call(e);

        this.running = true;
        this.elapsed = 0;

        if (this.targets) {
            for (const target of this.targets) {
                for (const prop in target.properties) {
                    const {start} = target.properties[prop];
                    if (start !== null) {
                        target.object[prop] = start;
                    }
                }
            }
        }

        Titan.engine.addEventHandler("update", this);
    }
    /**
     * Sets the target to final positions and remove the update handler
     */
    stop(jumpToEnd = true) {

        // Already disposed
        if (!this.targets || !this.easeFunction) {
            return;
        }

        // Delayed but not yet running        

        if (!this.running && !this.delayTimer) {
            return;
        }

        if (!this.running && this.delayTimer) {

            this.delayTimer.dispose();
            this.delayTimer = null;
        }

        this.running = false;

        Titan.engine.removeEventHandler("update", this);

        this.elapsed = this.duration;

        if (jumpToEnd) {

            if (this.yoyo === true) {
                this.swappedProperties = !this.swappedProperties;
                this.yoyo = false;

                for (const target of this.targets) {
                    target.swapProperties();
                }
            }

            this.easeFunction();

            const e = new Event("complete");
            e.target = this;
            this.call(e);
        }

        this.dispose();
    }
    /**
     *
     * @param {Object} event
     */
    onUpdate(event) {
        if (this.running === true && this.paused === false) {
            this.elapsed += event.elapsed;
            if (this.elapsed < this.duration) {
                this.easeFunction();
            } else {
                if (this.yoyo === true) {
                    if (this.loop !== true) {
                        this.yoyo = false;
                    }
                    this.elapsed = this.duration;
                    this.easeFunction();
                    this.elapsed = 0;

                    this.swappedProperties = !this.swappedProperties;
                    for (var target in this.targets) {
                        this.targets[target].swapProperties();
                    }
                } else if (this.loop) {
                    this.elapsed = this.duration;
                    this.easeFunction();
                    this.elapsed = 0;
                } else {
                    this.stop();
                }
            }
        }
    }

    set pause(value) {
        this.paused = value;
    }

    get pause() {
        return this.paused;
    }
    
    fireEaseEvent() {
        const easeEvent = new Event("tweenUpdate");
        easeEvent.target = this;
        easeEvent.easeScalar = this.easing.call(
            Easing, this.elapsed, 0, 1, this.duration, this.overshoot, this.amplitude, this.period
        );

        this.call(easeEvent);
    }

    /**
     * Uses the easing function on all targets
     */
    easeMultiple() {
        this.fireEaseEvent();
        for (const target of this.targets) {
            this.easeTarget(target);
        }
    }

    easeSingle() {
        this.fireEaseEvent();
        this.easeTarget(this.target);
    }

    easeTarget(target) {
        const {properties} = target;
        for (const prop in properties) {
            this.easeProperty(target, prop, properties[prop]);
        }
    }

    easeProperty(target, id, property) {
        if (typeof property.start === "string") {
            target.object[id] = this.easeColour(property);
            return;
        }

        target.object[id] = this.easing.call(
            Easing,
            this.elapsed,
            property.start,
            property.change,
            this.duration,
            this.overshoot,
            this.amplitude,
            this.period
        );
    }

    easeColour(properties) {
        const start = Utils.Misc.hexStringToRGB(properties.start);
        const end = Utils.Misc.hexStringToRGB(properties.end);

        const r = this.easing.call(Easing, this.elapsed, start.r, end.r - start.r, this.duration, this.overshoot, this.amplitude, this.period);
        const g = this.easing.call(Easing, this.elapsed, start.g, end.g - start.g, this.duration, this.overshoot, this.amplitude, this.period);
        const b = this.easing.call(Easing, this.elapsed, start.b, end.b - start.b, this.duration, this.overshoot, this.amplitude, this.period);

        return Utils.Misc.rgbToHexString(r, g, b);
    }

    /**
     * Removes the onUpdate handler and listener, and disposes of the targets
     * @param {Object} event
     */
    dispose(event) {
        //if (this.running === true) {
        Titan.engine.removeEventHandler("update", this);
        this.running = false;
        // }

        this.target = null;
        this.removeEventListener("update", this.onUpdate);

        for (var target in this.targets) {
            this.targets[target].dispose();
        }
        this.targets = null;
        this.easing = null;
        this.easeFunction = null;
        for (var prop in this.properties) {
            this.properties[prop] = null;
        }
        this.properties = null;
        super.dispose();
    }

    setProgress(progress) {
        if (!this.easeFunction || !this.targets) {
            return; // Not set up yet
        }

        if (this.delayTimer) {
            this.delayTimer._sendComplete();
        }
        this.elapsed = this.duration * progress;
    }
}
