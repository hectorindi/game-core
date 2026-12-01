/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { DisplayContainer } from "../../display/display-container";
import Titan from "../../../core";
import Utils from "../../../engine/utils/utils";
import * as PIXI from "pixi.js";
/**
 * @classdesc Container Object
 * @constructs ContainerObject
 * @memberOf module:Titan
 */
export class PixiContainerObject extends DisplayContainer {
    constructor(id) {
        super(id);
        PixiContainerObject.prototype.construct.call(this, id);
    }
    /**
     * @param {String} id
     */
    construct(id) {
        super.construct(id);
        this.scale.x = 1;
        this.scale.y = 1;
        this.scaleXY = 1;
        this.mask = null;
        this.hitArea = null;
        this.addInitializer(PixiContainerObject.prototype.initialize);
        this.addFormatter(PixiContainerObject.prototype.format);
    }

    /**
     * @param {@link DisplayContainerProperties} object JSON object from stage or component files
     */
    format(object) {
        if (object.sortableChildren !== undefined) {
            this.sortableChildren = object.sortableChildren;
        }
        if (object.zIndex !== undefined) {
            this.zIndex = object.zIndex;
        }
        if (object.pivotX !== undefined) {
            this.pivot.x = object.pivotX;
        }
        if (object.pivotY !== undefined) {
            this.pivot.y = object.pivotY;
        }
        if (object.skewX !== undefined) {
            this.skew.x = object.skewX;
        }
        if (object.skewY !== undefined) {
            this.skew.y = object.skewY;
        }
        if (object.width !== undefined) {
            this.originalWidth = object.width;
        }
        if (object.height !== undefined) {
            this.originalHeight = object.height;
        }
        if (object.mask !== undefined) {
            this.setMask(object.mask);
        }
        if (object.anchorX !== undefined) {
            this.anchor.x = object.anchorX;
        }
        if (object.flipX !== undefined) {
            this.scale.x = -1;
        }
        if (object.flipY !== undefined) {
            this.scale.y = -1;
        }

        if (object.scale !== undefined) {
            this.scale.x = object.scale.x;
            this.scale.y = object.scale.y;
        }

        if (object.anchorY !== undefined) {
            this.anchor.y = object.anchorY;
        }

        if (object.hitArea !== undefined) {
            switch (object.hitArea.shape) {
                case "RoundedRectangle": 
                    this.setRoundedRectangleHitArea(object.hitArea);
                    break;
                case "Circle": 
                    this.setCircleHitArea(object.hitArea);
                    break;
                case "Ellipse": 
                    this.setEllipseHitArea(object.hitArea);
                    break;
                case "Polygon": 
                    this.setPolyHitArea(object.hitArea);
                    break;
                default : 
                    this.setRectangleHitArea(object.hitArea);
                    break;
            }
        }

        if (object.cursor !== undefined) {
            this.cursor = object.cursor;
        }

        if (object.filters !== undefined) {
            this.filters = [];
            const {filterPool} = Titan.engine;
            for (const filter of object.filters) {
                const {name, options} = filter;
                this.filters.push(filterPool.getFilter(name, options));
            }
        }
    }

    setRectangleHitArea(hitArea) {
        this.hitArea = new PIXI.Rectangle(hitArea.x, hitArea.y, hitArea.width, hitArea.height);
    }

    setRoundedRectangleHitArea(hitArea) {
        this.hitArea = new PIXI.RoundedRectangle(hitArea.x, hitArea.y, hitArea.width, hitArea.height, hitArea.radius);
    }

    setCircleHitArea(hitArea) {
        this.hitArea = new PIXI.Circle(hitArea.x, hitArea.y, hitArea.radius);
    }

    setEllipseHitArea(hitArea) {
        this.hitArea = new PIXI.Ellipse(hitArea.x, hitArea.y, hitArea.halfWidth, hitArea.halfHeight);
    }

