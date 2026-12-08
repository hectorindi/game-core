/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
const Easing = require("./easing");

describe("Linear function tests:", () => {
  test("easeLinear (t=1, b=2, c=3, d=4) should equal 2.75", () =>
    expect(Easing.easeLinear(1, 2, 3, 4)).toBe(2.75));
});

describe("Quadratic function tests:", () => {
  test("easeInQuad (t=2, b=2, c=3, d=4) should equal 2.75", () =>
    expect(Easing.easeInQuad(2, 2, 3, 4)).toBe(2.75));

  test("easeOutQuad (t=2, b=2, c=3, d=4) should equal 4.25", () =>
    expect(Easing.easeOutQuad(2, 2, 3, 4)).toBe(4.25));

  test("easeInOutQuad (t=2, b=2, c=3, d=5) should equal 2.96", () =>
    expect(Easing.easeInOutQuad(2, 2, 3, 5)).toBe(2.96));

  test("easeInOutQuad (t=4, b=3, c=2, d=1) should equal -31", () =>
    expect(Easing.easeInOutQuad(4, 3, 2, 1)).toBe(-31));
});

describe("Cubic function tests:", () => {
  test("easeInCubic (t=4, b=3, c=2, d=1) should equal 131", () =>
    expect(Easing.easeInCubic(4, 3, 2, 1)).toBe(131));

  test("easeOutCubic (t=4, b=3, c=2, d=1) should equal 59", () =>
    expect(Easing.easeOutCubic(4, 3, 2, 1)).toBe(59));

  test("easeInOutCubic (t=2, b=2, c=3, d=5) should equal 2.7680000000000002", () =>
    expect(Easing.easeInOutCubic(2, 2, 3, 5)).toBe(2.7680000000000002));

  test("easeInOutCubic (t=4, b=3, c=2, d=1) should equal 221", () =>
    expect(Easing.easeInOutCubic(4, 3, 2, 1)).toBe(221));
});

describe("Quart function tests:", () => {
  test("easeInQuart (t=4, b=3, c=2, d=1) should equal 515", () =>
    expect(Easing.easeInQuart(4, 3, 2, 1)).toBe(515));

  test("easeOutQuart (t=4, b=3, c=2, d=1) should equal -157", () =>
    expect(Easing.easeOutQuart(4, 3, 2, 1)).toBe(-157));

  test("easeInOutQuart (t=2, b=2, c=3, d=5) should equal 2.6144000000000003", () =>
    expect(Easing.easeInOutQuart(2, 2, 3, 5)).toBe(2.6144000000000003));

  test("easeInOutQuart (t=4, b=3, c=2, d=1) should equal -1291", () =>
    expect(Easing.easeInOutQuart(4, 3, 2, 1)).toBe(-1291));
});

describe("Quint function tests:", () => {
  test("easeInQuint (t=4, b=3, c=2, d=1) should equal 2051", () =>
    expect(Easing.easeInQuint(4, 3, 2, 1)).toBe(2051));

  test("easeOutQuint (t=4, b=3, c=2, d=1) should equal 491", () =>
    expect(Easing.easeOutQuint(4, 3, 2, 1)).toBe(491));

  test("easeInOutQuint (t=2, b=2, c=3, d=5) should equal 2.4915200000000004", () =>
    expect(Easing.easeInOutQuint(2, 2, 3, 5)).toBe(2.4915200000000004));

  test("easeInOutQuint (t=4, b=3, c=2, d=1) should equal 7781", () =>
    expect(Easing.easeInOutQuint(4, 3, 2, 1)).toBe(7781));
});

describe("Sine function tests:", () => {
  test("easeInSine (t=4, b=3, c=2, d=1) should equal 3", () =>
    expect(Easing.easeInSine(4, 3, 2, 1)).toBe(3));

  test("easeOutSine (t=4, b=3, c=2, d=1) should equal 2.9999999999999996", () =>
    expect(Easing.easeOutSine(4, 3, 2, 1)).toBe(2.9999999999999996));

  test("easeInOutSine (t=1, b=2, c=3, d=4) should equal 2.4393398282201786", () =>
    expect(Easing.easeInOutSine(1, 2, 3, 4)).toBe(2.4393398282201786));
});

