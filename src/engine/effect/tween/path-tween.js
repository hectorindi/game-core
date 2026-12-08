/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { EventHandler } from "../../event/event-handler";
import { Event } from "../../event/event";
import { TweenTarget } from "./tween-target";
import Easing from "./easing";
import MathAdv from "../../math/math";
import Utils from "../../utils/utils";
import Titan from "../../../core";
/**
 * @classdesc PathTween
 * @constructs PathTween
 * @extends module:Titan.EventHandler
 * @memberOf module:Titan
 * @param {Object} target
 * @param {Array} path array of points { x : 0, y : 0 }
 * @param {Number} duration Milliseconds
 * @param {String | function} pathFunction function to use tofolow a path 3 available from ]{@link module:Titan.MathAdv} Class linear, bezier, catmullrom
 * @param {String | function} easingfunc [Functions]{@link module:Titan.Easing}. Alternatively, a different function can be passed through
 * @param {Number} [startDelay] Milliseconds
 * @param {Boolean} [closed] is the path closed/loop
 * @param {Boolean} [followRotation] should the object follow the paths rotation
 *
 */
export class PathTween extends EventHandler {
    constructor(target, path, duration, pathFunction, easingfunc, startDelay, closed, followRotation, loop) {
        super();
        var i,
            target,
            pathTween = this,
            instantPath = [];
        //catmullRom
        //bezier
        //linear
        if (typeof pathFunction === "string") {
            this.pathFunction = MathAdv[pathFunction + "Interpolation"];
        } else if (typeof pathFunction === "function") {
            this.pathFunction = pathFunction;
        }
        if (typeof easingfunc === "string") {
            this.easing = Easing[easingfunc];
        } else if (typeof easingfunc === "function") {
            this.easing = easingfunc;
        }

        if (this.easing === undefined) {
            Utils.Logger.error("unrecognized easing function");
            return null;
        }
        this.closed = closed;
        this.loop = loop;

        if (this.closed === true) {
            path.push(path[0]);
        }

        this.xPoints = [];
        this.yPoints = [];

        for (i = 0; i < path.length; i += 1) {
            this.xPoints.push(path[i].x);
            this.yPoints.push(path[i].y);
        }

        this.easeFunction = this.ease;
        this.duration = duration;
        this.followRotation = followRotation;
        this.lastPoint = path[0];

        this.elapsed = 0;

        this.target = new TweenTarget();
        this.target.setProperties(target);
        this.path = path;

        this.running = false;
        this.paused = false;

        this.addEventListener("update", this.onUpdate);

        if (startDelay === null || startDelay === undefined) {
            this.start();
        } else if (startDelay === -1) {
            this.target.object = { x: path[0].x, y: path[0].y };
            this.elapsed = -1;
            this.running = true;
            for (i = 0; i < this.duration; i += 1) {
                this.elapsed += 1;
                this.onUpdate({ elapsed: 0 });
                if (this.running === true) {
                    instantPath.push({
                        x: this.target.object.x,
                        y: this.target.object.y,
                    });
                }
            }
            return instantPath;
        } else {
            var timer = new Utils.Timer(startDelay, 1);
            timer.addEventListener("complete", function (e) {
                pathTween.start();
            });
            timer.start();
        }
    }

    /**
     * Adds the update event handler
     * starts the tween
     */
    start() {
        this.running = true;

        this.elapsed = 0;

        Titan.engine.addEventHandler("update", this);
    }
    /**
     * Sets the target to final positions and remove the update handler
     */
    stop() {
        if (this.running === true) {
            this.running = false;

            Titan.engine.removeEventHandler("update", this);

            this.elapsed = this.duration;
            if (this.target.object.parent) {
                this.ease();
            }
            this.dispose();

            var e = new Event("complete");
            e.target = this;
            this.call(e);
        }
    }
    /**
     *
     * @param {Object} event
     */
    onUpdate(event) {
        if (this.running === true && this.paused === false) {
            this.elapsed += event.elapsed;
            if (this.target.object.parent) {
                if (this.elapsed < this.duration) {
                    this.ease();
                } else {
                    if (this.closed === true || this.loop === true) {
                        this.elapsed = 0;
                        this.ease();
                    } else {
                        this.stop();
                    }
                }
            }
        }
    }

    /**
     * Uses the easing function to get a normalized value to pas to the path function
     *
     */
    ease() {
        this.lastPoint = { x: this.target.object.x, y: this.target.object.y };
        var time = this.easing(this.elapsed, 0, 1, this.duration);
        this.target.object.x = this.pathFunction.call(MathAdv, this.xPoints, time);
        this.target.object.y = this.pathFunction.call(MathAdv, this.yPoints, time);
        if (this.followRotation === true) {
            this.target.object.rotation = MathAdv.angleBetweenPoints(this.target.object, this.lastPoint);
        }
    }
    /**
     * Removes the onUpdate handler and listener, and disposes of the targets
     * @param {Object} event
     */
    dispose(event) {
        if (this.running === true) {
            Titan.engine.removeEventHandler("update", this);
            this.running = false;
        }

        this.target = null;
        this.removeEventListener("update", this.onUpdate);

        for (var target in this.targets) {
            this.targets[target].dispose();
        }
        this.targets = null;
    }
}