    setPolyHitArea(hitArea) {
        let points = [];

        hitArea.points.forEach(
            function (point) {
                points.push(new PIXI.Point(point.x, point.y));
            }.bind(this)
        );

        this.hitArea = new PIXI.Polygon(points);
    }

    initialize() {
        //if(this.mask !== null ) {
        //     this.setMask();
        //}
    }

    _developerOptions() {
        let maskOptions = [];
        if (this.mask) {
            maskOptions = [
                {
                    name: "mask X",
                    property: "mask",
                    subProperty: "x",
                    type: "value",
                },
                {
                    name: "mask Y",
                    property: "mask",
                    subProperty: "y",
                    type: "value",
                },
                {
                    name: "mask Width",
                    property: "mask",
                    subProperty: "width",
                    type: "value",
                },
                {
                    name: "mask Height",
                    property: "mask",
                    subProperty: "height",
                    type: "value",
                },
            ];
        }
        let options = [
            {
                name: "x",
                property: "x",
                type: "value",
            },
            {
                name: "y",
                property: "y",
                type: "value",
            },
            {
                name: "width",
                property: "width",
                type: "value",
                warning: true,
            },
            {
                name: "height",
                property: "height",
                type: "value",
                warning: true,
            },
            ...super._developerOptions(),
            ...maskOptions,
            {
                name: "rotation",
                property: "rotation",
                type: "value",
            },
            {
                name: "visible",
                property: "visible",
                type: "boolean",
            },
            {
                name: "mouseEnabled",
                property: "mouseEnabled",
                type: "boolean",
            },
            {
                name: "alpha",
                property: "alpha",
                type: "range",
                range: [0, 1],
            },
            {
                name: "scale X",
                property: "scale",
                subProperty: "x",
                type: "range",
                range: [0, 1],
            },
            {
                name: "scale Y",
                property: "scale",
                subProperty: "y",
                type: "range",
                range: [0, 1],
            },
        ];
        return options;
    }

    getAbsoluteBounds() {
        return this.getBounds();
    }

    getGlobalScale()
    {
        const BOUNDS = this.getAbsoluteBounds();
        return {
            x: BOUNDS.width / this.width,
            y: BOUNDS.height / this.height
        };
    }

    setMask(tempMask) {
        var image;

        if (this.mask) {
            this.removeChild(this.mask);
            this.mask = null;
        }

        if (tempMask.texture) {
            // If sent an image, use this without modification
            this.mask = tempMask;
        } else if (tempMask.gradient !== undefined) {
        } else if (tempMask.asset !== undefined || tempMask.image !== undefined) {
            if (tempMask.asset !== undefined) {
                this.mask = new PIXI.Sprite(
                    Titan.engine.assetManager
                        .getAsset(tempMask.asset.id, tempMask.asset.group)
                        .getTextureById(tempMask.asset.sprite)
                );
            } else {
                this.mask = new PIXI.Sprite(
                    Titan.engine.assetManager.getAsset(tempMask.image.id, tempMask.image.group).getTexture()
                );
            }
            this.mask.x = tempMask.x;
            this.mask.y = tempMask.y;
            this.mask.width = tempMask.width;
            this.mask.height = tempMask.height;
        } else {
            this.mask = new PIXI.Graphics();
            this.mask.beginFill(0xffffff, 1);
            switch (tempMask.type) {
                case "round-rect":
                    this.mask.drawRoundedRect(tempMask.x, tempMask.y, tempMask.width, tempMask.height, tempMask.radius);
                    break;

                case "circle":
                    this.mask.drawCircle(tempMask.x, tempMask.y, tempMask.radius);
                    break;

                case "ellipse":
                    this.mask.drawEllipse(tempMask.x, tempMask.y, tempMask.width, tempMask.height);
                    break;

                case "polygon":
                    this.mask.drawPolygon(tempMask.path);
                    break;
                case "holes":
                    this.drawHoles(tempMask);
                break;
                case "rect":
                default: // Backwards compatibility
                    this.mask.drawRect(tempMask.x, tempMask.y, tempMask.width, tempMask.height);
                    break;
            }
        }
        this.addChild(this.mask);
    }

