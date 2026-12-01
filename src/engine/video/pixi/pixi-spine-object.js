/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import PixiDisplayObject from "./pixi-display-object";
import { Event } from "../../event/event";
import { AudioEvent } from "../../event/audio-event";
import Titan from "../../../core";
import Utils from "../../utils/utils";
import * as Spine from 'pixi-spine';

/**
 * @classdesc Movie Clip
 * @constructs PixiSpineObject
 * @extends module:Titan.BitmapObject
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiSpineObject extends PixiDisplayObject {
    constructor(id) {
        super(id);
        PixiSpineObject.prototype.construct.call(this, id);
    }

    construct(id) {
        this.spine = null;
        this.timeScale = 1;
        this.startingSkin = null;
        this.startingAnimation = null;
        this.animationMixes = null;
        this.paused = false;
        this.nextCompleteCallbacks = [];
        this.addInitializer(PixiSpineObject.prototype.initialize);
        this.addFormatter(PixiSpineObject.prototype.format);

        this.slotAttachments = [];
    }

    initialize() {
        Titan.engine.addEventHandler("update", this);
        this.addEventListener("update", this.onUpdate);

        if (this.startingSkin !== null) {
            this.setSkin(this.startingSkin);
        }
        if (this.startingAnimation) {
            this.play(this.startingAnimation.id, this.startingAnimation.loop);
        }
        if (this.animationMixes) {
            this.animationMixes.forEach((mix) => {
                this.spine.stateData.setMix(mix.from, mix.to, mix.duration);
            });
        }
    }
    /**
     *
     * @param {...MovieClipProperties} object
     * {
                "id" : "spineTest",
                "class" :"SpineObject",
                "timeScale" : 0.4,
                "animationMixes": [
                    {
                        "from" : "run",
                        "to" : "death",
                        "duration" : 0.5
                    }
                ],
                "startingAnimation":{
                    "id" :"run",
                    "loop" : true
                },
                "spine" : {
                    "id" : "spintest",
                    "group" : "base"
                }
            }
     */
    format(object) {
        if (object.timeScale) {
            this.timeScale = object.timeScale;
        }

        if (object.tint !== undefined) {
            if (object.tint.charAt(0) === "@") {
                this.initialTint = Utils.Misc.getTintFromCode(object.tint);
            } else {
                this.initialTint = object.tint;
            }
        }

        if (object.animationMixes) {
            this.animationMixes = object.animationMixes;
        }

        if (object.startingSkin !== undefined) {
            this.startingSkin = object.startingSkin;
        }

        if (object.startingAnimation) {
            this.startingAnimation = object.startingAnimation;
        }

        if (object.spine) {
            let image = Titan.engine.assetManager.getAsset(object.spine.id, object.spine.group);
            if (image !== null) {
                this.setSpine(image.getSpine());
            } else {
                Utils.Logger.warn("image not found id: " + object.spine.id + " group: " + object.spine.group);
            }
        }
    }

    // Don't rely on Pixi Spine's autoUpdate functionality as it can cause
    // problems with starting to play an animation on the same frame you
    // set this object from being invisible to visible (the animation doesn't
    // play and reports complete as soon as you ask it to play).
    // See this thread https://github.com/pixijs/spine/issues/159.
    onUpdate(event)
    {
        if (this.spine == null)
        {
            return;
        }

        this.spine.update(event.elapsed/1000);

        for (const attachment of [...this.slotAttachments]) {
            const {child, slot, slotContainer} = attachment;
            if (child.parent !== slotContainer) {
                const index = this.slotAttachments.indexOf(attachment);
                this.slotAttachments.splice(index, 1);
                continue;
            }

            child.transform.setFromMatrix(slot.bone.matrix);
        }
    }

    setSpine(spineData) {
        let spineObject = this;
        if (this.spine) {
            this.removeChild(this.spine);
            this.spine = null;
        }

        this.spine = new Spine.Spine(spineData);
        this.addChild(this.spine);

        this.spine.autoUpdate = false;
        this.spine.state.timeScale = this.timeScale;

        if (this.initialTint) {
            this.applyTint(this.initialTint);
        }

        this.spine.state.addListener({
            event: function (entry, event) {
                let spineEvent = new Event("spineEvent");
                spineEvent.entry = entry;
                spineEvent.event = event;
                Titan.engine.schedule(spineEvent);
                
                if(event.data.audioPath){
                    Titan.engine.schedule(new AudioEvent(event.data.name));
                }
            },
            complete: function (entry) {
                spineObject.fireNextCompleteCallbacks(entry.animation);
                let spineEvent = new Event("complete");
                spineEvent.entry = entry;
                spineObject.call(spineEvent);
            },
            start: function (entry) {
                let spineEvent = new Event("start");
                spineEvent.entry = entry;
                spineObject.call(spineEvent);
            },
            end: function (entry) {
                let spineEvent = new Event("end");
                spineEvent.entry = entry;
                spineObject.call(spineEvent);
            },

            dispose: function (entry) {
                let spineEvent = new Event("dispose");
                spineEvent.entry = entry;
                spineObject.call(spineEvent);
            },
            interrupted: function (entry) {
                let spineEvent = new Event("interrupted");
                spineEvent.entry = entry;
                spineObject.call(spineEvent);
            },
        });
    }

    play(animation, loop = false, followingAnimation = null, loopFollowing = true) {
        if (this.spine.state.hasAnimation(animation)) {
            this.spine.state.setAnimation(0, animation, loop);

            // This is required, as a bug in Pixi Spine means that the
            // incorrect frame is shown, until the next update.
            this.spine.update(0);
        }
        if (followingAnimation !== null && this.spine.state.hasAnimation(followingAnimation)) {
            this.spine.state.addAnimation(0, followingAnimation, loopFollowing, 0);
        }
    }

    applyAlpha(alpha) {
        this.spine.alpha = alpha;
    }

    set tint(tint) {
        if (this.spine) {
            this.applyTint(tint);
        } else {
            this.initialTint = tint;
        }
    }
    get tint() {
        if (this.spine) {
            return this.spine.tint;
        }

        return this.initialTint;
    }

    applyTint(tintValue){
        this.spine.tint = tintValue;
    }

    // animationChain is an array of objects of the form:
    //  { animation: "animationId", loop: boolean }
    // For example:
    // [
    //      { animation: "foo", loop: false },
    //      { animation: "bar", loop: false },
    //      { animation: "idle", loop: true }
    // ]
    playChain(animationChain)
    {
        let animSet = false;
        for (const ANIM of animationChain)
        {
            if (this.spine.state.hasAnimation(ANIM.animation))
            {
                if (animSet === false)
                {
                    this.spine.state.setAnimation(0, ANIM.animation, ANIM.loop);
                    animSet = true;
                }
                else
                {
                    this.spine.state.addAnimation(0, ANIM.animation, ANIM.loop, 0);
                }
            }
        }
    }

    getCurrentAnimationName(trackIndex = 0) {
        if (this.spine.state.tracks.length > trackIndex) {
            return this.spine.state.getCurrent(trackIndex).animation.name;
        } else {
            return null;
        }
    }

    // Returns the total duration of the current animation in seconds.
    // Returns -1 if no current animation.
    getCurrentAnimationDuration()
    {
        if (this.spine.state.tracks.length > 0)
        {
            const TRACK_ENTRY = this.spine.state.tracks[0];
            return TRACK_ENTRY.animationEnd;
        }
        else
        {
            Utils.Logger.warn("PixiSpineObject - no current animation to get duration of");
            return -1;
        }
    }

    // Returns the current play time (e.g. the time of the current frame) of the current animation in seconds.
    // Returns -1 if no current animation.
    getCurrentAnimationTime()
    {
        if (this.spine.state.tracks.length > 0)
        {
            const TRACK_ENTRY = this.spine.state.tracks[0];
            return TRACK_ENTRY.trackTime;
        }
        else
        {
            Utils.Logger.warn("PixiSpineObject - no current animation to get track time of");
            return -1;
        }
    }

    // Set the current play time (e.g. jump to a particular frame) of the current animation in seconds.
    // Passing -1 will set the current animation to its final frame.
    setCurrentAnimationTime(time)
    {
        if (this.spine.state.tracks.length > 0)
        {
            const TRACK_ENTRY = this.spine.state.tracks[0];
            TRACK_ENTRY.trackTime = time === -1 ? TRACK_ENTRY.animationEnd : time;
        }
        else
        {
            Utils.Logger.warn("PixiSpineObject - no current animation to set track time on");
        }
    }

    setPause(pause){
        this.paused = pause;
        this.spine.state.timeScale = pause ? 0 : this.timeScale;
    }

    // Set the current time scale/animation speed (1 = normal/default speed)
    setTimeScale(scale)
    {
        this.spine.state.timeScale = scale;
    }

    // Get the current time scale/animation speed
    getTimeScale()
    {
        return this.spine.state.timeScale;
    }

    /**
     * Returns how far into a specified animation that a specified event is situated.
     * Spine timelines are measured in seconds so we convert this time back into milliseconds.
     */
    getEventTimeFromAnimation(animationName, eventName)
    {
        const ANIMATION = this.spine.skeleton.data.findAnimation(animationName);
        const EVENTS_TIMELINE = this.getEventsTimeline(ANIMATION);
        const EVENT_DATA = this.getEventData(EVENTS_TIMELINE, eventName);

        return EVENT_DATA.time * 1000;
    }

    /**
     * Return EventTimeline object of supplied animation.
     *  @param {object} animation
     */
    getEventsTimeline(animation)
    {
        for (const TIMELINE of animation.timelines)
        {
            if (TIMELINE.events != null)
            {
                return TIMELINE;
            }
        }

        Utils.Logger.error("PixiSpineObject - Supplied animation does not contain any events in it's timeline!");
        return null;
    }

    /**
     * Return all event data for provided event name using provided EventTimeline.
     *  @param {Object} eventsTimeline
     *  @param {String} eventName
     */
    getEventData(eventsTimeline, eventName)
    {
        for (const EVENT of eventsTimeline.events)
        {
            if (EVENT.data.name === eventName)
            {
                return EVENT;
            }
        }

        Utils.Logger.error("PixiSpineObject - Supplied animation does not contain any events in it's timeline that match the supplied event name!");
        return null;
    }

    stop(reset = true) {
        this.spine.state.clearTracks();
        if (reset) {
            this.spine.skeleton.setToSetupPose();
        }
    }

    // If the skin is changed while the spine is animating, they may be a problem
    // with the draw order of some assets.  Should resolve when the animation
    // finishes its loop or the animation is restarted.
    // See https://github.com/pixijs/spine/blob/master/examples/change_skin.md.
    setSkin(skin)
    {
        this.spine.skeleton.setSkin(null);
        if (skin !== null)
        {
            this.spine.skeleton.setSkinByName(skin);
        }
    }

    // Add a track listener to the currently playing animation to handle
    // animation events.
    // The listener is an object that contains one or more properties that are functions
    // to handle the supported events.
    // The supported events and handler function signatures can be seen in the call to
    // this.spine.state.addListener within this class' setSpine method.
    // You only need to define properties/functions for the event(s) you want to
    // handle, you don't need to supply them for events you aren't interested in.
    // For example:
    //      mySpine.addTrackListener({
    //          complete: (trackEntry) => { handleAnimComplete() },
    //          interrupted: (trackEntry) => { handleAnimInterrupted() }
    //      });
    //
    addTrackListener(listener)
    {
        if (this.spine.state.tracks.length > 0)
        {
            this.spine.state.tracks[0].listener = listener;
        }
        else
        {
            Utils.Logger.warn("PixiSpineObject - no track to add listener to");
        }
    }

    clearTrackListener()
    {
        if (this.spine.state.tracks.length > 0)
        {
            this.spine.state.tracks[0].listener = null;
        }
    }

    dispose() {
        this.slotAttachments = [];
        this.clearTrackListener();
        Titan.engine.removeEventHandler("update", this);
        this.removeEventListener("update", this.onUpdate);

        super.dispose();
    }

    onNextComplete(onComplete, specifiedAnimation, persistUntilComplete = false) {
        if (!onComplete) {
            return;
        }

        this.nextCompleteCallbacks.push({
            callback: onComplete,
            specifiedAnimation: specifiedAnimation,
            persistUntilComplete: persistUntilComplete
        });
    }

    fireNextCompleteCallbacks(animation) {
        const completedName = animation.name;
        const persistingCallbacks = [];

        for (const entry of this.nextCompleteCallbacks) {
            const {callback, specifiedAnimation, persistUntilComplete} = entry;
            if (specifiedAnimation && completedName !== specifiedAnimation) {
                if (persistUntilComplete) {
                    persistingCallbacks.push(entry);
                }
                continue;
            }
            callback(event);
        }

        this.nextCompleteCallbacks = persistingCallbacks;
    }

    attachToSlot(object, slotName) {
        const slot = this.spine.skeleton.findSlot(slotName);
        if (!slot) {
            Titan.Utils.Logger.warn("No slot with name " + slotName + " on object " + this.id);
            return;
        }
        
        const attachment = slot.getAttachment();
        if (attachment?.type !== Spine.AttachmentType.Mesh) {
            return;
        }

        const slotIndex = this.spine.skeleton.findSlotIndex(slotName);
        const slotContainer = this.spine.slotContainers[slotIndex];

        object.parent?.removeChild(object);
        slotContainer.addChild(object);

        this.slotAttachments.push({
            child: object,
            slot: slot,
            slotContainer: slotContainer
        });
    }

    removeFromSlot(object) {
        for (const attachment of [...this.slotAttachments]) {
            const {slotContainer} = attachment;
            if (object.parent === slotContainer) {
                const index = this.slotAttachments.indexOf(attachment);
                this.slotAttachments.splice(index, 1);
                slotContainer.removeChild(object);
                return;
            }
        }
    }
}
