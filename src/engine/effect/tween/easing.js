import MathAdv from "../../math/math";
/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
/**
 *
 * @param {Number} t Time elapsed since start of tween in ms
 * @param {Number} b Beginning value of property
 * @param {Number} c Total change of property over duration of tween
 * @param {Number} d Total duration of tween
 * @returns {Number}
 */

const easeLinear = (t, b, c, d) => (c * t) / d + b;

const easeInQuad = (t, b, c, d) => c * (t /= d) * t + b;
const easeOutQuad = (t, b, c, d) => -c * (t /= d) * (t - 2) + b;
const easeInOutQuad = (t, b, c, d) => ((t /= d / 2) < 1 ? (c / 2) * t * t + b : (-c / 2) * (--t * (t - 2) - 1) + b);

const easeInCubic = (t, b, c, d) => c * (t /= d) * t * t + b;
const easeOutCubic = (t, b, c, d) => c * ((t = t / d - 1) * t * t + 1) + b;
const easeInOutCubic = (t, b, c, d) =>
    (t /= d / 2) < 1 ? (c / 2) * t * t * t + b : (c / 2) * ((t -= 2) * t * t + 2) + b;

const easeInQuart = (t, b, c, d) => c * (t /= d) * t * t * t + b;
const easeOutQuart = (t, b, c, d) => -c * ((t = t / d - 1) * t * t * t - 1) + b;
const easeInOutQuart = (t, b, c, d) =>
    (t /= d / 2) < 1 ? (c / 2) * t * t * t * t + b : (-c / 2) * ((t -= 2) * t * t * t - 2) + b;

const easeInQuint = (t, b, c, d) => c * (t /= d) * t * t * t * t + b;
const easeOutQuint = (t, b, c, d) => c * ((t = t / d - 1) * t * t * t * t + 1) + b;

const easeInOutQuint = (t, b, c, d) =>
    (t /= d / 2) < 1 ? (c / 2) * t * t * t * t * t + b : (c / 2) * ((t -= 2) * t * t * t * t + 2) + b;

const easeInSine = (t, b, c, d) => -c * Math.cos((t / d) * (Math.PI / 2)) + c + b;
const easeOutSine = (t, b, c, d) => c * Math.sin((t / d) * (Math.PI / 2)) + b;
const easeInOutSine = (t, b, c, d) => (-c / 2) * (Math.cos((Math.PI * t) / d) - 1) + b;

const easeOutInSineBezier = (t, b, c, d) => {
    let easing = MathAdv.bezierEasing(0.5, 0.7, 0.5, 0.3);

    return easing(t / d);
};

const easeInExpo = (t, b, c, d) => (t === 0 ? b : c * Math.pow(2, 10 * (t / d - 1)) + b);

const easeOutExpo = (t, b, c, d) => (t === d ? b + c : c * (-Math.pow(2, (-10 * t) / d) + 1) + b);

const easeInOutExpo = (t, b, c, d) => {
    if (t === 0) return b;
    if (t === d) return b + c;
    if ((t /= d / 2) < 1) return (c / 2) * Math.pow(2, 10 * (t - 1)) + b;
    return (c / 2) * (-Math.pow(2, -10 * --t) + 2) + b;
};

const easeInCirc = (t, b, c, d) => -c * (Math.sqrt(1 - (t /= d) * t) - 1) + b;
const easeOutCirc = (t, b, c, d) => c * Math.sqrt(1 - (t = t / d - 1) * t) + b;
const easeInOutCirc = (t, b, c, d) =>
    (t /= d / 2) < 1 ? (-c / 2) * (Math.sqrt(1 - t * t) - 1) + b : (c / 2) * (Math.sqrt(1 - (t -= 2) * t) + 1) + b;

/**
 *
 * @param {Number} t Time elapsed since start of tween in ms
 * @param {Number} b Beginning value of property
 * @param {Number} c Total change of property over duration of tween
 * @param {Number} d Total duration of tween
 * @param {Number} s Overshoot default 1.70158
 * @param {Number} p Period default 0
 * @param {Number} a Amplitude default c
 * @returns {Number}
 */
const easeInElastic = (t, b, c, d, s, p, a) => {
    if (t === 0) return b;
    if ((t /= d) === 1) return b + c;

    var s = s == null ? 1.70158 : s;
    var p = p == null ? d * 0.3 : p;
    var a = a == null ? c : a;

    if (a < Math.abs(c)) {
        a = c;
        var s = p / 4;
    } else var s = (p / (2 * Math.PI)) * Math.asin(c / a);
    return -(a * Math.pow(2, 10 * (t -= 1)) * Math.sin(((t * d - s) * (2 * Math.PI)) / p)) + b;
};

