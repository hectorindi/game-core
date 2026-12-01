/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import VideoDriver from "./pixi/pixi-video-driver";
import BitmapObject from "./pixi/pixi-bitmap-object";
import DisplacementContainer from "./pixi/pixi-displacement-container";
import DisplayObject from "./pixi/pixi-display-object";
import GraphicsObject from "./pixi/pixi-graphics-object";
import LineSequence from "./pixi/pixi-line-sequence";
import TextObject from "./pixi/pixi-text-object";
import MovieClip from "./pixi/pixi-movie-clip";
import MultiMovieClip from "./pixi/pixi-multi-movie-clip";
import RopeObject from "./pixi/pixi-rope-object";
import SpineObject from "./pixi/pixi-spine-object";
import TilingSprite from "./pixi/pixi-tiling-sprite";
import Stage from "./pixi/pixi-stage";

// Conditional compliation to prevent Titan being directly dependent on Pix3D.
// If your game needs 3D support, you should provide a
// game specific SUPPORTS_3D preprocessor definition via
// a game specific ./build/webpack.game.js, and make your game dependent on:
//  "pixi3d": "^2.5.0"
// #!if SUPPORTS_3D
import Light from "./pixi/pixi-light";
import Model3D from "./pixi/pixi-model3d";
// #!endif

export default {
    VideoDriver: VideoDriver,
    Display: {
        BitmapObject,
        DisplacementContainer,
        DisplayObject,
        GraphicsObject,
        LineSequence,
        RopeObject,
        TextObject,
        MovieClip,
        MultiMovieClip,
        Stage,
        SpineObject,
        TilingSprite,
        // #!if SUPPORTS_3D
        Light,
        Model3D
        // #!endif
    },
};
