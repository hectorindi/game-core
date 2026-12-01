/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import BitmapObject from "./pixi-bitmap-object";
import { Event } from "../../event/event";
import Titan from "../../../core";
import utils from "../../utils/utils";
/**
 * @classdesc Movie Clip
 * @constructs MovieClip
 * @extends module:Titan.BitmapObject
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiMovieClip extends BitmapObject {
    constructor(id) {
        super(id);
        PixiMovieClip.prototype.construct.call(this, id);
    }

    construct(id) {
        this.targetStartFrame = null;
        this.targetFrame = null;
        this.startOnFinalFrame = false;
        this.currentFrameIndex = -1;
        this.startFrameIndex = 0; // start frame used when the clip is playing through a sequence or looping
        this.animationSpeed = 30;
        this.loop = false;
        this.playing = false;
        this.elapsed = 0;
        this.remainder = 0;
        this.labels = [];
        this.frames = [];
        this.jumpToFrameOnComplete = false;
        this.completeFrame = 0;

        this.autoLoop = false;
        this.lastFrame = 0;
        this.playSequence = PixiMovieClip.PLAY_SEQUENCE_FORWARD;
        this.currentPlaySequence = PixiMovieClip.PLAY_SEQUENCE_FORWARD;
        this.resetAnimationOnVisible = false;

        this.addInitializer(this.movieClipInitialize);
        this.addFormatter(PixiMovieClip.prototype.format);

        //this.pluginName = 'picture';
    }

    static get PLAY_SEQUENCE_FORWARD() {
        return 0;
    }
    static get PLAY_SEQUENCE_REVERSE() {
        return 1;
    }
    static get PLAY_SEQUENCE_FORWARD_AND_REVERSE() {
        return 2;
    }
    /**
     * @return {Number}
     */
    get playSequence() {
        return this._playSequence;
    }
    /**
     *  @param {Number} playSequence
     */
    set playSequence(playSequence) {
        this._playSequence = playSequence;
    }

    /**
     * @return {Number}
     */
    get animationSpeed() {
        return this._animationSpeed;
    }
    /**
     *  @param {Number} animationSpeed
     */
    set animationSpeed(animationSpeed) {
        this._animationSpeed = animationSpeed;
        this.fps = 1000.0 / this._animationSpeed;
    }

    /**
     * @return {Number}
     */
    get fps() {
        return this._fps;
    }
    /**
     *  @param {Number} animationSpeed
     */
    set fps(fps) {
        this._fps = fps;
    }
    /**
     *
     * @param {Object} event
     */
    onUpdate(event) {
        if (this.resetAnimationOnVisible) {
            if (this.worldVisible && !this.storedWorldVisible) {
                this.gotoAndPlay(0);
            }
            this.storedWorldVisible = this.worldVisible;
        }

        if (this.playing === true) {
            this.elapsed += event.elapsed;
            if (this.elapsed > this.fps) {
                var tempFrameInc = this.elapsed / this.fps + this.remainder;
                var flooredFrameInc = Math.floor(tempFrameInc);
                event.frameinc = flooredFrameInc;
                this.remainder = tempFrameInc - flooredFrameInc;
                switch (this.playSequence) {
                    case PixiMovieClip.PLAY_SEQUENCE_FORWARD:
                        this.onUpdateForwardsPlayback(event);
                        break;
                    case PixiMovieClip.PLAY_SEQUENCE_REVERSE:
                        this.onUpdateReversePlayback(event);
                        break;
                    case PixiMovieClip.PLAY_SEQUENCE_FORWARD_AND_REVERSE:
                        this.onUpdateForwardAndReversePlayback(event);
                        break;
                    default:
                        break;
                }

                this.elapsed = 0;
            }
        }
    }
    /**
     * Plays the animation frames forwards only
     * @param {Object} event Not used
     */
    onUpdateForwardsPlayback(event) {
        var frame = null,
            ev = null;
        frame = this.currentFrameIndex + event.frameinc;

        if (frame > this.frames.length - 1) {
            if (this.loop === true || this.autoLoop) {
                this.switchToFrame(frame - this.frames.length);
            } else {
                this.stop();
                if (this.jumpToFrameOnComplete) {
                    this.switchToFrame(this.completeFrame);
                } else {
                    this.switchToFrame(this.frames.length - 1);
                }
                ev = new Event("complete");
                ev.target = this;
                this.call(ev);
            }
        } else {
            this.switchToFrame(frame);
        }
    }
    /**
     * Plays the animation frames backwards only
     * @param {Object} event Not used
     */
    onUpdateReversePlayback(event) {
        var frame = null,
            ev = null;
        frame = this.currentFrameIndex - event.frameinc;

        if (frame < this.startFrameIndex) {
            if (this.loop === true || this.autoLoop) {
                this.switchToFrame(frame + this.frames.length);
            } else {
                this.stop();
                if (this.jumpToFrameOnComplete) {
                    this.switchToFrame(this.completeFrame);
                } else {
                    this.switchToFrame(this.startFrameIndex);
                }
                ev = new Event("complete");
                ev.target = this;
                this.call(ev);
            }
        } else {
            this.switchToFrame(frame);
            /*ev = new Event("enterframe");
            ev.target = this;
            this.call(ev);*/
        }
    }
    /**
     * Plays the animation frames forwards and backwards
     * @param {Object} event Not used
     */
    onUpdateForwardAndReversePlayback(event) {
        var frame = null,
            ev = null;
        if (this.currentPlaySequence === null) {
            this.currentPlaySequence = PixiMovieClip.PLAY_SEQUENCE_FORWARD;
        }
        if (this.currentPlaySequence === PixiMovieClip.PLAY_SEQUENCE_FORWARD) {
            frame = this.currentFrameIndex + event.frameinc;
            if (frame > this.frames.length - 1) {
                this.currentPlaySequence = PixiMovieClip.PLAY_SEQUENCE_REVERSE;
                frame = this.frames.length - (frame - this.frames.length);
            }
            this.switchToFrame(frame);
            /* ev = new Event("enterframe");
             ev.target = this;
             this.call(ev);*/
        } else {
            frame = this.currentFrameIndex - event.frameinc;

            if (frame < this.startFrameIndex) {
                if (this.loop === true) {
                    this.currentPlaySequence = PixiMovieClip.PLAY_SEQUENCE_FORWARD;
                    this.switchToFrame(0 - frame);
                    /* ev = new Event("enterframe");
                     ev.target = this;
                     this.call(ev);*/
                } else {
                    this.stop();
                    if (this.jumpToFrameOnComplete) {
                        this.switchToFrame(this.completeFrame);
                    } else {
                        this.switchToFrame(this.startFrameIndex);
                    }
                    ev = new Event("complete");
                    ev.target = this;
                    this.call(ev);
                    this.currentPlaySequence = null;
                }
            } else {
                this.switchToFrame(frame);
                /*ev = new Event("enterframe");
                ev.target = this;
                this.call(ev);*/
            }
        }
    }

    playloop(startFrame, endframe) {
        if (typeof startFrame === "string") {
            startFrame = this.getFrameByLabel(startFrame);
        }
        if (typeof endframe === "string") {
            endframe = this.getFrameByLabel(endframe);
        }
        if (this.playing === false) {
            this.autoLoop = true;
            this.targetStartFrame = startFrame;
            this.targetFrame = endframe;
            this.playing = true;
            this.enabled = true;
            //Titan.engine.addEventHandler("update", this);
        }
    }
    /**
     * If animation is NOT playing adds the update handler
     *  @param {Number} frame
     */
    play(frame) {
        if (typeof frame === "string") {
            frame = this.getFrameByLabel(frame);
        }
        if (this.playing === false) {
            this.targetFrame = frame;
            this.playing = true;
            this.enabled = true;
        }
    }
    /**
     * If animation is playing removes the update handler
     */
    stop() {
        if (this.playing === true) {
            this.autoLoop = false;
            //this.targetFrame = null;
            this.targetStartFrame = null;
            this.playing = false;
            this.elapsed = 0;
            this.remainder = 0;
        }
    }
    /**
     * Switches animation to desired frame and starts playing
     * @param {Number} frame
     */
    gotoAndPlay(frame) {
        this.goto(frame);

        this.play();
    }
    /**
     * Switches animation to desired frame and stops playing
     * @param {Number} frame
     */
    gotoAndStop(frame) {
        this.stop();

        this.goto(frame);
    }
    /**
     * Switches animation to desired frame and if playing it continues
     * @param {Number | String} frame If a string is passed to the function, the {@link module:Titan.SpriteSheet#getFrameByLabel} function is used to get the index
     */
    goto(frame) {
        if (typeof frame === "string") {
            frame = this.getFrameByLabel(frame);

            if (frame === null) {
                return;
            }
        }

        this.switchToFrame(frame);
    }
    /**
     *
     * @param {Image} frame
     */
    addFrame(frame) {
        this.frames.push(frame);

        if (this.currentFrameIndex === -1) {
            this.switchToFrame(0);
        }
    }
    /**
     *
     * @param {String} labelName
     * @returns {Number | null}
     */
    getFrameByLabel(labelName) {
        var i = 0,
            label = null;
        for (i = 0; i < this.labels.length; i = i + 1) {
            label = this.labels[i];

            if (label.name === labelName) {
                return label.frame;
            }
        }

        return null;
    }
    /**
     *
     * @param {Number} frameNumber
     * @param {String} labelName
     */
    addFrameLabel(frameNumber, labelName) {
        this.labels.push({
            name: labelName,
            frame: frameNumber,
        });
    }

    /**
     * Changes the animation to the desired frame in its sequence
     * @param {Number} frame
     */
    switchToFrame(frame) {
        if (this.autoLoop) {
            if (frame < this.targetStartFrame) {
                frame = this.targetStartFrame;
            }
        }
        var lastFrame = this.currentFrameIndex;

        var ev = new Event("enterframe");

        if (frame === this.currentFrameIndex) {
            return;
        }
        if (frame > this.frames.length - 1) {
            return;
        }
        if (frame < 0) {
            return;
        }

        this.setImage(this.frames[frame]);
        this.currentFrameIndex = frame;
        ev.lastFrame = lastFrame;
        ev.currentFrame = frame;
        ev.target = this;
        this.call(ev);

        if (this.targetFrame && this.hasFrameEntered(this.targetFrame, lastFrame, frame)) {
            this.switchToFrame(this.targetFrame);
            if (this.autoLoop) {
                this.switchToFrame(this.targetStartFrame);
                ev = new Event("tick");
                ev.target = this;
                this.call(ev);
                if (!this.playing) {
                    this.playing = true;
                    this.enabled = true;
                }
            } else {
                this.targetFrame = null;
                this.stop();
                ev = new Event("complete");
                ev.target = this;
                this.call(ev);
                this.currentPlaySequence = null;
            }
        }
    }

    hasFrameEntered(frameToCheck, lastFrame, currentFrame) {
        var pSequence = this.playSequence;
        pSequence =
            pSequence === PixiMovieClip.PLAY_SEQUENCE_FORWARD_AND_REVERSE ? this.currentPlaySequence : pSequence;

        if (pSequence === PixiMovieClip.PLAY_SEQUENCE_FORWARD) {
            return this.checkEnterframeForward(frameToCheck, lastFrame, currentFrame);
        } else if (pSequence === PixiMovieClip.PLAY_SEQUENCE_REVERSE) {
            return this.checkEnterframeBackward(frameToCheck, lastFrame, currentFrame);
        }
    }

    checkEnterframeForward(frameToCheck, lastFrame, currentFrame) {
        if ((lastFrame < frameToCheck && currentFrame > frameToCheck) || currentFrame === frameToCheck) {
            return true;
        } else {
            return false;
        }
    }

    checkEnterframeBackward(frameToCheck, lastFrame, currentFrame) {
        if ((lastFrame > frameToCheck && currentFrame < frameToCheck) || currentFrame === frameToCheck) {
            return true;
        } else {
            return false;
        }
    }

    movieClipInitialize() {
        if (this.frames.length === 0) {
            this.setDefaultImage();
        }

        if (this.randomizeStartFrame) {
            this.goto(Math.round(Math.random() * (this.frames.length - 1)));
        } else if (this.startOnFinalFrame) {
            this.goto(this.frames.length - 1);
        }

        Titan.engine.addEventHandler("update", this);
        this.addEventListener("update", this.onUpdate);
    }

    setupFrames(assets) {
        this.frames = [];
        for (const current of assets) {
            this.addFrameLabel(this.frames.length, current.id + "StartFrame");
            const asset = Titan.engine.assetManager.getAsset(current.id, current.group);

            if (asset !== null) {
                if (current.animation !== undefined) {
                    asset.addTo(this, current.animation);
                } else {
                    asset.addTo(this);
                }
            }
        }

        if (this.frames.length === 0) {
            this.setDefaultImage();
        } else {
            this.setImage(this.frames[this.currentFrameIndex]);
        }
    }

    copyFrames(other) {
        if (!other.frames) {
            return;
        }

        this.frames = [...other.frames];
        this.labels = [...other.labels];

        if (this.frames.length === 0) {
            this.setDefaultImage();
        } else {
            this.setImage(this.frames[this.currentFrameIndex]);
        }
    }

    /**
     * Includes all {@link BitmapObjectProperties}
     * @typedef {Object} MovieClipProperties
     * @property {Object[]} asset Array of {@link MovieClipAssetObject} objects
     * @property {Object[]} labels Array of {@link MovieClipLabel} objects
     * @property {Number} animationSpeed
     * @property {Boolean} loop
     * @property {Number} playSequence
     * @property {Boolean} playing
     */
    /**
     *
     * @param {...MovieClipProperties} object
     */
    format(object) {
        var i = 0,
            current = null;

        if (object.assets !== undefined) {
            this.setupFrames(object.assets);
        }

        if (object.labels !== undefined) {
            for (i = 0; i < object.labels.length; i = i + 1) {
                current = object.labels[i];
                this.addFrameLabel(current.frame, current.name);
            }
        }

        if (object.animationSpeed !== undefined) {
            this.animationSpeed = object.animationSpeed;
        }

        if (object.loop !== undefined) {
            this.loop = object.loop;
        }

        if (object.playSequence !== undefined) {
            this.playSequence = object.playSequence;
        }

        if (object.playing === true) {
            this.play();
        }

        if (object.jumpToFrameOnComplete !== undefined) {
            this.jumpToFrameOnComplete = object.jumpToFrameOnComplete;
        }
        if (object.completeFrame !== undefined) {
            this.completeFrame = object.completeFrame;
        }
        if (object.randomizeStartFrame !== undefined) {
            this.randomizeStartFrame = object.randomizeStartFrame;
        }

        if (typeof object.blendMode === "string") {
            const blendKey = object.blendMode;
            object.blendMode = PIXI.BLEND_MODES[blendKey];
            if (object.blendMode === undefined) {
                Utils.Logger.error("Invalid blendMode" + blendKey + " applied to " + this.id);
            }
        }

        if (object.blendMode !== undefined) {
            this.blendMode = object.blendMode;
        }
        if (object.resetAnimationOnVisible !== undefined) {
            this.resetAnimationOnVisible = object.resetAnimationOnVisible;
        }

        this.startOnFinalFrame = object.startOnFinalFrame ?? this.startOnFinalFrame;
    }

    dispose() {
        var i = 0;
        this.stop();
        this.enabled = false;
        this.removeEventListener("update", this.onUpdate);

        Titan.engine.removeEventHandler("update", this);
        super.dispose();

        if (this.frames !== null) {
            for (i = 0; i < this.frames.length; i += 1) {
                Titan.engine.videoDriver.textureCache.discardTexture(this.frames[i]);
            }
        }

        this.frames = null;
    }
}