    drawHoles(maskInfo){
        this.mask.clear();
        this.mask.beginFill(0xffffff);
        this.mask.drawRect(maskInfo.x, maskInfo.y, maskInfo.width, maskInfo.height);
        this.mask.endFill();

        maskInfo.holes.forEach(hole => {
            this.mask.beginHole();
            this.mask.drawRect(hole.x, hole.y, hole.width, hole.height);
            this.mask.endHole();
        })
    }

    /**
     * @override
     * Setter for uniform scaling
     */
    set scaleXY(scaleXY) {
        this._scaleXY = scaleXY;
        if (this.originalWidth !== undefined) {
            this.width = scaleXY * this.originalWidth;
        }
        if (this.originalHeight !== undefined) {
            this.height = scaleXY * this.originalHeight;
        }
    }

    /**
     * Getter for x scaling
     * @returns {number}
     */
    get pivotX() {
        return this.pivot.x;
    }

    /**
     * Getter for y scaling
     * @returns {number}
     */
    get pivotY() {
        return this.pivot.y;
    }

    /**
     * @param {number} pivotX
     */
    set pivotX(pivotX) {
        this.pivot.x = pivotX;
    }

    /**
     * @param {number} pivotY
     */
    set pivotY(pivotY) {
        this.pivot.y = pivotY;
    }

    /**
     * @returns {number}
     */
    get scaleXY() {
        return this._scaleXY;
    }
    /**
     * getter for x scaling
     * @returns {number}
     */
    get scaleX() {
        return this._scaleX;
    }

    /**
     * Getter for y scaling
     * @returns {number}
     */
    get scaleY() {
        return this._scaleY;
    }

    /**
     * @override
     * Setter for x scaling
     * @param {number} scaleX
     */
    set scaleX(scaleX) {
        this.scale.x = scaleX;
        /*if (this.originalWidth !== undefined) {
          this.width = scaleX * this.originalWidth;
        }*/
    }

    /**
     * @override
     * Setter for y scaling
     * @param {number} scaleY
     */
    set scaleY(scaleY) {
        this.scale.y = scaleY;
        /*if (this.originalHeight !== undefined) {
          this.height = scaleY * this.originalHeight;
        }*/
    }

    /**
     * @Override
     *  @param {Boolean} mouseEnabled
     */
    setMouseEnabled(mouseEnabled) {
        var toggled = this.mouseEnabled !== mouseEnabled;

        if (mouseEnabled) {
            this.eventMode = "static"
        } else {
            this.eventMode = "auto";
        }

        if (toggled === true) {
            if (this.mouseEnabled) {
                this.on("pointerdown", this.onMouseDown);
                this.on("pointerup", this.onMouseUp);
                this.on("pointerupoutside", this.onMouseUpOutside);
                this.on("mouseover", this.onMouseOver);
                this.on("mouseout", (evt) => {
                        this.onMouseOut(evt)
                }
                );
            } else {
                this.off("pointerdown", this.onMouseDown);
                this.off("pointerup", this.onMouseUp);
                this.off("pointerupoutside", this.onMouseUpOutside);
                this.off("mouseover", this.onMouseOver);
                this.off("mouseout", this.onMouseOut);
            }
        }
    }
    /**
     * @Override
     *  @param {Boolean} keyboardEnabled
     */
    setKeyboardEnabled(keyboardEnabled) {
        var toggled = this.KeyboardEnabled !== keyboardEnabled;

        this.KeyboardEnabled = keyboardEnabled;

        if (toggled === true) {
            if (keyboardEnabled) {
                Titan.engine.addEventHandler("keyup", this);
                Titan.engine.addEventHandler("keydown", this);
            } else {
                Titan.engine.removeEventHandler("keyup", this);
                Titan.engine.removeEventHandler("keydown", this);
            }
        }
    }

