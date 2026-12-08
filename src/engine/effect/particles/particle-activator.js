/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import Video from "../../video/video";
const BitmapObject = Video.Display.BitmapObject;
import Titan from "../../..//core";
/**
 * @module Slot
 */

("use strict");
/**
 * @classdesc ParticleActivator
 * @constructs ParticleActivator
 * @memberOf module:ParticleActivator
 * @extends module:Game.Game
 * @param {String} id
 */
//simple object used to identify when the asset should be displayed/hideen during given event
export class ParticleActivator extends BitmapObject {
    constructor(id) {
        super(id);
        ParticleActivator.prototype.construct.call(this, id);
    }

    construct(id) {
        this.eventListeners = new Map();
        this.forceHidden = true;
        this.addInitializer(ParticleActivator.prototype.initialize);
        this.addFormatter(ParticleActivator.prototype.format);
    }

    initialize(event) {
        let engine = Titan.engine;

        engine.addEventHandler("initialized", this);
        this.addEventListener("initialized", this.onInitialized);
    }

    onInitialized(event) {
        let engine = Titan.engine;
        for (const [key, value] of this.eventListeners.entries()) {
            engine.addEventHandler(key, this);
            this.addEventListener(key, this.onSetView);
        }
    }
    format(object) {
        if (object.listeners !== undefined) {
            for (let i = 0; i < object.listeners.length; i++) {
                this.eventListeners.set(object.listeners[i].listener, object.listeners[i].emitters);
            }
        }
    }

    onSetView(event) {
        let currentListener = this.eventListeners.get(event.type);
        for (let i = 0; i < currentListener.length; i++) {
            if (currentListener[i].start === true) {
                this.getChildById(currentListener[i].emitter).start(currentListener[i].respawn);
            } else {
                this.getChildById(currentListener[i]).stop();
            }
        }
    }
}