describe("Exponential function tests:", () => {
  test("easeInExpo (t=0, b=3, c=2, d=1) should equal 3", () =>
    expect(Easing.easeInExpo(0, 3, 2, 1)).toBe(3));

  test("easeInExpo (t=4, b=3, c=2, d=1) should equal 2147483651", () =>
    expect(Easing.easeInExpo(4, 3, 2, 1)).toBe(2147483651));

  test("easeOutExpo (t=4, b=2, c=3, d=4) should equal 5", () =>
    expect(Easing.easeOutExpo(4, 2, 3, 4)).toBe(5));

  test("easeOutExpo (t=4, b=3, c=2, d=1) should equal 4.999999999998181", () =>
    expect(Easing.easeOutExpo(4, 3, 2, 1)).toBe(4.999999999998181));

  test("easeInOutExpo (t=0, b=2, c=3, d=5) should equal 2.9999999999999996", () =>
    expect(Easing.easeInOutExpo(0, 2, 3, 5)).toBe(2));

  test("easeInOutExpo (t=4, b=3, c=2, d=4) should equal 2.4393398282201786", () =>
    expect(Easing.easeInOutExpo(4, 3, 2, 4)).toBe(5));

  test("easeInOutExpo (t=2, b=2, c=3, d=5) should equal 2.375", () =>
    expect(Easing.easeInOutExpo(2, 2, 3, 5)).toBe(2.375));

  test("easeInOutExpo (t=4, b=3, c=2, d=1) should equal 5", () =>
    expect(Easing.easeInOutExpo(4, 3, 2, 1)).toBe(5));
});

