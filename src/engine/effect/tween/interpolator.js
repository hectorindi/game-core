/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import { InterpolatorTarget } from "./interpolator-target";
import Easing from "./easing";
import { Event } from "../../event/event";
import { EventHandler } from "../../event/event-handler";
import Utils from "../../utils/utils";
import Core from "../../../core";

// A replacement for Tween that allows you to pass functions in the properties
// argument so that the easing function recomputes the property delta every update.
// This is useful when you want properties to auto-adapt to layout change
// for example.
//
// More improvements over standard Tween are:
// - Added an optional repeatCount parameter to allow a finite number of loops.
//   This will override/supercede the value of any loop argument passed.
// - Exposes a static create method to allow construction using named args.
//   This includes the ability to provide an optional onComplete callback function
//   so you don't have to manage the event listener registration and removal.
// - Exposes a static play method similar to static create to allow you to create
//   and start an interpolator in an asynchronous context.
// - Allows you to restart a stopped interpolator that hasn't completed/forced to jump
//   to end, by calling start(false).
// - Stopping an interpolator with a start delay that hasn't expired and forcing
//   jump to end will now set the interpolators properties to the configured end state
//   as you would expect, instead of leaving the properties untouched.
// - Where appropriate, methods return a reference to this to allow method chaining.
//
// Otherwise functions similar to the standard Titan.Effect.Tween.
export class Interpolator extends EventHandler
{
    constructor(targets, properties, duration, easingfunc, yoyo, startDelay, overshoot, amplitude, period, loop, repeatCount)
    {
        super();

        this.elapsed = 0;
        this.running = false;
        this.duration = duration;
        if (this.duration === 0)
        {
            Utils.Logger.error("Interpolator duration set to 0");
            return null;
        }

        if (typeof easingfunc === "string")
        {
            this.easing = Easing[easingfunc];
        }
        else if (typeof easingfunc === "function")
        {
            this.easing = easingfunc;
        }

        if (this.easing instanceof Function === false)
        {
            Utils.Logger.error("Interpolator unrecognized easing function");
            return null;
        }

        this.yoyo = yoyo;
        this.yoyoForward = true; // Track current yoyo direction (forwards/backwards) for interaction with repeatCount.

        this.overshoot = overshoot;
        this.amplitude = amplitude;
        this.period = period;

        this.loop = loop;
        this.loopCount = 0;
        this.repeatCount = repeatCount;

        this.targets = [];
        for (const TARGET in targets)
        {
            let interpTarget = new InterpolatorTarget(targets[TARGET], properties);
            this.targets.push(interpTarget);
        }

        this.properties = Utils.deepCopy(properties);
        this.swappedProperties = false;

        this.addEventListener("update", this.onUpdate);

        this.delayTimer = null;
        if (!startDelay)
        {
            this.start();
        }
        else
        {
            this.delayTimer = new Utils.Timer(startDelay, 1);
            this.delayTimer.addEventListener("complete", () => {
                this.delayTimer.removeEventListener("complete");
                this.start();
                this.delayTimer = null;
            });
            this.delayTimer.start();
        }
    }

    // If the optional onUpdate function is provided, it will be called after
    // each update of the interpolator, so you can access the interpolated values
    // each frame after the interpolator has updated them.
    static create({ targets, properties, duration, easingfunc,
                    yoyo = false, startDelay = null,
                    overshoot = null, amplitude = null, period = null,
                    loop = false, repeatCount = null,
                    onComplete = null, onUpdate = null })
    {
        let obj = new Interpolator(targets, properties, duration, easingfunc,
                                    yoyo, startDelay,
                                    overshoot, amplitude, period,
                                    loop, repeatCount);

        if (onComplete instanceof Function)
        {
            obj.addEventListener("complete", () => {
                obj.removeEventListener("complete");
                if (onUpdate instanceof Function)
                {
                    obj.removeEventListener("update", onUpdate);
                }
                onComplete();
            });
        }

        if (onUpdate instanceof Function)
        {
            obj.addEventListener("update", onUpdate);

            // Ensure we remove the above listener if optional onComplete
            // wasn't provided.
            if (onComplete instanceof Function === false)
            {
                let completeFunc = () => {
                    obj.removeEventListener("complete", completeFunc);
                    obj.removeEventListener("update", onUpdate);
                }
                obj.addEventListener("complete", completeFunc);
            }
        }

        return obj;
    }

