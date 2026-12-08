import Video from "../../video/video";
/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import Titan from "../../../core";
import { Event } from "../../event/event";
import { Tween } from "../tween/tween";

const BitmapObject = Video.Display.BitmapObject;
/**
 * @classdesc TweenParticle
 * @constructs TweenParticle
 * @extends module:Titan.BitmapObject
 * @memberOf module:Titan
 * @param {String} id
 */
export class TweenParticle extends BitmapObject {
    constructor(id) {
        super(id);

        this.tweenIndex = 0;
        this.currentAnimTweens = [];
        this.ignoredWaitTweens = [];
        this.animationTweenCounter = 0;

        TweenParticle.prototype.construct.call(this, id);
    }
    /**
     * @private
     * @param {String} id
     */
    construct(id) {
        this.addFormatter(TweenParticle.prototype.format);
    }
    /**
     *
     * @param {*} object
     */
    format(object) {
        //An array containing a tween object (optional)  with all the parameters for a tween  and a self variable (optional), a priority number (non-optional)
        if (object.animationTweens !== undefined) {
            this.animationTweens = object.animationTweens;
        }
    }
    /**
     *
     * @param {*} position
     */
    init(position) {
        if (position !== null && position !== undefined) {
            this.x = position.x;
            this.y = position.y;
        }
        //Start the tween cycle
        this.cycleTweens();
    }
    /**
     *
     * @param {*} event
     */
    cycleTweens(event) {
        var i,
            j,
            targets = [],
            properties = {},
            property,
            curTween,
            activeTween,
            tweenParticle = this;

        for (j = 0; j < this.animationTweens.length; j += 1) {
            //Reset tween targets and properties for a potential new tween
            targets = [];
            properties = {};
            //Could have multiple tweens that you want to start at the same time, priority will determine this
            if (this.animationTweens[j].priority === this.tweenIndex) {
                curTween = this.animationTweens[j].tween;

                //The targets array will contain the string ids of the children to perform the tween on
                if (curTween.targets !== null && curTween.targets !== undefined) {
                    for (i = 0; i < curTween.targets.length; i += 1) {
                        targets.push(this.getChildById(curTween.targets[i]));
                    }
                }

                //If the current tween contains the self variable + set to true, add this object to the target list
                if (curTween.self === true) {
                    targets.push(this);
                }

                //As long as the targets array is not empty and self is not false
                if (targets.length > 0) {
                    //Add all the properties to change in the tween to a new object
                    for (property in curTween.properties) {
                        properties[property] = {
                            start: curTween.properties[property].start,
                            end: curTween.properties[property].end,
                        };
                    }

                    //Create and start tween
                    activeTween = new Tween(
                        targets,
                        properties,
                        curTween.duration,
                        curTween.easingFunction,
                        curTween.yoyo,
                        curTween.delay,
                        curTween.overshoot,
                        curTween.amplitude,
                        curTween.period
                    );
                    if (this.animationTweens[j].ignoreWait !== true) {
                        activeTween.addEventListener("complete", function (e) {
                            this.removeEventListener("complete");
                            tweenParticle.animationTweenComplete();
                        });
                        //Add tween to an array so that all can be disposed of correctly and number of active tweens is known
                        this.currentAnimTweens.push(activeTween);
                    } else {
                        //Add tween to an array so that all can be disposed of correctly and number of active tweens is known
                        this.ignoredWaitTweens.push(activeTween);
                    }
                }
            }
        }
        //If there are no current active tweens then end the tween particle sequence
        if (this.currentAnimTweens.length === 0) {
            this.fullSequenceComplete();
        }
    }
    /**
     *
     * @param {*} event
     */
    animationTweenComplete(event) {
        this.animationTweenCounter += 1;
        //Once all active tweens are complete, dispose of all tweens, increment the tween counter and cycle to the next set of tweens
        if (this.animationTweenCounter === this.currentAnimTweens.length) {
            this.animationTweenCounter = 0;
            this.disposeAnimTweens();
            this.tweenIndex += 1;
            this.cycleTweens();
        }
    }
    /**
     *
     * @param {*} event
     */
    stop(event) {
        this.tweenIndex = this.animationTweens.length;
        this.disposeAnimTweens();
        this.disposeIgnoredTweens();
    }
    /**
     *
     * @param {*} event
     */
    disposeAnimTweens(event) {
        var i, curTween;

        //Remove tweens from the currently active tweens array and remove the event listeners
        for (i = this.currentAnimTweens.length - 1; i >= 0; i -= 1) {
            curTween = this.currentAnimTweens.splice(i, 1)[0];
            if (curTween !== null) {
                curTween.removeAllEventListeners();
                curTween.stop();
                curTween = null;
            }
        }
    }
    /**
     *
     * @param {*} event
     */
    disposeIgnoredTweens(event) {
        var i, curTween;

        //Remove tweens from the currently active tweens array and remove the event listeners
        for (i = this.ignoredWaitTweens.length - 1; i >= 0; i -= 1) {
            curTween = this.ignoredWaitTweens.splice(i, 1)[0];
            if (curTween !== null) {
                curTween.removeAllEventListeners();
                curTween.stop();
                curTween = null;
            }
        }
    }
    /**
     *
     * @param {*} event
     */
    fullSequenceComplete(event) {
        //Send the complete event
        var ev = new Event("complete");
        ev.target = this;
        this.call(ev);
    }
    /**
     *
     * @param {*} event
     */
    dispose(event) {
        this.disposeAnimTweens();
        this.disposeIgnoredTweens();

        this.currentAnimTweens = null;
        this.ignoredWaitTweens = null;
        super.dispose(event);
    }
}