describe("Circ function tests:", () => {
  test("easeInCirc (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeInCirc(1, 1, 1, 1)).toBe(2));

  test("easeOutCirc (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeOutCirc(1, 1, 1, 1)).toBe(2));

  test("easeInOutCirc (t=2, b=2, c=3, d=5) should equal 2.6", () =>
    expect(Easing.easeInOutCirc(2, 2, 3, 5)).toBe(2.6));

  test("easeInOutCirc (t=4, b=3, c=2, d=1) should equal 2", () =>
    expect(Easing.easeInOutCirc(1, 1, 1, 1)).toBe(2));
});

describe("Elastic function tests:", () => {
  // t === 0
  test("easeInElastic (t=0, b=1, c=1, d=1) should equal 1", () =>
    expect(Easing.easeInElastic(0, 1, 1, 1)).toBe(1));

  // t / d === 1
  test("easeInElastic (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeInElastic(1, 1, 1, 1)).toBe(2));

  // a > Math.abs(c)
  test("easeInElastic (t=2, b=1, c=1, d=1, s=1, p=1, a=10) should equal 1025.0000000000018", () =>
    expect(Easing.easeInElastic(2, 1, 1, 1, 1, 1, 10)).toBe(
      1025.0000000000018
    ));

  // a < Math.abs(c)
  test("easeInElastic (t=2, b=1, c=10, d=1, s=1, p=1, a=1) should equal 10241", () =>
    expect(Easing.easeInElastic(2, 1, 10, 1, 1, 1, 1)).toBe(10241));

  // s, t, a === undefined
  test("easeInElastic (t=2, b=1, c=10, d=1, s=undefined, p=undefined, a=undefined) should equal -5118.999999999988", () =>
    expect(
      Easing.easeInElastic(2, 1, 10, 1, undefined, undefined, undefined)
    ).toBe(-5118.999999999988));

  // t === 0
  test("easeOutElastic (t=0, b=1, c=1, d=1) should equal 1", () =>
    expect(Easing.easeOutElastic(0, 1, 1, 1)).toBe(1));

  // t / d === 1
  test("easeOutElastic (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeOutElastic(1, 1, 1, 1)).toBe(2));

  // a > Math.abs(c)
  test("easeOutElastic (t=2, b=1, c=1, d=1, s=1, p=1, a=10) should equal 1.9999990463256836", () =>
    expect(Easing.easeOutElastic(2, 1, 1, 1, 1, 1, 10)).toBe(
      1.9999990463256836
    ));

  // a < Math.abs(c)
  test("easeOutElastic (t=2, b=1, c=10, d=1, s=1, p=1, a=1) should equal 10.999990463256836", () =>
    expect(Easing.easeOutElastic(2, 1, 10, 1, 1, 1, 1)).toBe(
      10.999990463256836
    ));

  // s, p, a === undefined
  test("easeOutElastic (t=2, b=1, c=10, d=1, s=undefined, p=undefined, a=undefined) should equal 11.000004768371582", () =>
    expect(
      Easing.easeOutElastic(2, 1, 10, 1, undefined, undefined, undefined)
    ).toBe(11.000004768371582));

  // t === 0
  test("easeInOutElastic (t=0, b=1, c=1, d=1) should equal 1", () =>
    expect(Easing.easeInOutElastic(0, 1, 1, 1)).toBe(1));

  // t / d /2 < 2
  test("easeInOutElastic (t=3, b=2, c=2, d=5) should equal 4.234923155196477", () =>
    expect(Easing.easeInOutElastic(3, 2, 2, 5)).toBe(4.234923155196477));

  // a > Math.abs(c)
  test("easeInOutElastic (t=2, b=1, c=1, d=1, s=1, p=1, a=10) should equal 1.9999999995343387", () =>
    expect(Easing.easeInOutElastic(2, 1, 1, 1, 1, 1, 10)).toBe(
      1.9999999995343387
    ));

  // a < Math.abs(c)
  test("easeInOutElastic (t=2, b=1, c=10, d=1, s=1, p=1, a=1) should equal 10.999999995343387", () =>
    expect(Easing.easeInOutElastic(2, 1, 10, 1, 1, 1, 1)).toBe(
      10.999999995343387
    ));

  // p === undefined
  test("easeInOutElastic (t=2, b=1, c=10, d=1, s=1, p=undefined, a=1) should equal 11.000000002328306", () =>
    expect(Easing.easeInOutElastic(2, 1, 10, 1, 1, undefined, 1)).toBe(
      11.000000002328306
    ));

  // t < 1
  test("easeInOutElastic (t=8, b=1, c=10, d=2, s=1, p=1, a=1) should equal 1.15625", () =>
    expect(Easing.easeInOutElastic(0.5, 1, 10, 2, 1, 1, 1)).toBe(1.15625));

  test("easeInOutElastic (t=8, b=1, c=10, d=8, s=1, p=undefined, a=1) should equal 11", () =>
    expect(Easing.easeInOutElastic(8, 1, 10, 8, 1, undefined, 1)).toBe(11));

  test("easeInOutElastic (t=8, b=1, c=10, d=8, s=1, p=2, a=undefined) should equal 11", () =>
    expect(Easing.easeInOutElastic(8, 1, 10, 8, 1, 2)).toBe(11));
});

describe("Back function tests:", () => {
  test("easeInBack (t=1, b=1, c=1, d=1, s=undefined) should equal 1.9999999999999998", () =>
    expect(Easing.easeInBack(1, 1, 1, 1)).toBe(1.9999999999999998));

  test("easeInBack (t=1, b=1, c=1, d=1, s=1) should equal 2", () =>
    expect(Easing.easeInBack(1, 1, 1, 1, 1)).toBe(2));

  test("easeOutBack (t=1, b=1, c=1, d=1, s=undefined) should equal 2", () =>
    expect(Easing.easeOutBack(1, 1, 1, 1)).toBe(2));

  test("easeOutBack (t=1, b=1, c=1, d=1, s=1) should equal 2", () =>
    expect(Easing.easeOutBack(1, 1, 1, 1, 1)).toBe(2));

  test("easeInOutBack (t=1, b=1, c=1, d=1, s=1) should equal 2", () =>
    expect(Easing.easeInOutBack(1, 1, 1, 1, 1)).toBe(2));

  test("easeInOutBack (t=2, b=2, c=3, d=5) should equal 2.2697773760000004", () =>
    expect(Easing.easeInOutBack(2, 2, 3, 5)).toBe(2.2697773760000004));
});

describe("Bounce function tests:", () => {
  test("easeOutBounce (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeOutBounce(1, 1, 1, 1)).toBe(2));

  // (t /= d) < 1 / 2.75
  test("easeOutBounce (t=0.3, b=1, c=1, d=1) should equal 1.680625", () =>
    expect(Easing.easeOutBounce(0.3, 1, 1, 1)).toBe(1.680625));

  // (t /= d) < 2 / 2.75
  test("easeOutBounce (t=0.7, b=1, c=1, d=1) should equal 1.930625", () =>
    expect(Easing.easeOutBounce(0.7, 1, 1, 1)).toBe(1.930625));

  // (t /= d) < 2.5 / 2.75
  test("easeOutBounce (t=0.9, b=1, c=1, d=1) should equal 1.988125", () =>
    expect(Easing.easeOutBounce(0.9, 1, 1, 1)).toBe(1.988125));

  test("easeInBounce (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeInBounce(1, 1, 1, 1)).toBe(2));

  test("easeInOutBounce (t=1, b=1, c=1, d=1) should equal 2", () =>
    expect(Easing.easeInOutBounce(1, 1, 1, 1)).toBe(2));

  // t < d / 2
  test("easeInOutBounce (t=1, b=1, c=1, d=3) should equal 1.0798611111111112", () =>
    expect(Easing.easeInOutBounce(1, 1, 1, 3)).toBe(1.0798611111111112));
});