    /**
     * @override
     * Adds debug informatino to any display object
     */
    debugObjectDisplay() {
        this.debugDisplay = new PIXI.Container();

        var graphics = new PIXI.Graphics();
        graphics.pivot = this.pivot;
        graphics.lineStyle(2, 0x00ff00, 1);
        graphics.drawRect(0, 0, this.width <= 1 ? 100 : this.width, this.height <= 1 ? 100 : this.height);
        if (this.anchor !== undefined) {
            graphics.pivot.x += this.anchor.x * (this.width <= 1 ? 100 : this.width);
            graphics.pivot.y += this.anchor.y * (this.height <= 1 ? 100 : this.height);
        }
        this.debugDisplay.addChild(graphics);

        var style = new PIXI.TextStyle({
            fontFamily: "Arial",
            fontSize: 16,
            fill: ["#00ff00"], // gradient
            dropShadow: false,
            wordWrap: true,
            wordWrapWidth: 540,
        });

        var bounds = this.getAbsoluteBounds();

        var baseText = `Object Id: ${this.id} \n Object x:  ${bounds.x + 1} Object y: ${bounds.y + 1}`;

        var richText = new PIXI.Text(baseText, style);
        richText.x = 20;
        richText.y = 20;

        this.debugDisplay.addChild(richText);

        this.addChild(this.debugDisplay);
    }

    removeDebugDisplay() {
        this.removeChild(this.debugDisplay);
        this.debugDisplay = null;
    }
    /**
     * @override
     * Adds debug information to any display object
     *
     */
    /*debugObjectDisplay() {
              var anchorDefined = false,
                  DisplayContainer = this;
              var graphics = new PIXI.Graphics();
              graphics.pivot = this.pivot;
              graphics.lineStyle(2, 0x00ff00, 1);
              graphics.drawRect(0, 0, this.width <= 1 ? 100 : this.width, this.height <= 1 ? 100 : this.height);
              if (this.anchor !== undefined) {
                  anchorDefined = true;
                  graphics.pivot.x += this.anchor.x * (this.width <= 1 ? 100 : this.width);
                  graphics.pivot.y += this.anchor.y * (this.height <= 1 ? 100 : this.height);
              }
              this.addChild(graphics);

              var style = new PIXI.TextStyle({
                  fontFamily: 'Arial',
                  fontSize: 16,
                  fill: ['#00ff00'], // gradient
                  dropShadow: false,
                  wordWrap: true,
                  wordWrapWidth: 540
              });

              var displayAnchortextSeperate = function() {
                  var text = ' Object Id: ' + DisplayContainer.id + "\n";
                  if (anchorDefined === true) {
                      text += ' Anchor: ' + DisplayContainer.anchor.x + " : " + DisplayContainer.anchor.y + "\n";
                  } else {
                      text += ' Anchor: - : -';
                  }
                  text += ' Pivot: ' + DisplayContainer.pivot.x + " : " + DisplayContainer.pivot.y;
                  var richText1 = new PIXI.Text(text, style);
                  richText1.x = 7;
                  richText1.y = 7;

                  DisplayContainer.addChild(richText1);
              }

              var baseText = ' Object Id: ' + this.id +
                  '\n Object x: ' + this.x + ' Object y: ' + this.y +
                  '\n Object width: ' + this.width + ' Object height: ' + this.height +
                  '\n Object scale x: ' + this.scale.x + ' Object scale y: ' + this.scale.y +
                  '\n Object alpha: ' + this.alpha;

              if (this.pivot.x === 0 && this.pivot.y === 0) {
                  if (anchorDefined === true) {
                      if (this.anchor.x === 0 && this.anchor.y === 0) {
                          baseText += '\n Anchor: ' + this.anchor.x + " : " + this.anchor.y + "\n";
                          baseText += '\n Pivot: ' + this.pivot.x + " : " + this.pivot.y;
                      } else {
                          displayAnchortextSeperate();
                      }
                  } else {
                      baseText += '\n Pivot: - : -';
                      baseText += '\n Pivot: ' + this.pivot.x + " : " + this.pivot.y;
                  }
              } else {
                  displayAnchortextSeperate();
              }
              var richText = new PIXI.Text(baseText, style);
              richText.x = 20;
              richText.y = 20;
              richText.pivot = this.pivot;
              if (this.anchor !== undefined) {
                  richText.pivot.x += this.anchor.x * (this.width <= 1 ? 100 : this.width);
                  richText.pivot.y += this.anchor.y * (this.height <= 1 ? 100 : this.height);
              }
              richText.x = 10;
              richText.y = 10;
              richText.pivot = this.pivot;
              if (this.anchor !== undefined) {
                  richText.pivot.x += this.anchor.x * (this.width <= 1 ? 100 : this.width);
                  richText.pivot.y += this.anchor.y * (this.height <= 1 ? 100 : this.height);
              }
              this.addChild(richText);


              var graphics1 = new PIXI.Graphics();
              graphics1.lineStyle(2, 0x00ff00, 1);
              graphics1.drawCircle(0, 0, 5);
              this.addChild(graphics1);

          };*/

