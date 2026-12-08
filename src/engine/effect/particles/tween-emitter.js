/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import Video from "../../video/video";
import Titan from "../../../core";
import Utils from "../../utils/utils";

const DisplayObject = Video.Display.DisplayObject;

("use strict");
/**
 * @classdesc TweenEmitter
 * @constructs TweenEmitter
 * @extends module:Titan.DisplayObject
 * @memberOf module:Titan
 * @param {String} id
 */
export class TweenEmitter extends DisplayObject {
    constructor(id) {
        super(id);
        //Class variables
        this.particles = [];

        //Format variables
        this.spawnPositions = [
            {
                x: 0,
                y: 0,
            },
        ];
        this.spawnDelayProperties = {
            minimum: 200,
            maximum: 2000,
        };
        this.maxDisplayed = 5;
        this.particleContainer = null;
        this.particleTypes = [
            {
                component: "tweenParticleComponent",
                class: "TweenParticle",
            },
        ];
        this.isEmitting = false;
        this.duplicatePositions = true;

        TweenEmitter.prototype.construct.call(this, id);
    }
    /**
     * @private
     * @param {String} id
     */
    construct(id) {
        this.addInitializer(TweenEmitter.prototype.initialize);
        this.addFormatter(TweenEmitter.prototype.format);
    }
    /**
     *
     * @param {*} event
     */
    initialize(event) {
        var i;

        if (this.particleContainer !== null) {
            this.particleContainer = Titan.engine.stageManager.getObjectById(this.particlesContainer, 0);
        } else {
            this.particleContainer = new Video.Display.DisplayObject("particleContainer");
            this.addChild(this.particleContainer);
        }

        if (this.duplicatePositions === false) {
            this.spawnIndexes = [];
            for (i = 0; i < this.spawnPositions.length; i++) {
                this.spawnIndexes.push(i);
            }
        }

        if (this.isEmitting === true) {
            this.start();
        }
        this.spawnDelayTimer = null;
        this.creationDelayed = false;
    }
    /**
     *
     * @param {*} object
     */
    format(object) {
        if (object.spawnPositions !== undefined) {
            //Array of x, y positions
            this.spawnPositions = object.spawnPositions;
        }
        if (object.spawnDelayProperties !== undefined) {
            //Object containing 'maximum' and 'minimum'
            this.spawnDelayProperties = object.spawnDelayProperties;
        }
        if (object.maxDisplayed !== undefined) {
            //Integer, max number of particles to be displayed at any 1 time
            this.maxDisplayed = object.maxDisplayed;
        }
        if (object.particleContainer !== undefined) {
            //String, Id of object on stage to add particles to. Creates child called 'particleContainer' if undefined
            this.particleContainer = object.particleContainer;
        }
        if (object.particleTypes !== undefined) {
            //Array of objects containing a particle component name and class, randomly chosen
            this.particleTypes = object.particleTypes;
        }
        if (object.isEmitting !== undefined) {
            //If true, start emitting immediately
            this.isEmitting = object.isEmitting;
        }
        if (object.duplicatePositions !== undefined) {
            //If true, will allow multiple particle to start from the same position
            this.duplicatePositions = object.duplicatePositions;
        }
    }
    /**
     *
     * @param {*} event
     */
    start(event) {
        var i;
        this.isEmitting = true;
        if (this.duplicatePositions === false) {
            this.spawnIndexes = [];
            for (i = 0; i < this.spawnPositions.length; i++) {
                this.spawnIndexes.push(i);
            }
        }
        this.createParticle();
    }
    /**
     *
     * @param {*} event
     */
    stop(event) {
        this.isEmitting = false;
        this.stopSpawnDelay();
        this.killAllParticles();
    }
    /**
     *
     * @param {*} event
     */
    startSpawnDelay(event) {
        var randDelay = Math.round(
                Math.random() * (this.spawnDelayProperties.maximum - this.spawnDelayProperties.minimum) +
                    this.spawnDelayProperties.minimum
            ),
            tweenEmitter = this;
        this.stopSpawnDelay();
        this.spawnDelayTimer = new Utils.Timer(randDelay, 1);
        this.spawnDelayTimer.addEventListener("complete", function (e) {
            this.removeEventListener("complete");
            if (tweenEmitter.particleTypes !== null) {
                tweenEmitter.createParticle();
            }
        });
        this.spawnDelayTimer.start();
    }
    /**
     *
     * @param {*} event
     */
    stopSpawnDelay(event) {
        if (!this.spawnDelayTimer) {
            return;
        }
        this.spawnDelayTimer.removeEventListener("complete");
        this.spawnDelayTimer.stop();
        this.spawnDelayTimer = null;
    }
    /**
     *
     * @param {*} event
     */
    createParticle(event) {
        var randomComponent = Math.round(Math.random() * (this.particleTypes.length - 1)),
            dependency = null,
            particle = null,
            engine = Titan.engine,
            stageFactory = engine.stageFactory,
            stageManager = engine.stageManager,
            randSpawnIndex = this.getRandomSpawnIndex(), //Math.round(Math.random() * (this.spawnPositions.length - 1)),
            randPosition,
            tweenEmitter = this;

        //If there is at least one available spawn position
        if (randSpawnIndex !== null) {
            randPosition = this.spawnPositions[randSpawnIndex];

            dependency = stageFactory.getClassDef(this.particleTypes[randomComponent].class);
            if (dependency !== null) {
                particle = new dependency("particle");
                stageFactory.formatComponent(particle, this.particleTypes[randomComponent].component);
                stageManager.initializeObject(particle);
                particle.addEventListener("complete", function (e) {
                    particle.removeEventListener("complete");
                    if (tweenEmitter.duplicatePositions === false) {
                        tweenEmitter.spawnIndexes.push(randSpawnIndex);
                    }
                    tweenEmitter.onParticleFinished(e);
                });

                this.particleContainer.addChild(particle);
                particle.init(randPosition);
                this.particles.push(particle);
            }

            if (this.isEmitting === true) {
                if (this.particles.length < this.maxDisplayed || this.maxDisplayed < 0) {
                    this.startSpawnDelay();
                } else {
                    this.creationDelayed = true;
                }
            }
        } else {
            //If duplicate positions is false then may have to wait for last particle to finish for an available spawn position
            this.creationDelayed = true;
        }
    }
    /**
     *
     * @param {*} event
     */
    getRandomSpawnIndex(event) {
        if (this.duplicatePositions === true) {
            if (this.spawnPositions.length > 0) {
                return Math.round(Math.random() * (this.spawnPositions.length - 1));
            } else {
                return null;
            }
        } else {
            if (this.spawnIndexes.length > 0) {
                return this.spawnIndexes.splice(Math.round(Math.random() * (this.spawnIndexes.length - 1)), 1)[0];
            } else {
                return null;
            }
        }
    }
    /**
     *
     * @param {*} event
     */
    onParticleFinished(event) {
        this.killParticle(event.target);
        if (this.creationDelayed === true) {
            this.creationDelayed = false;
            this.startSpawnDelay();
        }
    }
    /**
     *
     * @param {*} particle
     */
    killParticle(particle) {
        var index = this.particles.indexOf(particle);

        particle.removeEventListener("complete");
        this.particles.splice(index, 1);

        particle.stop();
        this.particleContainer.removeChild(particle);
        particle.dispose();
        particle = null;
    }
    /**
     * Removes all particles from the particles array, and the container or the BaseEmitter children array. Stops the particles and disposes of them
     * @param {*} event
     */
    killAllParticles(event) {
        var i, curParticle;

        while (this.particles.length > 0) {
            curParticle = this.particles.pop();
            this.killParticle(curParticle);
        }
    }
    /**
     *
     * @param {*} event
     */
    dispose(event) {
        this.isEmitting = false;
        this.stop();
        this.killAllParticles();
        this.particles = null;
        this.spawnIndexes = null;

        this.spawnPositions = null;
        this.spawnDelayProperties = null;
        this.particleContainer = null;
        this.particleTypes = null;

        super.dispose(event);
    }
}
