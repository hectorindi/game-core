/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";

/**
 * @classdesc Canvas Driver
 * @constructs CanvasDriver
 * @extends module:Titan.VideoDriver
 * @memberOf module:Titan
 */
export class PixiVideoDriver {
    private previous: number;
    private ticker;
    private isRunning: boolean = false;
    private renderer: PIXI.Renderer;
    private bgRenderer: PIXI.Renderer;
    private updateFunc: Function;
    private tickerCallback: Function;

    public canvas;

    constructor() {
        this.previous = 0;
        this.ticker = PIXI.Ticker.shared;
        this.isRunning = false;
    }

    /**
     *
     * @param {Number} width
     * @param {Number} height
     * @param {Canvas} canvas A html canvas element
     * @param {String} clearColour
     */
    initialize(width: number, height: number, clearColour: string, renderOptions?: Partial<PIXI.IRendererOptionsAuto>) {
        renderOptions = renderOptions ?? {};
        PIXI.Program.defaultFragmentPrecision = PIXI.PRECISION.HIGH

        // pixel ratios greater that 2 on some android devices mess up
        PIXI.settings.RESOLUTION = Math.min(window.devicePixelRatio, 2);
        PIXI.Mesh.BATCHABLE_SIZE = 1000; 

        renderOptions.width = width;
        renderOptions.height = height;
        renderOptions.backgroundColor = clearColour;
        this.renderer = PIXI.autoDetectRenderer(renderOptions) as PIXI.Renderer;

        // improves text quality
        //this.renderer.roundPixels = true;
        PIXI.settings.ROUND_PIXELS = true;
        this.canvas = this.renderer.view;
        this.canvas.setAttribute("id", "hyperion-canvas");
        this.canvas.setAttribute("moz-opaque", "yes");

        document.body.insertBefore(this.canvas, document.body.firstChild);

        const gl = (this.renderer.state as any).gl;
        const BLEND_ADD = 23;
        (this.renderer.state as any).blendModes[BLEND_ADD] = [gl.ONE, gl.ONE];

        // In dev builds store renderer and stage in global this for
        // pixi devtools chrome plugin.
        // #!if IS_DEV
        globalThis.__PIXI_STAGE__ = (this.renderer as any).stage;
        globalThis.__PIXI_RENDERER__ = this.renderer;
        // #!endif
        //initDevtools({ stage: this.stage, renderer: this.renderer.stage });
        return true;
    }

    /**
     * @param {Object} stage
     */
    render(stage) {
        if(stage.id === "backgroundStage"){
            this.bgRenderer.render(stage);
        }else{
            this.renderer.render(stage);
        }
    }
    
    /**
     * @param {Function} updateFunc
     */
    startUpdateLoop(updateFunc) {
        this.updateFunc = updateFunc;
        this.previous = performance.now();
        
        // Configure ticker for maximum performance
        this.ticker.autoStart = true;
        this.ticker.maxFPS = 0; // No FPS limit - run as fast as possible
        this.ticker.minFPS = 0; // No minimum FPS constraint
        this.ticker.speed = 1; // Normal speed
        
        // Use PIXI ticker instead of requestAnimationFrame
        this.tickerCallback = (deltaTime) => {
            const currentTime = performance.now();
            const elapsed = currentTime - this.previous;
            this.updateFunc(elapsed);
            this.previous = currentTime;
        };
        
        this.ticker.add(this.tickerCallback);
        this.isRunning = true;
    }

    stopUpdateLoop() {
        if (this.isRunning && this.tickerCallback) {
            this.ticker.remove(this.tickerCallback);
            this.isRunning = false;
        }
    }

    /**
     *  @param {Object} image
     */
    createTexture(image) {
        return PIXI.Texture.from(image);
    }

    /**
     *  @param {Object} texture
     *  @param {Object} frame
     *  @param {Object} orig
     *  @param {Object} trim
     *  @param {Number} rotation
     */
    copyTexture(texture, frame, orig, trim, rotation) {
        if (frame !== undefined && frame !== null) {
            frame = new PIXI.Rectangle(frame.x, frame.y, frame.width, frame.height);
        } else {
            frame = null;
        }

        if (orig !== undefined && orig !== null) {
            orig = new PIXI.Rectangle(orig.x, orig.y, orig.width, orig.height);
        } else {
            orig = null;
        }

        if (trim !== undefined && trim !== null) {
            trim = new PIXI.Rectangle(trim.x, trim.y, trim.width, trim.height);
        } else {
            trim = null;
        }

        if (rotation === undefined || rotation === null) {
            rotation = 0;
        }

        return new PIXI.Texture(texture, frame, orig, trim, rotation);
    }
}