const easeOutElastic = (t, b, c, d, s, p, a) => {
    if (t === 0) return b;
    if ((t /= d) === 1) return b + c;

    var s = s == null ? 1.70158 : s;
    var p = p == null ? d * 0.3 : p;
    var a = a == null ? c : a;

    if (a < Math.abs(c)) {
        a = c;
        var s = p / 4;
    } else var s = (p / (2 * Math.PI)) * Math.asin(c / a);
    return a * Math.pow(2, -10 * t) * Math.sin(((t * d - s) * (2 * Math.PI)) / p) + c + b;
};

const easeInOutElastic = (t, b, c, d, s, p, a) => {
    if (t === 0) return b;
    if ((t /= d / 2) === 2) return b + c;

    s = s == null ? 1.70158 : s;
    p = p == null ? d * (0.3 * 1.5) : p;
    a = a == null ? c : a;

    if (a < Math.abs(c)) {
        a = c;
        s = p / 4;
    } else var s = (p / (2 * Math.PI)) * Math.asin(c / a);
    if (t < 1) {
        return -0.5 * (a * Math.pow(2, 10 * (t -= 1)) * Math.sin(((t * d - s) * (2 * Math.PI)) / p)) + b;
    }
    return a * Math.pow(2, -10 * (t -= 1)) * Math.sin(((t * d - s) * (2 * Math.PI)) / p) * 0.5 + c + b;
};

const easeInBack = (t, b, c, d, s) => {
    var s = s == null ? 1.70158 : s;
    return c * (t /= d) * t * ((s + 1) * t - s) + b;
};

const easeOutBack = (t, b, c, d, s) => {
    var s = s == null ? 1.70158 : s;
    return c * ((t = t / d - 1) * t * ((s + 1) * t + s) + 1) + b;
};

const easeOutBackSoft = (t, b, c, d, s) => {
    var s = s == null ? 1.0 : s;
    return c * ((t = t / d - 1) * t * ((s + 1) * t + s) + 1) + b;
};

const easeInOutBack = (t, b, c, d, s) => {
    var s = s == null ? 1.70158 : s;
    if ((t /= d / 2) < 1) return (c / 2) * (t * t * (((s *= 1.525) + 1) * t - s)) + b;
    return (c / 2) * ((t -= 2) * t * (((s *= 1.525) + 1) * t + s) + 2) + b;
};

const easeInBounce = (t, b, c, d) => c - easeOutBounce(d - t, 0, c, d) + b;
const easeOutBounce = (t, b, c, d) => {
    if ((t /= d) < 1 / 2.75) {
        return c * (7.5625 * t * t) + b;
    } else if (t < 2 / 2.75) {
        return c * (7.5625 * (t -= 1.5 / 2.75) * t + 0.75) + b;
    } else if (t < 2.5 / 2.75) {
        return c * (7.5625 * (t -= 2.25 / 2.75) * t + 0.9375) + b;
    } else {
        return c * (7.5625 * (t -= 2.625 / 2.75) * t + 0.984375) + b;
    }
};

const easeInOutBounce = (t, b, c, d) => {
    if (t < d / 2) return easeInBounce(t * 2, 0, c, d) * 0.5 + b;
    return easeOutBounce(t * 2 - d, 0, c, d) * 0.5 + c * 0.5 + b;
};

const easeWheel = (t, b, c, d) => {
    t /= d;

    const start = Math.pow(t, 0.65);

    const slow = 1 - Math.exp(-7 * start);

    const norm = 1 - Math.exp(-7);
    
    const longTail = Math.pow(slow / norm, 6.0);

    return c * longTail + b;
};


export default {
    easeLinear,
    easeInQuad,
    easeOutQuad,
    easeInOutQuad,
    easeInCubic,
    easeOutCubic,
    easeInOutCubic,
    easeInQuart,
    easeOutQuart,
    easeInOutQuart,
    easeInQuint,
    easeOutQuint,
    easeInOutQuint,
    easeInSine,
    easeOutSine,
    easeInOutSine,
    easeOutInSineBezier,
    easeInExpo,
    easeOutExpo,
    easeInOutExpo,
    easeInCirc,
    easeOutCirc,
    easeInOutCirc,
    easeInElastic,
    easeOutElastic,
    easeInOutElastic,
    easeInBack,
    easeOutBack,
    easeOutBackSoft,
    easeInOutBack,
    easeInBounce,
    easeOutBounce,
    easeInOutBounce,
    easeWheel,
};