    /**
     * @param {Object} event
     */
    onMouseUp(event) {
        if (this.mouseBlocking === true) {
            event.stopPropagation();
        }
        super.onMouseUp(event);
    }
    /**
     * @param {Object} event
     */
    onMouseDown(event) {
        if (this.mouseBlocking === true) {
            event.stopPropagation();
        }
        super.onMouseDown(event);
    }
    /**
     * @param {Object} event
     */
    onMouseOver(event) {
        if (this.mouseBlocking === true) {
            event.stopPropagation();
        }
        super.onMouseOver(event);
    }
    /**
     * @param {Object} event
     */
    onMouseOut(event) {
        if (this.mouseBlocking === true) {
            event.stopPropagation();
        }
        super.onMouseOut(event);
    }
    /**
     * @param {Object} event
     */
    onMouseUpOutside(event) {
        if (this.mouseBlocking === true) {
            event.stopPropagation();
        }
        super.onMouseUpOutside(event);
    }

    dispose() {
        if (this.mask !== null) {
            this.mask.destroy();
        }
        this.hitArea = null;
        super.dispose();
    }

    // Remove the mask from a component if one is currently in place
    removeComponentMask() {
        if (this.mask) {
            this.removeChild(this.mask);
            this.mask = null;
        }
    }

    // Direct downport from Pixi 8.2.0, can be dropped if/when we update to
    // a Pixi version that has this.
    reparentChild(...child)
    {
        if (child.length === 1)
        {
            return this.reparentChildAt(child[0], this.children.length);
        }

        child.forEach((c) => this.reparentChildAt(c, this.children.length));

        return child[0];
    }

    // Direct downport from Pixi 8.2.0, can be dropped if/when we update to
    // a Pixi version that has this.
    reparentChildAt(child, index)
    {
        if (child.parent === this)
        {
            this.setChildIndex(child, index);

            return child;
        }

        const childMat = child.worldTransform.clone();

        child.removeFromParent();
        this.addChildAt(child, index);

        const newMatrix = this.worldTransform.clone();

        newMatrix.invert();
        childMat.prepend(newMatrix);

        child.setFromMatrix(childMat);

        return child;
    }

    // Adapted from Pixi 8.2.0, can be dropped if/when we update to
    // a Pixi version that has this.
    setFromMatrix(matrix)
    {
        // Passed matrix isn't always PIXI.Matrix, thanks pixi-projection.
        // Need a PIXI.Matrix so PIXI.Transform.setFromMatrix works (needs PIXI.Matrix.decompose).
        let m = new PIXI.Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
        let t = new PIXI.Transform();
        t.setFromMatrix(m);
        this.setTransform(t.position.x, t.position.y, t.scale.x, t.scale.y, t.rotation, t.skew.x, t.skew.y, t.pivot.x, t.pivot.y);
    }
}
