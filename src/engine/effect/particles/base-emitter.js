import Video from "../../video/video";
/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { Event } from "../../event/event";
import Titan from "../../../core";

/**
 * @classdesc BaseEmitter
 * @constructs BaseEmitter
 * @extends module:Titan.DisplayObject
 * @memberOf module:Titan
 * @param {String} id
 */
export class BaseEmitter extends Video.Display.DisplayObject {
    constructor(id) {
        super(id);
        BaseEmitter.prototype.construct.call(this, id);
    }
    /**
     * @private
     * @param {String} id
     */
    construct(id) {
        this.respawn = false;
        this.isPlaying = false;
        this.maxParticles = 100;
        this.particleContainer = null;
        this.particleTypes = [];
        this.particles = [];
        this.initializationTime = 0;
        this.initialized = false;
        this.lastRemainder = 0;
        this.usingParticleContainer = false;
        this.stageIndex = 0;
        this.canEmit = false;
        this.initialCounter = 0;
        this.emitterTimer = 0;
        this.frequencyTimer = 0;
        this.paused = false;

        this.addInitializer(BaseEmitter.prototype.initialize);
        this.addFormatter(BaseEmitter.prototype.format);
    }

    initialize() {
        var i;

        if (this.particleContainer !== null) {
            this.particleContainer = Titan.engine.stageManager.getObjectById(this.particleContainer, this.stageIndex);
            this.usingParticleContainer = true;
        } else {
            this.particleContainer = new Video.Display.DisplayObject("particleContainer");
            this.particleContainer.class = "DisplayObject";

            this.addChild(this.particleContainer);
        }

        this.particleCreateDelay = this.initializationTime;
        this.canEmit = this.particleCreateDelay <= 0;
        this.emitterTimer = this.emitterLifetime;

        if (this.enabled === true) {
            this.createInitialParticles();
        }

        this.addEventListener("update", this.onUpdate);
    }

    #createInitialParticles() {
        if (this.particleCreateDelay <= 0) {
            this.initialized = true;
            const ev = {elapsed : this.frequency};
            this.#tryCreateParticles(ev);
        }
    }

    /**
     * Adds object properties to {@link DisplayObjectProperties} properties
     * @param {Object} object JSON object from stage or component files
     * @param {Boolean} object.respawn If true, continuously spawns particles, still using the createDelay but doesn't use the numParticles variable to stop spawning particles
     * @param {Number} object.maxParticles Maximum number of particles to be active at any one time
     * @param {String} object.particleContainer Id for displayobject particles should be added to
     * @param {Array} object.particleTypes array of objects containing classname and component to use for particles
     * @param {Number} object.initializationTime Time in milliseconds until emitter should be fully functioning ( smooth start to particle creation )

     */
    format(object) {
        if (object.respawn !== undefined) {
            this.respawn = object.respawn;
        }
        if (object.maxParticles !== undefined) {
            this.maxParticles = object.maxParticles;
        }
        if (object.particleContainer !== undefined) {
            this.particleContainer = object.particleContainer;
        }
        if (object.particleTypes !== undefined) {
            this.particleTypes = object.particleTypes;
        }
        if (object.initializationTime !== undefined) {
            this.initializationTime = object.initializationTime;
        }
        if (object.stageIndex !== undefined) {
            this.stageIndex = object.stageIndex;
        }

        this.frequency = object.frequency && object.frequency > 0 ? object.frequency : 1 / this.maxParticles;
        this.emitterLifetime = object.emitterLifetime ?? -1;
    }
    /**
     *
     * @param {*} respawn
     */
    start(respawn) {
        var i;
        this.killAllParticles();
        this.isPlaying = true;
        this.enabled = true;
        this.stopped = false;
        this.initialized = false;
        this.canEmit = true;
        this.emitterTimer = this.emitterLifetime;
        if (respawn === true) {
            this.respawn = true;
        } else {
            this.respawn = false;
        }

        this.#createInitialParticles();
    }
    /**
     *
     * @param {*} instant
     */
    stop(instant) {
        this.isPlaying = false;

        // Prevent onUpdate spawning any more particles, regardless of whether
        // we insta-stop.
        this.respawn = false;

        if (instant === true) {
            this.enabled = false;
            this.killAllParticles();
        } else {
            this.stopped = true;
        }
        this.initialCounter = 0;
        this.frequencyTimer = 0;
    }
    /**
     * Calls the update function in all particles connected to this emitter and creates new particles if available
     * @param {Object} event
     */
    onUpdate(event) {
        if (this.paused === true) {
            return;
        }
        var i, alive;

        for (i = 0; i < this.particles.length; i++) {
            alive = this.particles[i].update(event);
            if (alive === false) {
                this.killParticle(this.particles[i]);
            }
        }

        if(this.particleCreateDelay > 0) {
            const delta = event.elapsed / 1000;
            this.particleCreateDelay -= delta;

            if (this.particleCreateDelay < 0) {
                this.particleCreateDelay = 0;
                this.canEmit = true;
            }
        }

        if(this.canEmit === true && (this.respawn || (!this.respawn && this.initialCounter < this.maxParticles))) {
            this.#tryCreateParticles(event);
        }

        if (this.stopped === true) {
            if (this.particles.length === 0) {
                this.enabled = false;
                this.initialized = false;
            }
            this.canEmit = false;
        }
    }
    
    #tryCreateParticles(event) {
        const delta = event.elapsed / 1000;
        this.frequencyTimer -= delta < 0 ? 0 : delta;

        while (this.frequencyTimer <= 0) {
            if (this.emitterTimer >= 0) {
                this.emitterTimer -= this.frequency;
                if (this.emitterTimer <= 0) {
                    this.frequencyTimer = 0;
                    this.emitterTimer = 0;
                    this.canEmit = false;

                    break;
                }
            }

            if (this.particles.length < this.maxParticles) {
                this.createParticle(event, this.frequencyTimer * 1000);
                this.initialCounter++;
            }

            this.frequencyTimer += this.frequency;
        }
    }

    /**
     *
     * @param {*} particle
     */
    killParticle(particle) {
        var index = this.particles.indexOf(particle);

        this.particles.splice(index, 1);

        this.particleContainer.removeChild(particle);

        this.disposeParticle(particle);

        if (this.particles.length === 0 && this.stopped === false) {
            this.particleCreateDelay = this.initializationTime;
            this.canEmit = this.particleCreateDelay <= 0;
            this.emitterTimer = this.emitterLifetime;
        }
    }
    /**
     * Removes all particles from the particles array, and the container or the BaseEmitter children array. Stops the particles and disposes of them
     * @param {module:Titan.Particle} event
     */
    killAllParticles(event) {
        var i, curParticle;

        for (i = this.particles.length - 1; i >= 0; i -= 1) {
            curParticle = this.particles.splice(i, 1)[0];
            this.particleContainer.removeChild(curParticle);

            this.disposeParticle(curParticle);
        }

        if (this.stopped === false) {
            this.particleCreateDelay = this.initializationTime;
            this.canEmit = this.particleCreateDelay <= 0;
            this.emitterTimer = this.emitterLifetime;
        }

        this.initialCounter = 0;
        this.frequencyTimer = 0;
        this.emitterTimer = 0;
    }

    /**
     *
     * @param {*} event
     * @param {Number} elapsed Time since particle should have been created
     */
    createParticle(event, elapsed) {
        //override
    }

    /**
     *
     * @param {*} event
     */
    dispose(event) {
        this.removeEventListener("update", this.onUpdate);

        super.dispose();
    }
    
    disposeParticle(particle){
        particle.stop();
        particle.dispose();
        particle = null;
    }
}