    // Helper to allow a one-shot interpolation in an asynchronous context.
    // Doesn't support infinite looping as there wouldn't be a place to resolve the promise
    // when looping.
    static async play({ targets, properties, duration, easingfunc,
                        yoyo = false, startDelay = null,
                        overshoot = null, amplitude = null, period = null,
                        repeatCount = null,
                        onUpdate = null })
    {
        return new Promise((resolve, reject) => {
            let obj = Interpolator.create({
                targets: targets,
                properties: properties,
                duration: duration,
                easingfunc: easingfunc,
                yoyo: yoyo,
                startDelay: startDelay,
                overshoot:overshoot,
                amplitude: amplitude,
                period: period,
                repeatCount: repeatCount,
                onComplete: () => {
                    obj.dispose();
                    resolve();
                },
                onUpdate: onUpdate
            });
        });
    }

    dispose()
    {
        Core.engine.removeEventHandler("update", this);
        this.removeEventListener("update", this.onUpdate);

        this.running = false;
        this.target = null;

        for (const TARGET in this.targets)
        {
            this.targets[TARGET].dispose();
        }
        this.targets = null;

        this.easing = null;
        this.properties = null;

        super.dispose();
    }

    addTarget(target)
    {
        let interpTarget = new InterpolatorTarget(target, this.properties);
        if (this.swappedProperties === true)
        {
            interpTarget.swapProperties();
        }
        this.targets.push(interpTarget);

        return this;
    }

    removeTarget(target)
    {
        for (let i = 0; i < this.targets.length; i++)
        {
            const INTERP_TARGET = this.targets[i];
            if (target === INTERP_TARGET.target)
            {
                this.targets.splice(i, 1);
                break;
            }
        }

        return this;
    }

    start(reset = true)
    {
        this.running = true;

        if (reset === true)
        {
            this.elapsed = 0;
            this.yoyoForward = true;
            this.loopCount = 0;
            if (this.repeatCount > 0)
            {
                this.loop = true;
            }
        }

        Core.engine.addEventHandler("update", this);

        let ev = new Event("start");
        ev.target = this;
        this.call(ev);

        return this;
    }

    stop(jumpToEnd)
    {
        if (this.running === false && this.delayTimer == null)
        {
            return this;
        }

        if (this.delayTimer != null)
        {
            this.delayTimer.removeEventListener("complete");
            this.delayTimer.stop();
            this.delayTimer = null;
        }

        if (jumpToEnd == null)
        {
            jumpToEnd = true;
        }

        this.running = false;
        Core.engine.removeEventHandler("update", this);

        if (jumpToEnd === true)
        {
            this.elapsed = this.duration;
            if (this.yoyo === true)
            {
                this.swappedProperties = !this.swappedProperties;
                this.yoyo = false;
                this.yoyoForward = true;
                for (const TARGET in this.targets)
                {
                    this.targets[TARGET].swapProperties();
                }
            }
            this.performEasing();

            if (this.repeatCount > 0)
            {
                this.loopCount = this.repeatCount;
            }

            let ev = new Event("complete");
            ev.target = this;
            this.call(ev);
        }

        return this;
    }

    onUpdate(event)
    {
        if (this.running === false)
        {
            return;
        }

        this.elapsed += event.elapsed;
        if (this.elapsed < this.duration)
        {
            this.performEasing();
        }
        else if (this.yoyo === true)
        {
            this.yoyoForward = !this.yoyoForward;
            if (this.loop !== true)
            {
                this.yoyo = false;
            }
            this.elapsed = this.duration;
            this.performEasing();
            this.elapsed = 0;
            this.swappedProperties = !this.swappedProperties;
            for (const TARGET in this.targets)
            {
                this.targets[TARGET].swapProperties();
            }
            if (this.repeatCount > 0 && this.yoyoForward === true)
            {
                this.loopCount++;
                if (this.loopCount >= this.repeatCount)
                {
                    this.stop();
                }
            }
        }
        else if (this.loop === true)
        {
            this.elapsed = this.duration;
            this.performEasing();
            this.elapsed = 0;
            if (this.repeatCount > 0)
            {
                this.loopCount++;
                if (this.loopCount >= this.repeatCount)
                {
                    this.stop();
                }
            }
        }
        else
        {
            this.stop();
        }
    }

    performEasing()
    {
        for (const TARGET in this.targets)
        {
            const INTERP_TARGET = this.targets[TARGET];
            INTERP_TARGET.easeProperties(
                this.easing,
                this.elapsed,
                this.duration,
                this.overshoot,
                this.amplitude,
                this.period);
        }

        return this;
    }
}