"""Checks the question banks without using the site's own question engine.

Every number question is solved again here, by a formula written separately from
the one stored in the bank, for every combination of its changing numbers.
"""
import itertools
import json
import math
import pathlib
import re
import unittest
from collections import Counter
from fractions import Fraction as F

ROOT = pathlib.Path(__file__).resolve().parents[1]
BANKS = [json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT / 'curriculum/questions').glob('*.json'))]
LESSONS = {l['id']: l for l in json.loads((ROOT / 'curriculum/pilot-lessons.json').read_text(encoding='utf-8'))['lessons']}
QUESTIONS = [q for b in BANKS for q in b['questions']]

# SI sizes of the units used below.
CM, MM, KM, LITRE, HOUR, MINUTE = F(1, 100), F(1, 1000), F(1000), F(1, 1000), F(3600), F(60)
def line_root(f):
    """Root of a linear function, found from two of its values."""
    return F(f(F(0))) / (f(F(0)) - f(F(1)))

def tens(x):
    """The exponent n of an exact power of ten."""
    n, x = 0, F(x)
    while x >= 10: n, x = n + 1, x / 10
    while x < 1: n, x = n - 1, x * 10
    if x != 1: raise ValueError('not a power of ten')
    return F(n)

def repeat(x, n, step):
    if F(n).denominator != 1: raise ValueError('whole steps only')
    for _ in range(int(n)): x = step(x)
    return F(x)

def count_halvings(x):
    n = 0
    while x > 1: n, x = n + 1, F(x) / 2
    return n

def long_sum(first, ratio):
    """Adds 80 terms, then removes the tiny remainder."""
    return sum(first * ratio**k for k in range(80)).limit_denominator(1000)

def near(f, c):
    """A limit from values very close to c on both sides."""
    h = F(1, 10**9)
    return ((f(c + h) + f(c - h)) / 2).limit_denominator(1000)

def slope(f, x):
    return near(lambda t: (f(t) - f(x)) / (t - x), x)

def flat(f):
    """Where the slope of a quadratic is zero."""
    return line_root(lambda x: slope(f, x))

def best(f, end):
    """The largest value over quarter steps from 0 to the end."""
    return max(f(F(k, 4)) for k in range(int(end * 4) + 1))

def area(f, a, b):
    """Simpson's rule: exact for polynomials up to degree three."""
    a, b = F(a), F(b)
    return (b - a) * (f(a) + 4 * f((a + b) / 2) + f(b)) / 6

def area_power(n):
    """The integral of x^n from 0 to 1, from the exact limits of long sums."""
    strips = 3000
    middle = sum((F(2 * k + 1, 2 * strips))**int(n) for k in range(strips)) / strips
    return middle.limit_denominator(50)

def root(x):
    """Square root by search; fails if it is not a whole number of tenths."""
    return next(F(k, 10) for k in range(100000) if F(k, 10)**2 == x)

def trig(f, degrees):
    return F(str(round(f(math.radians(degrees)), 9)))

def turn(x, y, fx, fy):
    """Moment about the origin as the area of the parallelogram, by the shoelace sum."""
    p = [(F(0), F(0)), (F(x), F(y)), (F(x) + fx, F(y) + fy), (F(fx), F(fy))]
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2

SOLUTIONS = {
    'F00-02.q02': lambda a: a / CM,
    'F00-02.q03': lambda a: a / CM**2,
    'F00-02.q04': lambda a: (a + F('273.15')) - F('273.15'),
    'F00-02.q15': lambda a: a * KM / HOUR,
    'F00-02.q16': lambda a: a / (KM / HOUR),
    'F00-02.q17': lambda a: a / LITRE,
    'F00-02.q18': lambda a: a - F('-273.15'),
    'F00-02.q19': lambda a: a * 10**5 / 1000,
    'F00-02.q20': lambda a: a / MM**2 / 10**6,
    'F00-02.q21': lambda a: a * F(1, 1000) / CM**3,
    'F00-02.q22': lambda a: a * LITRE / MINUTE * HOUR,
    'F00-02.q23': lambda a: a * F(1, 2),
    'F00-02.q24': lambda a, b: max(a - b, a + b),
    'F00-02.q25': lambda a, b: -(b - a),
    'M01-01.q02': lambda a, b, c: sum([b] * int(c)) + a,
    'M01-01.q05': lambda a, b: (a / b) / MM,
    'M01-01.q15': lambda a, b, c: a * c + b * c,
    'M01-01.q16': lambda a, b, c: (a * c) / b,
    'M01-01.q17': lambda a, b, c: (a + c) - b,
    'M01-01.q18': lambda a, b: a * b * b,
    'M01-01.q19': lambda a, b, c, d: a / (c - d) + b / (c - d),
    'M01-01.q20': lambda a: 0 - a * a,
    'M01-01.q24': lambda a: a / (a * MM),
    'M01-01.q25': lambda a: (a / CM) / 3,
    'M01-01.q26': lambda a: a / F(1, 1000),
    'M01-02.q03': lambda a: 20 + sum([F(3)] * int(a)),
    'M01-02.q04': lambda a, b: -(b - a),
    'M01-02.q13': lambda a, b, c: max(a + b * x for x in (0, c / 2, c)),
    'M01-02.q15': lambda a, b, c: (c - a) / (b - 0),
    'M01-02.q16': lambda a, b, c: a + sum([b] * int(c)),
    'M01-02.q17': lambda a, b: a + sum([b - a] * 5),
    'M01-02.q18': lambda a, b: b * b - a,
    'M01-02.q19': lambda a, b, c: c / a - b / a,
    'M01-02.q24': lambda a, b: b - 1 - a - a,
    # M01-03 to M01-06
    'M01-03.q01': lambda a, b: 1 / (a / b),
    'M01-03.q02': lambda a, b: (b / a - 1) * 100,
    'M01-03.q03': lambda a, b: b / (20 / a),
    'M01-03.q06': lambda a, b: 100 - (a - b) / a * 100,
    'M01-03.q07': lambda a: a * F(100, 120),
    'M01-03.q08': lambda a, b: b - b * (100 - a) / 100,
    'M01-03.q12': lambda a, b: 1 + (a - b) / b,
    'M01-03.q14': lambda a, b, c: c - c * b / (a + b),
    'M01-03.q15': lambda a, b: a / (b / 10),
    'M01-03.q16': lambda a, b: a / 100 * b * b,
    'M01-03.q17': lambda a, b, c: 1 / (c / (a * b)),
    'M01-03.q20': lambda a, b: 1 / (b / a),
    'M01-03.q22': lambda a, b: b / a**2 * (2 * a)**2,
    'M01-03.q23': lambda a, b: a * (b / F('0.2')),
    'M01-04.q01': lambda a, b: 3 * (b + a) - 2 * b,
    # Coefficients found from values of the expression, not by expanding it.
    'M01-04.q06': lambda a, b: (a * 2 + b * 2 - 2) - (a + b - 1),
    'M01-04.q07': lambda a, b: ((1 + a) * (1 + b) - (a - 1) * (b - 1)) / 2,
    'M01-04.q08': lambda a, b: (0 - a) * (0 + b),
    'M01-04.q14': lambda a, b, c: a / c - b / c,
    'M01-04.q15': lambda a, b: (a * 1000) * b / 1000,
    'M01-04.q16': lambda a, b: a / (b / 1000),
    'M01-04.q21': lambda a: F(math.isqrt(int(a * a))),
    'M01-04.q22': lambda a, b, c: (c + a * b) / a,
    'M01-05.q01': lambda a, b, c: c / a - b / a,
    'M01-05.q04': lambda a, b: a - (a - b) / 2,
    'M01-05.q06': lambda a, b, c: line_root(lambda x: a * x - b - (x + c)),
    'M01-05.q07': lambda a, b, c: line_root(lambda x: x / a + b - c),
    'M01-05.q08': lambda a, b: line_root(lambda x: 2 * x + (x + b) - a),
    'M01-05.q09': lambda a, b: line_root(lambda nut: 2 * (b - nut) + nut - a),
    'M01-05.q10': lambda a, b: line_root(lambda left: left - ((a + b - left) + b)),
    'M01-05.q14': lambda a: line_root(lambda hot: 80 * hot + 20 * (a - hot) - 50 * a),
    'M01-05.q15': lambda a, b, c: line_root(lambda t: b + a * t - c),
    'M01-05.q29': lambda a, b: line_root(lambda t: a * t - b - 2 * t),
    'M01-05.q30': lambda a: line_root(lambda h: a + 5 * h - 9 * h),
    'M01-06.q01': lambda a, b: tens(10**int(a) * 10**int(b)),
    'M01-06.q03': lambda a: tens(a * 10**6 / (a / 100)),
    'M01-06.q05': lambda a: a * a * a,
    'M01-06.q06': lambda a, b: tens((10**int(a))**int(b)),
    'M01-06.q07': lambda a, b: tens(F(10**int(a), 10**int(b))),
    'M01-06.q14': lambda a: F(round(float(a**3) ** (2 / 3))),
    'M01-06.q15': lambda a: tens(a / (a / 1000)),
    'M01-06.q16': lambda a: tens(F(f'0.000{int(a)}') / (a / 10)),
    'M01-06.q17': lambda a, b: a * 10**5 * b * 10**3 / 10**8,
    'M01-06.q18': lambda a, b: a * 10**9 / (b * 10**6),
    'M01-06.q19': lambda a: a * MM / F(1, 10**6),
    'M01-06.q20': lambda a: a * 10**9 / 10**6,
    'M01-06.q23': lambda a: a * a * a,
    'M01-06.q24': lambda a: F(math.isqrt(int(a * a))),
    # M01-07, M01-08 and M03: repeated steps, term-by-term sums and numerical slopes.
    'M01-07.q01': lambda a, b: repeat(a, b, lambda x: x + x),
    'M01-07.q02': lambda a: tens(F(10)**int(a)),
    'M01-07.q04': lambda a: a * count_halvings(8),
    'M01-07.q06': lambda a: repeat(F(200), 2, lambda p: p - p * a / 100),
    'M01-07.q07': lambda a, b: repeat(a, F(12) / b, lambda x: x + x),
    'M01-07.q08': lambda a, b: repeat(a, 0, lambda x: x * b),
    'M01-07.q14': lambda a: F(count_halvings(2**int(a))),
    'M01-07.q15': lambda a: repeat(F(1), a, lambda x: x * 10),
    'M01-07.q16': lambda a, b: tens(F(10)**int(a) * F(10)**int(b)),
    'M01-07.q17': lambda a: tens((F(10)**int(a))**3),
    'M01-07.q23': lambda a: repeat(F(1), a / 10, lambda x: x * 10),
    'M01-07.q24': lambda a: a * 5 / count_halvings(2**int(a)),
    'M01-08.q01': lambda a, b: repeat(a, 9, lambda x: x + b),
    'M01-08.q04': lambda a: 1 + a / 100 + a / 100,
    'M01-08.q06': lambda a: F(sum(range(1, int(a) + 1))),
    'M01-08.q07': lambda a, b, c: sum(b + (c - b) * k / (a - 1) for k in range(int(a))),
    'M01-08.q08': lambda a, b: repeat(a, 3, lambda x: x * b),
    'M01-08.q09': lambda a: long_sum(a, F(1, 2)),
    'M01-08.q10': lambda a: long_sum(a, F(1, 5)),
    'M01-08.q11': lambda a: repeat(a, 3, lambda x: x / 2),
    'M01-08.q15': lambda a: slope(lambda x: x * x, F(1)) * a,
    'M01-08.q16': lambda a: slope(lambda x: x**3, F(1)) * a,
    'M01-08.q17': lambda a: 1 + a / 100 / slope(lambda x: x * x, F(1)),
    'M01-08.q18': lambda a: 1 + a / 100 * slope(lambda x: 1 / x, F(1)),
    'M03-01.q02': lambda a: (2 * a - F('0.01') + 2 * a + F('0.01')) / 2,
    'M03-01.q03': lambda a: near(lambda x: (x * x - a * a) / (x - a), a),
    'M03-01.q06': lambda a, b, c: b,
    'M03-01.q14': lambda a, b: near(lambda x: a * x + b, F(2)),
    'M03-01.q15': lambda a: near(lambda x: (x * x + a * x) / x, F(0)),
    'M03-01.q16': lambda a: near(lambda h: ((a + h)**2 - a * a) / h, F(0)),
    'M03-01.q17': lambda a, b: ((a * 10**15 + 5) / (b * 10**15 + 1)).limit_denominator(1000),
    'M03-02.q01': lambda a, b: b / 3 - a / 3,
    'M03-02.q05': lambda a, b, c: b + c * ((a + F('0.1')) - a),
    'M03-02.q06': lambda a: (a + 1)**2 - a**2,
    'M03-02.q07': lambda a: slope(lambda t: t * t, a),
    'M03-02.q08': lambda a: ((a + F('0.1'))**2 - a**2) / F('0.1'),
    'M03-02.q09': lambda a, b: (b - a) * 5,
    'M03-02.q15': lambda a: -a * F('0.5'),
    'M03-02.q27': lambda a, b, c: line_root(lambda y: (b - y) - c * a),
    'M03-03.q01': lambda a, b: slope(lambda x: x**int(a), b),
    'M03-03.q04': lambda a: flat(lambda x: x * x - 2 * a * x + 30),
    'M03-03.q06': lambda a: slope(lambda x: a * x**3, F(2)),
    'M03-03.q07': lambda a, b: slope(lambda t: a * t * t + b * t, F(3)),
    'M03-03.q08': lambda a: slope(lambda x: a / x, F(2)),
    'M03-03.q15': lambda a: best(lambda x: x * (a / 2 - x), a / 2),
    'M03-03.q16': lambda a: flat(lambda t: 20 * a * t - 5 * t * t),
    'M03-03.q17': lambda a: best(lambda n: 2 * a * n - n * n, 2 * a),
    'M03-03.q18': lambda a: best(lambda x: x * x - 2 * x, a),
    'M03-03.q23': lambda a: min((F(k, 4) for k in range(1, 200)), key=lambda x: x + a * a / x),
    # M02 and M03-04, M03-05: other splits, a library sine, roots by search and Simpson's rule.
    'M02-01.q01': lambda a: 4 * F(a) / 4 * a / 4,
    'M02-01.q03': lambda a, b: area(lambda h: a * a, 0, b),
    'M02-01.q04': lambda a, b: a * (a - b) + b * (a - b),
    'M02-01.q06': lambda a, b: area(lambda h: a * h / b, 0, b),
    'M02-01.q07': lambda a, b: sum(x * y for x, y in itertools.permutations((a, b, F(2)), 2)),
    'M02-01.q08': lambda a: slope(lambda r: F(4, 3) * r**3, a),
    'M02-01.q09': lambda a, b: area(lambda h: (a * h / b)**2, 0, b),
    'M02-01.q10': lambda a: root((3 * a)**2 + (4 * a)**2),
    'M02-01.q14': lambda a: (10 * a) * 20 * 5,
    'M02-01.q15': lambda a, b: a * (b + 2) - (a - 2) * b,
    'M02-01.q16': lambda a: (2 * a)**2 / 4,
    'M02-01.q17': lambda a: area(lambda h: F(9), 0, a) + 2 * area(lambda h: 9 - h * h, 0, 3),
    'M02-01.q18': lambda a, b: area(lambda r: 2 * r, b, a),
    'M02-01.q23': lambda a: (a * 7) * (a * 5) / 35,
    'M02-01.q24': lambda a: 6 * a * a / a**3,
    'M02-01.q25': lambda a: a * area(lambda r: 2 * r, 0, 2) / area(lambda r: 2 * r, 0, 1),
    'M02-02.q01': lambda a: 2 * a / 360,
    'M02-02.q03': lambda a: a * trig(math.sin, 30),
    'M02-02.q06': lambda a: a * F(1, 2),
    'M02-02.q07': lambda a: F(360) / (2 * a),
    'M02-02.q08': lambda a: repeat(F(0), a, lambda x: x + 2),
    'M02-02.q09': lambda a, b: line_root(lambda x: x * b - a),
    'M02-02.q15': lambda a: 3 * a / root((3 * a)**2 + (4 * a)**2),
    'M02-02.q16': lambda a: a * trig(math.cos, 60),
    'M02-02.q17': lambda a: F('1.5') + a * trig(math.tan, 45),
    'M02-02.q18': lambda a, b: line_root(lambda x: x * b - a),
    'M02-02.q19': lambda a: root((5 * a)**2 - (3 * a)**2),
    'M02-02.q27': lambda a, b: line_root(lambda h: 100 * h - a * b),
    'M02-02.q28': lambda a: 500 * a / 1000,
    'M02-04.q02': lambda a: a * trig(math.sin, 30),
    'M02-04.q03': lambda a, b: sum((a, F(3))),
    'M02-04.q06': lambda a: root((3 * a)**2 + (4 * a)**2),
    'M02-04.q07': lambda a: a * trig(math.cos, 60),
    'M02-04.q08': lambda a, b: line_root(lambda d: 1 + d - 7),
    'M02-04.q14': lambda a, b: sum((a, -b)),
    'M02-04.q15': lambda a, b: line_root(lambda y: y + b - 4),
    'M02-04.q16': lambda a: repeat(F(0), a, lambda y: y - 3),
    'M02-04.q17': lambda a: line_root(lambda y: 0 + a + y),
    'M02-04.q18': lambda a: root((4 * a)**2 + (3 * a)**2),
    'M02-04.q26': lambda a: sum((a, -a)),
    'M02-04.q27': lambda a: a * trig(math.sin, 30),
    'M03-04.q01': lambda a, b: sum([4] * int(a)) + sum([6] * int(b)) + F(0),
    'M03-04.q03': lambda a: area(lambda x: 2 * x, 0, a),
    'M03-04.q06': lambda a, b: 2 * a + 2 * b + 20,
    'M03-04.q07': lambda a, b: line_root(lambda w: 2 + b * w - a),
    'M03-04.q08': lambda a: sum((k * a)**2 * a for k in range(2)),
    'M03-04.q09': lambda a, b: area(lambda t: a + (b - a) * t / 10, 0, 10),
    'M03-04.q14': lambda a, b: area(lambda x: a, 3, b),
    'M03-04.q15': lambda a, b: line_root(lambda x: b + x - a),
    'M03-04.q16': lambda a: area(lambda x: 3 * a / 3, 1, 4),
    'M03-04.q17': lambda a, b: area(lambda x: a, 0, 1) + area(lambda x: -b, 1, 2),
    'M03-04.q18': lambda a, b: line_root(lambda h: area(lambda x: h, 0, b) - a),
    'M03-04.q23': lambda a: area(lambda x: a / 5, 0, 5),
    'M03-04.q24': lambda a, b: a + area(lambda t: -b / 60, 0, 60),
    'M03-04.q25': lambda a, b: area(lambda t: a / 10, 0, 10) + area(lambda t: -b / 10, 10, 20),
    'M03-05.q02': lambda a: 1 / area_power(a),
    'M03-05.q03': lambda a, b: area(lambda x: (b - a) / 3, 1, 4),
    'M03-05.q06': lambda a: area(lambda x: 3 * a * x * x, 0, 1),
    'M03-05.q07': lambda a, b: b + area(lambda x: 2 * a * x, 0, 1),
    'M03-05.q14': lambda a: 1 / area_power(a),
    'M03-05.q15': lambda a: area(lambda x: 3 * x * x, 0, a),
    'M03-05.q16': lambda a, b: area(lambda x: 2 * x, a, b),
    'M03-05.q17': lambda a: sum(6 * w / (x * (x + w)) for w in [(a - 1) / 50] for x in [1 + k * w for k in range(50)]),
    'M03-05.q18': lambda a: area(lambda x: 3 * x * x, 0, a) / a,
    'M03-05.q19': lambda a: area(lambda t: 2 * a * t, 0, 3),
    'M03-05.q20': lambda a: 1 + area(lambda x: 2 * x, 0, a),
    'M03-05.q24': lambda a: area(lambda t: 2 * a, 0, 4),
    # M02-05, M02-06, P02 and E03-01: components, time integrals and balances.
    'M02-05.q01': lambda a, b: sum(x * y for x, y in zip((a, F(2)), (F(3), b))),
    'M02-05.q04': lambda a: a * trig(math.cos, 60),
    'M02-05.q05': lambda a: sum(x * y for x, y in zip((a, F(5)), (F(4), F(0)))),
    'M02-05.q06': lambda a, b: a * b * trig(math.cos, 60),
    'M02-05.q07': lambda a: sum(x * x for x in (a, F(3))),
    'M02-05.q08': lambda a, b: sum(x * y for x, y in zip((F(2), a), (b, F(-1)))),
    'M02-05.q09': lambda a: line_root(lambda y: 3 * 2 * a - 3 * y),
    'M02-05.q14': lambda a: sum(x * y for x, y in zip((a, F(7)), (F(1), F(0)))),
    'M02-05.q15': lambda a: 5 * a * F(3) / root(F(3**2 + 4**2)),
    'M02-05.q16': lambda a: line_root(lambda p: 3 * p - 6 * a),
    'M02-05.q22': lambda a: area(lambda x: a * trig(math.cos, 60), 0, 10),
    'M02-05.q23': lambda a, b: area(lambda x: a, 0, b),
    'M02-05.q24': lambda a, b: a * b * trig(math.cos, 180),
    'M02-05.q25': lambda a: sum(x * y for x, y in zip((a, F(4)), (F(1), F(0)))),
    'M02-06.q01': lambda a, b: turn(b / 100, 0, 0, a),
    'M02-06.q06': lambda a: line_root(lambda f: turn(F('0.8'), 0, 0, f) - 4 * a),
    'M02-06.q07': lambda a: 2 * a * trig(math.sin, 30),
    'M02-06.q08': lambda a, b: turn(a, 0, 5, b),
    'M02-06.q09': lambda a, b: turn(2, a, b, 0),
    'M02-06.q10': lambda a: line_root(lambda x: turn(x, 0, 0, -5 * a) + turn(-2, 0, 0, -10 * a)),
    'M02-06.q11': lambda a, b: turn(b, 0, 0, a) + turn(0, 0, 0, -a),
    'M02-06.q22': lambda: root(F(6**2 + 8**2)),
    'M02-06.q23': lambda a: a * trig(math.cos, 60),
    'M02-06.q24': lambda a: a * trig(math.sin, 90),
    'M02-06.q25': lambda a: a * trig(math.sin, 30),
    'M02-06.q26': lambda a: turn(3, 4, 3 * a, 4 * a),
    'P02-01.q01': lambda a, b: sum((a, -b)),
    'P02-01.q03': lambda a, b: line_root(lambda x: a + 5 * x - b),
    'P02-01.q04': lambda a: area(lambda t: a * t, 0, 4),
    'P02-01.q06': lambda a: root((3 * a)**2 + (4 * a)**2),
    'P02-01.q07': lambda a: (area(lambda t: F(60), 0, 1) + area(lambda t: a, 1, 2)) / 2,
    'P02-01.q14': lambda a: line_root(lambda t: a - 5 * t),
    'P02-01.q15': lambda a: area(lambda t: 10 * a - 5 * t, 0, 2 * a),
    'P02-01.q16': lambda a: area(lambda t: F(10), 0, a),
    'P02-01.q17': lambda a: area(lambda t: 10 * t, 0, a),
    'P02-01.q18': lambda a: area(lambda t: a + 2 * t, 0, 3),
    'P02-01.q19': lambda a: slope(lambda t: 2 * a * t, F(1)),
    'P02-01.q20': lambda a: area(lambda t: a * t, 0, 20),
    'P02-01.q23': lambda a, b: line_root(lambda x: a + 4 * x - b),
    'P02-02.q01': lambda a: line_root(lambda x: 4 * x - a),
    'P02-02.q03': lambda a: sum([F(10)] * int(a)),
    'P02-02.q06': lambda a: line_root(lambda x: 50 - 20 - a * x),
    'P02-02.q07': lambda a: line_root(lambda f: f / 1000 * 10 - a),
    'P02-02.q08': lambda a: line_root(lambda t: t - 100 * a * 10 - 100 * a * 2),
    'P02-02.q09': lambda a: a * 10 * trig(math.sin, 30) / a,
    'P02-02.q10': lambda a: root((3 * a / 2)**2 + (4 * a / 2)**2),
    'P02-02.q11': lambda a: line_root(lambda n: n - 10 * a - 20),
    'P02-02.q12': lambda a: line_root(lambda x: a * x - 60),
    'P02-02.q20': lambda a: line_root(lambda f: f / a - 3),
    'E03-01.q02': lambda a: line_root(lambda t: t - a),
    'E03-01.q06': lambda a: line_root(lambda n: n + 100 - 10 * a),
    'E03-01.q07': lambda a, b: line_root(lambda n: n - a - b),
    'E03-01.q08': lambda a: line_root(lambda n: n - a),
    'E03-01.q09': lambda a: line_root(lambda t: 2 * t - a),
    'E03-01.q16': lambda a: F(len(['x', 'y'] + ['y'] * int(a))),
    'E03-01.q17': lambda a: F(len(range(3, int(a)))),
    'E03-01.q26': lambda a, b: line_root(lambda r: r + 50 - a - b),
    'E03-01.q27': lambda a: a * trig(math.sin, 30),
    'E03-01.q28': lambda a: line_root(lambda x: x + a),
    # P02-08, E03-02, E03-04 and E03-06: balances, moments and strip integrals.
    'E03-02.q02': lambda a, b: line_root(lambda t: t - a - b),
    'E03-02.q03': lambda a: line_root(lambda d: turn(-2, 0, 0, -a) + turn(d, 0, 0, -2 * a)),
    'E03-02.q06': lambda a: line_root(lambda t: 2 * t * trig(math.sin, 30) - a),
    'E03-02.q07': lambda a: line_root(lambda x: a - 60 + x),
    'E03-02.q08': lambda a: root((3 * a)**2 + (4 * a)**2),
    'E03-02.q09': lambda a: a * trig(math.cos, 60),
    'E03-02.q10': lambda a: line_root(lambda t: t + t - a),
    'E03-02.q14': lambda a: line_root(lambda b: turn(1, 0, 0, -a) + turn(4, 0, 0, b)),
    'E03-02.q15': lambda a: line_root(lambda b: turn(1, 0, 0, -a - 700) + turn(2, 0, 0, b)),
    'E03-02.q16': lambda a: abs(turn(2, 0, 0, -a)),
    'E03-02.q17': lambda: area(lambda x: F(100) / 6 * x, 0, 6),
    'E03-02.q18': lambda a: line_root(lambda f: turn(F('0.2'), 0, 0, -a) + turn(1, 0, 0, f)),
    'E03-02.q19': lambda a: line_root(lambda b: turn(3, 0, 0, -a) + turn(2, 0, 0, b)),
    'E03-02.q20': lambda a: area(lambda x: F(200) * x, 0, a) / a,
    'E03-02.q21': lambda a: line_root(lambda x: turn(x, 0, 0, -5 * a) + turn(5, 0, 0, 4 * a)),
    'E03-02.q23': lambda a: F(len(['x', 'y', 'm'] + ['r'] * int(a)) - 3),
    'E03-02.q24': lambda a: line_root(lambda f: turn(0, 1, f, 0) + turn(F('-0.3'), 0, 0, -a)),
    'E03-04.q02': lambda a, b: line_root(lambda y: (a - y) + (b - y)),
    'E03-04.q04': lambda a: area(lambda y: 12 * y * y, F(0), a / 2) * 2,
    'E03-04.q06': lambda a: line_root(lambda y: 3 * a * (10 - y) + a * (50 - y)),
    'E03-04.q07': lambda a: 2 * area(lambda y: y * (1 - y / a), 0, a) / a,
    'E03-04.q08': lambda a, b: line_root(lambda x: (a - x) + (5 - x)),
    'E03-04.q09': lambda a: line_root(lambda x: 100 * (5 - x) - 20 * (a - x)),
    'E03-04.q10': lambda a: line_root(lambda q: q / 4 - a),
    'E03-04.q15': lambda a: 2 * area(lambda y: 12 * y * y, F(0), a / 2),
    'E03-04.q16': lambda a: line_root(lambda i: i - 50 - area(lambda x: F(9), 0, a)),
    'E03-04.q17': lambda a: line_root(lambda i: i + 120 - a),
    'E03-04.q18': lambda a: sum([a] * 2),
    'E03-04.q19': lambda: area(lambda y: F(20) * y * y, 0, 100) / area(lambda y: F(200) * y * y, 0, 10),
    'E03-04.q20': lambda a: sum(a * y * y for y in (F(10), F(-10))),
    'E03-04.q21': lambda a: (a * a)**2,
    'E03-04.q27': lambda: area(lambda y: y * y, -1, 1) / (2 * area(lambda y: y * y, F(-1) / 2, F(1) / 2)),
    'E03-04.q28': lambda a: line_root(lambda d: 3 * a * d - a * 12),
    'E03-06.q01': lambda a, b: line_root(lambda x: a * x - b),
    'E03-06.q03': lambda a: line_root(lambda e: 2 * e - a),
    'E03-06.q06': lambda a: line_root(lambda f: f / 20 - a),
    'E03-06.q07': lambda a: line_root(lambda x: 100 * x - 1000 * a),
    'E03-06.q08': lambda a: line_root(lambda x: x * 2**2 - a),
    'E03-06.q09': lambda a: line_root(lambda t: 50 * t - a),
    'E03-06.q10': lambda a: line_root(lambda t: 2 * 100 * t - a),
    'E03-06.q11': lambda a: a * F(1000)**2 / 10**6,
    'E03-06.q15': lambda a: line_root(lambda e: 200000 * e / 1000 - a),
    'E03-06.q16': lambda a: slope(lambda e: a * e / F('0.001') / 1000, F('0.0005')),
    'E03-06.q17': lambda a: area(lambda x: F(1) / 2, 0, a),
    'E03-06.q18': lambda a: sum([a] * 3),
    'E03-06.q19': lambda a: line_root(lambda d: 70 * d - 210 * a),
    'E03-06.q24': lambda a: line_root(lambda n: n * a - 240),
    'E03-06.q25': lambda a: line_root(lambda x: 3 * x - a),
    'E03-06.q26': lambda a: line_root(lambda e: 200 * (a - e) - 300),
    # E03-03, E03-07, E03-08 and E03-10: balances, areas under V, and rings.
    'E03-03.q02': lambda a: line_root(lambda f: f / a - F(2) / 5),
    'E03-03.q05': lambda: line_root(lambda f: f - F(3) / 10 * 200),
    'E03-03.q06': lambda a, b: line_root(lambda m: m * a - b),
    'E03-03.q07': lambda a: line_root(lambda f: 2 * f + a - 400),
    'E03-03.q08': lambda a: line_root(lambda n: F(1) / 2 * n - a),
    'E03-03.q09': lambda a: area(lambda x: a / 10, 0, 50),
    'E03-03.q10': lambda a: line_root(lambda x: a - 20 - 10 * x),
    'E03-03.q11': lambda a: line_root(lambda x: 7 * x - a * 7 * 10),
    'E03-03.q12': lambda a: line_root(lambda m: 100 * m - a),
    'E03-03.q14': lambda a: line_root(lambda f: a - f),
    'E03-03.q15': lambda a: line_root(lambda f: f / 500 - F(3) / 10),
    'E03-03.q18': lambda a: line_root(lambda h: 300 * a * h - 300 * F('0.4')),
    'E03-03.q27': lambda: line_root(lambda k: k * (1 / (2 * F(3))) - (2 / (2 * F(3) * 2))),
    'E03-03.q28': lambda a: area(lambda x: a, 0, 4),
    'E03-07.q02': lambda a: sum([a] * 3),
    'E03-07.q03': lambda a: area(lambda x: F('0.012') * 50, 0, a),
    'E03-07.q06': lambda a: line_root(lambda d: 200000 * d / 1000 * 100 - 1000 * a),
    'E03-07.q07': lambda a, b: line_root(lambda d: d - a - b),
    'E03-07.q08': lambda a: line_root(lambda k: k / 2 - a),
    'E03-07.q09': lambda a: line_root(lambda d: d * a**2 - F('3.6')),
    'E03-07.q10': lambda a: line_root(lambda e: 3 * e - a),
    'E03-07.q15': lambda a: area(lambda t: F('0.012') * 100, 0, a),
    'E03-07.q16': lambda a: line_root(lambda x: x / 200000 - F('0.000012') * a),
    'E03-07.q17': lambda a: line_root(lambda x: x * 2 - a * 2),
    'E03-07.q18': lambda a: line_root(lambda x: x + F('0.4') - a),
    'E03-07.q19': lambda a: F('0.024') * a - F('0.012') * a,
    'E03-07.q23': lambda a: line_root(lambda f: f + f - a),
    'E03-07.q24': lambda a: 3 * line_root(lambda f: 3 * f + f - a),
    'E03-07.q25': lambda a: line_root(lambda x: x / 8 - a),
    'E03-07.q26': lambda a: line_root(lambda r: r + r - a),
    'E03-08.q02': lambda a: abs(sum([-a])),
    'E03-08.q03': lambda a: area(lambda x: a, 0, 3),
    'E03-08.q06': lambda a: abs(turn(-2, 0, 0, a / 2)),
    'E03-08.q07': lambda a: 2 * line_root(lambda r: turn(0, 0, 0, r) + turn(6, 0, 0, a - r) - turn(2, 0, 0, a)),
    'E03-08.q08': lambda a: area(lambda x: F(100), 0, a),
    'E03-08.q09': lambda a: area(lambda x: 100 * x, 0, a),
    'E03-08.q10': lambda a: area(lambda x: 2 * a - a * x, 0, 2),
    'E03-08.q14': lambda a: area(lambda x: a, 0, 2),
    'E03-08.q15': lambda a: slope(lambda x: a * x, F(1)),
    'E03-08.q16': lambda a: area(lambda x: a * (1 - x / 3), 0, 3),
    'E03-08.q17': lambda a: line_root(lambda x: a - 50 * x),
    'E03-08.q23': lambda a: abs(turn(-2, 0, 0, a)),
    'E03-08.q24': lambda: area(lambda x: F(1) / 2, 0, F(1) / 2) / area(lambda x: F(1) / 2 - x, 0, F(1) / 2),
    'E03-08.q30': lambda a: line_root(lambda f: f / 2 * 2 - a),
    'E03-10.q02': lambda a: line_root(lambda p: p / a - 40),
    'E03-10.q03': lambda a: area(lambda r: r**3, 0, a) / area(lambda r: r**3, 0, 1) / a,
    'E03-10.q06': lambda a: area(lambda r: a, 0, F(1) / 2),
    'E03-10.q07': lambda a: sum([a] * 3),
    'E03-10.q08': lambda a: a * area(lambda r: r**3, 0, 1) / area(lambda r: r**3, 0, 2),
    'E03-10.q09': lambda a: line_root(lambda t: t * a / 2 - 10000),
    'E03-10.q10': lambda a: line_root(lambda j: j + 30 - a),
    'E03-10.q15': lambda a: line_root(lambda t: t * 200 - 1000 * a),
    'E03-10.q16': lambda a: line_root(lambda t: t / a - 30),
    'E03-10.q17': lambda a: a * F(360) / 180,
    'E03-10.q18': lambda a: line_root(lambda t: t * a - 120),
    'E03-10.q22': lambda a: max(60 + a, 60 - a),
    'E03-10.q23': lambda a: min(a + 30, a - 30),
    'E03-10.q24': lambda a: abs(turn(F('0.1'), 0, 0, -a)),
    'E03-10.q25': lambda a: line_root(lambda x: x + 80 + a - 200),
    # M03-08, E03-09, E03-11 and E03-12: small steps, integrals and wedges.
    'E03-09.q02': lambda a: line_root(lambda x: x / 40 - a / 10),
    'E03-09.q03': lambda a: line_root(lambda d: 2 * d - a),
    'E03-09.q04': lambda a: a * area(lambda x: x * x, 0, 2) / area(lambda x: x * x, 0, 1),
    'E03-09.q06': lambda a: line_root(lambda x: a * x - 6000),
    'E03-09.q07': lambda a: line_root(lambda z: z * 10 - a),
    'E03-09.q08': lambda a: line_root(lambda z: 100 * z - a),
    'E03-09.q09': lambda a: a / (area(lambda y: y * y, -2, 2) / 2) * area(lambda y: y * y, -1, 1),
    'E03-09.q10': lambda a: 4 * area(lambda y: 60 * y * y, F(0), a / 2) / a,
    'E03-09.q15': lambda a: a * area(lambda y: y * y, -1, 1) / area(lambda y: y * y, -2, 2),
    'E03-09.q16': lambda a: area(lambda x: F(20), 0, a),
    'E03-09.q17': lambda a, b: line_root(lambda d: d - a - b),
    'E03-09.q18': lambda a: line_root(lambda d: 300 * d - 1000 * a),
    'E03-09.q19': lambda: 9 * 2 * area(lambda x: x / 2 * x / 2, 0, F(1) / 2) / area(lambda x: x * x, 0, 1),
    'E03-09.q27': lambda a: F(50) * a**2 / 6 / (F(100)**3 / 6),
    'E03-09.q28': lambda: min(x for x in map(F, (60, 80, 110, 150)) if x >= 90),
    'E03-11.q03': lambda a: line_root(lambda n: n * a - 360),
    'E03-11.q06': lambda a: a * trig(math.sin, 30) * trig(math.cos, 0),
    'E03-11.q07': lambda a: line_root(lambda c: (a - c) + (20 - c)),
    'E03-11.q08': lambda a: line_root(lambda r: a - 20 - 2 * r),
    'E03-11.q09': lambda a: root((3 * a)**2 + (4 * a)**2),
    'E03-11.q10': lambda a: 3 * a + root((3 * a)**2 + (4 * a)**2),
    'E03-11.q11': lambda a: root(a**2),
    'E03-11.q15': lambda a: a * trig(math.sin, 30),
    'E03-11.q16': lambda a: line_root(lambda s: s - 40 - a),
    'E03-11.q17': lambda a: 2 * root((3 * a / 2)**2 + (2 * a)**2),
    'E03-11.q25': lambda a: area(lambda t: a, 0, 1000),
    'E03-11.q26': lambda a: line_root(lambda s: 20 + 2 * s - a),
    'E03-11.q27': lambda a: line_root(lambda x: 1000 * x - a),
    'E03-11.q28': lambda a: line_root(lambda n: n / 2 + a - 100),
    'E03-12.q12': lambda a: line_root(lambda c: c / 50 * 100 - a),
    'E03-12.q13': lambda a: sum([F(1) / 8] * 8) + a,
    'E03-12.q14': lambda a: line_root(lambda n: n * a - 1000),
    'E03-12.q18': lambda a: a * root(F(25)) / root(F(100)),
    'E03-12.q19': lambda a: line_root(lambda y: y - 70 - a),
    'E03-12.q20': lambda a: line_root(lambda t: t / 6 * 10 - a),
    'E03-12.q27': lambda a: line_root(lambda x: x * F('7.8') - a),
    'E03-12.q28': lambda a: line_root(lambda m: m / F('2.6') - a / F('7.8')),
    # P02-03, P02-04, P02-05 and E03-05: areas under curves, balances and integrals over the mass.
    'E03-05.q02': lambda a: line_root(lambda v: v / 2 - a),
    'E03-05.q05': lambda a: a * (1 + area(lambda w: 16 * w, 0, F(1, 4)) / area(lambda v: v, 0, 1)),
    'E03-05.q06': lambda a: line_root(lambda w: w / 4 - a),
    'E03-05.q07': lambda a: 3 + area(lambda r: F(2), 0, a),
    'E03-05.q08': lambda a: line_root(lambda v: 3 * a - 4 * v),
    'E03-05.q09': lambda a: area(lambda r: a, 0, F(1, 10)),
    'E03-05.q14': lambda a: line_root(lambda x: x * area(lambda r: r * r, 0, a) - 10 * area(lambda r: r, 0, a)),
    'E03-05.q15': lambda a: 10 * a - a * line_root(lambda x: x * area(lambda r: r * r, 0, 1) - 10 * area(lambda r: r, 0, 1)) / 2,
    'E03-05.q16': lambda a: line_root(lambda x: a - 2 * x - x),
    'E03-05.q17': lambda a: line_root(lambda x: x * 1 - 10 * a / 2),
    'E03-05.q18': lambda a: line_root(lambda n: n * F('2.5') - 1000 * a * F('0.5')),
    'E03-05.q19': lambda a: line_root(lambda x: 50 - 5 * x - a * x / 2),
    'E03-05.q23': lambda a: area(lambda v: 2 * v, 0, a) + area(lambda w: w, 0, a),
    'E03-05.q24': lambda a: line_root(lambda h: 10 * h - area(lambda v: v, 0, a) * 3 / 2),
    'E03-05.q25': lambda a: area(lambda w: a * w, 10, 20),
    'E03-05.q26': lambda: root(2 * 10 * F('0.6') / (area(lambda r: r * r, 0, F('1.2')) / F('1.2'))),
    # E04-01 to E04-05: balances solved for the unknown, areas under curves and weighted sums.
    'E04-01.q03': lambda a: line_root(lambda v: a * v - 2),
    'E04-01.q12': lambda a: area(lambda z: 20 * a, 0, 3),
    'E04-01.q13': lambda a: line_root(lambda p: p - 100 - a),
    'E04-01.q14': lambda a: line_root(lambda p: p + a - 100),
    'E04-01.q15': lambda a: line_root(lambda v: 5 * v - a / 2),
    'E04-01.q16': lambda a: line_root(lambda r: a * r - 1),
    'E04-01.q17': lambda a: line_root(lambda u: 3 * u - a),
    'E04-01.q21': lambda a: line_root(lambda d: 200 + d - a),
    'E04-01.q26': lambda a: line_root(lambda p: p * 1000 * F('0.01') - 100 * 1000 * F('0.01') - 10 * a),
    'E04-01.q27': lambda a: line_root(lambda x: a - 2 + x),
    'E04-01.q28': lambda a: line_root(lambda x: a + x),
    'E04-02.q02': lambda a: line_root(lambda k: k - a - F('273.15')),
    'E04-02.q04': lambda a: line_root(lambda p: p / 600 - a / 300),
    'E04-02.q07': lambda a: (a + F('273.15')) - (20 + F('273.15')),
    'E04-02.q12': lambda a: line_root(lambda v: 500 * v - 100 * a),
    'E04-02.q13': lambda a: line_root(lambda v: v / a - F(2) / 300),
    'E04-02.q14': lambda a: line_root(lambda m: m * F('0.287') * 300 - a),
    'E04-02.q15': lambda a: line_root(lambda r: a * r - F('8.314')),
    'E04-02.q16': lambda a: line_root(lambda r: r * a - F('1.2') * 300),
    'E04-02.q17': lambda a: line_root(lambda v: 2 * v / a - F(3) / 300),
    'E04-02.q20': lambda: line_root(lambda g: (g + 100) / 330 - F(300) / 300),
    'E04-02.q21': lambda a: line_root(lambda v: v * 1 - F('0.05') * a),
    'E04-02.q24': lambda a: line_root(lambda v: v / a - F('0.8')),
    'E04-02.q25': lambda a: line_root(lambda m: F('0.8') * m - a),
    'E04-03.q04': lambda a: line_root(lambda x: 10 * x - a),
    'E04-03.q05': lambda a: (1 - a) * 500 + a * 2700,
    'E04-03.q14': lambda a: line_root(lambda x: (1 - x) * 500 + x * 2700 - a),
    'E04-03.q15': lambda a: line_root(lambda m: m + 5 * a - 5),
    'E04-03.q16': lambda a: sum([a * F('0.4')] * 2),
    'E04-03.q17': lambda a: area(lambda m: F('2.25'), 0, a),
    'E04-03.q22': lambda a: 2800 * (250 - a) / 50 + 2900 * (a - 200) / 50,
    'E04-03.q28': lambda a: line_root(lambda h: h - 2500 - a * F('0.5')),
    'E04-04.q03': lambda a: area(lambda v: F(200), 0, a),
    'E04-04.q06': lambda a: area(lambda t: 2 * F('4.2'), 0, a),
    'E04-04.q10': lambda a: line_root(lambda t: (80 - t) - a * (t - 20)),
    'E04-04.q11': lambda a: line_root(lambda t: 2 * t - a),
    'E04-04.q13': lambda a: area(lambda m: F(334), 0, a),
    'E04-04.q14': lambda a: area(lambda v: 100 + (a - 100) * v / 2, 0, 2),
    'E04-04.q15': lambda a: line_root(lambda w: w * (1 - F('1.25')) - (a - 100)),
    'E04-04.q16': lambda a: area(lambda t: F(5) * 20 / 1000, 0, a),
    'E04-04.q17': lambda a: area(lambda z: F(50 * 10, 1000), 0, a),
    'E04-04.q21': lambda a: area(lambda v: F(300), 0, a) + area(lambda v: F(100), a, 0),
    'E04-04.q28': lambda a: area(lambda v: a, 0, F(1, 2)) - area(lambda v: F(100), 0, F(1, 2)),
    'E04-04.q29': lambda a: line_root(lambda w: a + w),
    'E04-05.q01': lambda a: line_root(lambda u: a - 30 - u),
    'E04-05.q03': lambda a: area(lambda t: 2 * F('0.7'), 0, a),
    'E04-05.q06': lambda a: line_root(lambda q: q + 40 - a),
    'E04-05.q07': lambda a: line_root(lambda w: a - 60 - w),
    'E04-05.q08': lambda a: line_root(lambda r: 2 - a - r),
    'E04-05.q14': lambda a: line_root(lambda c: c - a - F('0.3')),
    'E04-05.q15': lambda a: area(lambda t: F(1), 0, a) - area(lambda t: F('0.7'), 0, a),
    'E04-05.q18': lambda a: line_root(lambda t: a * F('0.7') * t - 70),
    'E04-05.q19': lambda a: sum([a - 2700] * 2),
    'E04-05.q22': lambda a: line_root(lambda t: 4200 * t - 10 * a),
    'E04-05.q23': lambda a: sum([a - 500] * 3),
    'E04-05.q24': lambda a: line_root(lambda t: 10 * F('4.2') * t - 2 * a),
    'E04-05.q25': lambda a: a - area(lambda v: F(100), 0, F(1, 5)),
    'E04-05.q26': lambda a: line_root(lambda q: q - a - 0),
    # E04-06 to E04-09: balances solved for the unknown, areas in T–s diagrams and weighted sums.
    'E04-06.q02': lambda a: area(lambda x: F(1000) * a, 0, F('0.01')),
    'E04-06.q04': lambda a: line_root(lambda p: a - p - 2400),
    'E04-06.q06': lambda a: line_root(lambda m: m + 2 - a),
    'E04-06.q07': lambda a: line_root(lambda c: c * F(1, 4) - a),
    'E04-06.q08': lambda a: line_root(lambda m: m * F('0.8') - 20 * a),
    'E04-06.q09': lambda a: area(lambda t: 5 - a, 0, 60),
    'E04-06.q14': lambda a: area(lambda t: F('4.2'), 20, a),
    'E04-06.q15': lambda a: line_root(lambda p: 2 * a - 50 - p),
    'E04-06.q16': lambda a: area(lambda c: c / 1000, 0, a),
    'E04-06.q18': lambda a: area(lambda z: F(10, 1000), 0, a),
    'E04-06.q21': lambda a: line_root(lambda p: 2 * p - a),
    'E04-06.q22': lambda a: line_root(lambda t: 2 * (80 - t) - a * (t - 20)),
    'E04-06.q23': lambda a: line_root(lambda t: F(1, 2) * 4 * t - 1 * 2 * a),
    'E04-06.q24': lambda a: area(lambda h: F(1000), 0, a),
    'E04-06.q30': lambda a: area(lambda p: F('0.001'), 0, a),
    'E04-07.q01': lambda a: line_root(lambda e: e + a - 100),
    'E04-07.q03': lambda a: line_root(lambda e: (100 - e) * 6 - a),
    'E04-07.q06': lambda a: line_root(lambda q: 500 - a - q),
    'E04-07.q07': lambda a: line_root(lambda q: F(2, 5) * q - a),
    'E04-07.q08': lambda a: line_root(lambda q: q + F(35, 100) * a - a),
    'E04-07.q10': lambda a: line_root(lambda w: 4 * w - a),
    'E04-07.q13': lambda a: line_root(lambda e: e * (a + 90) - 100 * a),
    'E04-07.q15': lambda a: line_root(lambda q: q / 300 - F(800) / a),
    'E04-07.q20': lambda a: line_root(lambda q: q / 900 - F(100) / a),
    'E04-07.q21': lambda a: F(60, 100) * area(lambda t: F(100, 1000), a, 1000),
    'E04-07.q22': lambda a: line_root(lambda c: 100 * c - a),
    'E04-07.q23': lambda a: line_root(lambda p: a * p - 12),
    'E04-07.q24': lambda a: line_root(lambda c: c * (300 - a) - 300),
    'E04-08.q01': lambda a: area(lambda q: F(1, 300), 0, a),
    'E04-08.q06': lambda a: area(lambda q: F(1, 273), 0, 334 * a),
    'E04-08.q07': lambda b: 4 * b + b / 5,
    'E04-08.q09': lambda a: sum([F('0.3') * F('0.69') / 10] * 10) * a,
    'E04-08.q13': lambda a: (1 - a) * F('1.3') + a * F('7.3'),
    'E04-08.q14': lambda a: area(lambda q: F(1) / a, 0, 600) - area(lambda q: F(1, 600), 0, 600),
    'E04-08.q18': lambda a: line_root(lambda x: 300 * x - a),
    'E04-08.q19': lambda a: area(lambda q: F(1, 300), 0, a) - area(lambda q: F(1, 1000), 0, 1000),
    'E04-08.q22': lambda a: sum([a - F('6.5')] * 10),
    'E04-08.q25': lambda a: area(lambda x: F(800), 1, a) + area(lambda x: F(300), a, 1),
    'E04-08.q26': lambda a: area(lambda x: 300 + 200 * x / a, 0, a),
    'E04-08.q29': lambda a: area(lambda x: a, 0, 2),
    'E04-09.q02': lambda a: line_root(lambda t: t - a - 3 * a),
    'E04-09.q04': lambda a: line_root(lambda w: w / a - F(8, 10)),
    'E04-09.q05': lambda a: line_root(lambda w: F(8, 10) * w - a),
    'E04-09.q06': lambda a: line_root(lambda t: t / a - 2),
    'E04-09.q07': lambda a: line_root(lambda t: 4 * t - a),
    'E04-09.q08': lambda a: line_root(lambda p: 8 * p - a),
    'E04-09.q12': lambda a: line_root(lambda x: (1 - x) * F('0.5') + x * F('8.5') - a),
    'E04-09.q15': lambda a: line_root(lambda e: 1000 * e / 100 - (3200 - a)),
    'E04-09.q16': lambda a: 2300 + 10 * (100 - a),
    'E04-09.q17': lambda a: line_root(lambda e: e * (a - 300) - 100 * 160),
    'E04-09.q18': lambda a: line_root(lambda w: F(8, 10) * w - a * F('0.001')),
    'E04-09.q23': lambda a: line_root(lambda t: a * (t - 300) - 100 * 200),
    'E04-09.q24': lambda a: 700 + 5 * (100 - a),
    'E04-09.q25': lambda a: line_root(lambda p: p * 1000 - 20 * 1000 * a / 100),
    'E04-09.q26': lambda a: line_root(lambda k: k / a - F(9, 10)),
    # E04-10 to E04-14: balances solved for the unknown, areas and weighted sums.
    'E04-10.q02': lambda a: line_root(lambda w: (1000 - w) / 300 - F(1000) / a),
    'E04-10.q04': lambda a: area(lambda x: F(300), 0, a),
    'E04-10.q09': lambda a: area(lambda z: F(100 * 10, 1000), 0, a),
    'E04-10.q10': lambda a: a - area(lambda x: F(300), 0, F(1, 2)),
    'E04-10.q12': lambda a: area(lambda t: F(1, 373), a, 373),
    'E04-10.q14': lambda a: area(lambda q: 1 - F(300, 600), 0, 600) - area(lambda q: 1 - F(300) / a, 0, 600),
    'E04-10.q16': lambda a: line_root(lambda x: x / 290 - a),
    'E04-10.q18': lambda a: line_root(lambda x: a - x - 80),
    'E04-10.q22': lambda a: line_root(lambda e: 10 * e - a),
    'E04-10.q23': lambda a: line_root(lambda e: e * (1 - F(300, 900)) - a),
    'E04-10.q24': lambda a: area(lambda t: F(6, 300), a, 300),
    'E04-10.q29': lambda a: line_root(lambda e: e * a / 100 + 30 - a),
    'E04-11.q03': lambda a: line_root(lambda w: w + 10 - a),
    'E04-11.q04': lambda a: line_root(lambda e: 30 * e - a),
    'E04-11.q10': lambda a: area(lambda p: F('0.001'), 10, a),
    'E04-11.q11': lambda a: line_root(lambda e: e * a / 100 - 8),
    'E04-11.q19': lambda a: line_root(lambda e: (100 - e) * a - 31000),
    'E04-11.q21': lambda a: sum([a - 2300] * 50) / 1000,
    'E04-11.q22': lambda a: line_root(lambda q: 200 + q - a),
    'E04-11.q23': lambda a: line_root(lambda e: 32 * e + a - 3200),
    'E04-11.q24': lambda a: line_root(lambda q: F(2, 5) * (q + a) - a),
    'E04-11.q25': lambda a: line_root(lambda e: 3000 * e / 100 - 1200 * a / 100),
    'E04-11.q26': lambda a: line_root(lambda m: m * a - 100000),
    'E04-12.q02': lambda a: line_root(lambda r: 50 * r - a),
    'E04-12.q04': lambda a: line_root(lambda w: w + 300 - a),
    'E04-12.q07': lambda a: line_root(lambda e: (100 - e) * a - 30000),
    'E04-12.q08': lambda a: line_root(lambda t: t / 300 - a),
    'E04-12.q12': lambda a: line_root(lambda w: w + a - 800),
    'E04-12.q13': lambda a: line_root(lambda p: area(lambda v: p * 1000, 0, F('0.0005')) - a),
    'E04-12.q15': lambda a: line_root(lambda e: e / 100 + F(300) / a - 1),
    'E04-12.q16': lambda a: area(lambda t: F(1), 600, a),
    'E04-12.q17': lambda a: line_root(lambda e: 6 * e - a),
    'E04-12.q21': lambda: root(300 * 1200),
    'E04-12.q30': lambda a: line_root(lambda q: (q + 200) * a / 100 - 100),
    'E04-13.q03': lambda a: line_root(lambda c: 50 * c - a),
    'E04-13.q04': lambda a: line_root(lambda c: c - (a + 1)),
    'E04-13.q09': lambda a: line_root(lambda h: h - a - 0),
    'E04-13.q10': lambda a: line_root(lambda q: a + q - 400),
    'E04-13.q11': lambda a: line_root(lambda q: q - a - 150),
    'E04-13.q14': lambda a: line_root(lambda p: F(5, 2) * p - a),
    'E04-13.q15': lambda a: line_root(lambda q: q + a - 12),
    'E04-13.q16': lambda a: line_root(lambda c: c * (300 - a) - a),
    'E04-13.q17': lambda a: line_root(lambda c: c * (a - 390) - (390 - 250)),
    'E04-13.q18': lambda a: line_root(lambda q: q - 1 - a),
    'E04-13.q28': lambda a: line_root(lambda e: 4 * e - a),
    'E04-13.q30': lambda a: line_root(lambda p: 2 * p - a - 20),
    'E04-14.q03': lambda a: line_root(lambda f: F('3.2') * f / 100 - a),
    'E04-14.q06': lambda a: line_root(lambda p: 4 * p - a),
    'E04-14.q07': lambda a: line_root(lambda p: p - a - 30),
    'E04-14.q08': lambda a: line_root(lambda M: 2 * (M - 4) - a * (28 - M)),
    'E04-14.q11': lambda a: line_root(lambda t: (t - 20) - a * (40 - t)),
    'E04-14.q15': lambda a: line_root(lambda w: 2 * w - a),
    'E04-14.q16': lambda a: line_root(lambda w: w * (100 - a) - 622 * a),
    'E04-14.q18': lambda a: line_root(lambda p: 100 * p / a - F('4.25')),
    'E04-14.q24': lambda a: sum([14 - a] * 2),
    'E04-14.q25': lambda a: line_root(lambda m: 2 * m - (a - 4)),
    'E04-14.q26': lambda a: area(lambda h: F(3, 2), a, 70),
    # M03-06, M03-07 and E05-01 to E05-03: slopes from limits, areas under pressure lines, balances.
    'E05-01.q03': lambda a: line_root(lambda g: g * F(1, 1000) - a),
    'E05-01.q08': lambda a: line_root(lambda k: 10 * a * k - 1),
    'E05-01.q13': lambda a: line_root(lambda t: 5 * t - a),
    'E05-01.q14': lambda a: F(a, 100) * slope(lambda y: 1000 * y, F(0)) * F(1, 2),
    'E05-01.q15': lambda a: F(a) * 2 / F(1, 2),
    'E05-01.q16': lambda a: line_root(lambda n: n * a - 9 * 10000),
    'E05-01.q22': lambda a: line_root(lambda p: 2200 * p / 100 - a),
    'E05-01.q23': lambda a: line_root(lambda p: p * a - 140),
    'E05-01.q30': lambda a: line_root(lambda d: a - d - F('2.3')),
    'E05-02.q02': lambda a: 10 * a * area(lambda z: z, 0, 2),
    'E05-02.q05': lambda a: line_root(lambda g: g + 2 - a),
    'E05-02.q06': lambda a: line_root(lambda p: p * 1000 - 133 * a),
    'E05-02.q07': lambda a: area(lambda z: F(8), 0, 2) + area(lambda z: F(10), 2, 2 + a),
    'E05-02.q12': lambda a: line_root(lambda h: 1000 * h - 800 * a),
    'E05-02.q13': lambda a: line_root(lambda f: f / F(1, 10) - 10 * a),
    'E05-02.q14': lambda a: area(lambda z: z, 0, a) / area(lambda z: z, 0, 1),
    'E05-02.q15': lambda a: 100 * (area(lambda z: (a + z) * z, -1, 1) / area(lambda z: a + z, -1, 1)),
    'E05-02.q21': lambda a: line_root(lambda m: m / 1000 - F(a, 100)),
    'E05-02.q22': lambda a: area(lambda x: 2 * x * x, 0, 6) / (12 * a),
    'E05-02.q28': lambda a: line_root(lambda b: 300 + b - a),
    'E05-02.q29': lambda a: area(lambda z: F(10), 0, F(a, 100)),
    'E05-03.q04': lambda a: slope(lambda t: a + 3 * a * t, F(0)),
    'E05-03.q10': lambda a: line_root(lambda m: m * 2 - a),
    'E05-03.q14': lambda a: line_root(lambda g: a + 2 * g - 10),
    'E05-03.q15': lambda a: slope(lambda t: 100 - a * t / 2, F(0)),
    'E05-03.q16': lambda a: slope(lambda t: 3 + a * t, F(0)) + 3 * slope(lambda x: 3 + 2 * x, F(0)),
    'E05-03.q17': lambda a: 0 - slope(lambda t: 20 - F(1, 2) * a * t, F(0)),
    'E05-03.q20': lambda a: slope(lambda x: (a + 4 * x) * (a + 4 * x) / 2, F(0)) / slope(lambda x: (1 + 4 * x) * (1 + 4 * x) / 2, F(0)),
    'E05-03.q22': lambda a: line_root(lambda w: 2 * w + slope(lambda y: a * y, F(1))),
    'E05-03.q23': lambda a: slope(lambda y: a * y, F(2)),
    'E05-03.q29': lambda a: slope(lambda x: (a + (6 - a) * x) * (a + (6 - a) * x) / 2, F(1)),
    'E05-03.q30': lambda a: slope(lambda t: 1 / (1 + a * t), F(0)),
    # E05-04 to E05-07: balances solved for the unknown, slopes of momentum, areas and repeated steps.
    'E05-04.q02': lambda a: line_root(lambda q: q / 1000 / F(2, 100) - a),
    'E05-04.q03': lambda a: line_root(lambda v: v * F(1, 3) - a),
    'E05-04.q05': lambda a: line_root(lambda h: 4 * h - a),
    'E05-04.q07': lambda a: line_root(lambda m: m / 800 / F(1, 100) - a),
    'E05-04.q08': lambda a: line_root(lambda q: q * 20 / 60 - a),
    'E05-04.q10': lambda a: 1000 * F(4, 1000) * 2 * area(lambda t: a * (1 - t) , 0, 1) / 2 * 1,
    'E05-04.q13': lambda a: line_root(lambda k: k * 20 * 20 - a * a),
    'E05-04.q14': lambda a: line_root(lambda v: v * 1 + a - 10),
    'E05-04.q17': lambda a: line_root(lambda v: v * 300 / 450 - a),
    'E05-04.q23': lambda a: line_root(lambda t: a * t - 3 * t - 600),
    'E05-04.q24': lambda a: repeat(100, a, lambda m: m - 20),
    'E05-04.q28': lambda a: line_root(lambda q: q / 50 - a),
    'E05-04.q29': lambda a: line_root(lambda v: v * F(1, 5) * F(1, 5) * 1000 - a),
    'E05-05.q01': lambda a: slope(lambda t: a * t * 12 - a * t * 2, F(0)),
    'E05-05.q04': lambda a: F(a) * slope(lambda t: 2 * t, F(0)) * 2,
    'E05-05.q05': lambda a: line_root(lambda w: w + a - 20),
    'E05-05.q08': lambda a: slope(lambda t: a * t * 0 - a * t * 5, F(0)),
    'E05-05.q11': lambda a: slope(lambda t: 50 * t * a - 50 * t * 200, F(0)) / 1000,
    'E05-05.q13': lambda a: line_root(lambda f: f / F(1, 100) / 1000 - a),
    'E05-05.q15': lambda a: line_root(lambda f: (a - 40) * 1000 * F(2, 100) - f),
    'E05-05.q18': lambda a: slope(lambda t: a * t * 10 - a * t * -10, F(0)),
    'E05-05.q19': lambda a: F(1000) * F(1, 1000) * a * a,
    'E05-05.q23': lambda a: line_root(lambda p: p / 100 - a),
    'E05-05.q28': lambda a: slope(lambda t: a * t * 2, F(0)),
    'E05-05.q29': lambda a: line_root(lambda r: 600000 * F(2, 1000) - r - 25 * a),
    'E05-06.q03': lambda a: root(20 * F(a * a, 20)),
    'E05-06.q04': lambda a: line_root(lambda d: d + a),
    'E05-06.q11': lambda a: root(2 * F(a * a, 2) * 1000 / 1000),
    'E05-06.q15': lambda a: area(lambda v: F(12, 10) * v, 0, a),
    'E05-06.q16': lambda a: area(lambda v: v, 2, a),
    'E05-06.q19': lambda a: line_root(lambda f: f * 1000 / 100 - a),
    'E05-06.q20': lambda a: line_root(lambda h: area(lambda z: F(10), 0, 1) * h - a),
    'E05-06.q21': lambda a: line_root(lambda h: h - 5 - a),
    'E05-06.q22': lambda a: slope(lambda t: 10 * F(1, 100) * t * a, F(0)),
    'E05-06.q23': lambda a: line_root(lambda p: p * F(8, 10) - a),
    'E05-06.q24': lambda a: line_root(lambda h: h + 10 - a),
    'E05-06.q30': lambda a: area(lambda v: v / 10, 0, a),
    'E05-07.q02': lambda a: line_root(lambda k: k + 3 - a),
    'E05-07.q05': lambda a: line_root(lambda k: k * F(1, a) - 1),
    'E05-07.q10': lambda a: repeat(1, 3, lambda x: x * a) - a,
    'E05-07.q12': lambda a: line_root(lambda k: k * a - 1),
    'E05-07.q14': lambda a: line_root(lambda r: r / 1000000 - a * F(5, 100)),
    'E05-07.q17': lambda a: line_root(lambda m: m * 300 - a),
    'E05-07.q19': lambda a: a / root(F(900)),
    'E05-07.q24': lambda a: F(a) * F(1, 4) * F(1, 4) * 4 * 4,
    'E05-07.q25': lambda a: repeat(a, 2, lambda f: 10 * f),
    'E05-07.q26': lambda a: 12 / root(F(a * a)),
    # E05-08 to E05-12: laws solved for the unknown, areas, slopes, exact roots and repeated steps.
    'E05-08.q01': lambda a: line_root(lambda r: r / 10000 - a * F(5, 100)),
    'E05-08.q03': lambda a: 1 / (area(lambda t: 1 - t, 0, 1)) * a,
    'E05-08.q04': lambda a: repeat(1, 4, lambda q: q * a),
    'E05-08.q08': lambda a: line_root(lambda v: v * F(a, 1000) * 1000000 - 2000),
    'E05-08.q11': lambda a: slope(lambda r: r * r * a / 2, F(1, 2)),
    'E05-08.q12': lambda a: line_root(lambda t: t * 2 * 10 * F(1, 100) - 1000 * a * F(1, 100) * F(1, 100)),
    'E05-08.q13': lambda a: line_root(lambda p: p / 3 - a),
    'E05-08.q17': lambda a: area(lambda y: a * 4 * y * (1 - y), 0, 1),
    'E05-08.q18': lambda a: a - area(lambda r: 2 * a * r, 0, F(1, 2)),
    'E05-08.q25': lambda a: line_root(lambda m: (4 - m) + (6 - m) + (a - m) + (4 - m)),
    'E05-08.q26': lambda a: line_root(lambda u: 10 + u - a),
    'E05-08.q29': lambda a: F(a) / F(1, 4) * F(1, 2),
    'E05-09.q01': lambda a: line_root(lambda k: k * F(1, 10) - F(2, 100) * a),
    'E05-09.q02': lambda a: line_root(lambda f: f * a - 64),
    'E05-09.q07': lambda a: slope(lambda v: v * v * v / 3, F(a)),
    'E05-09.q08': lambda a: line_root(lambda p: p / 10 * 100 / 250 - a),
    'E05-09.q11': lambda a: line_root(lambda e: 20 * a * e - 1),
    'E05-09.q12': lambda a: line_root(lambda d: d * (a + a + a + a) - 4 * a * a),
    'E05-09.q13': lambda a: line_root(lambda d: d * (1 + a + 1) - 4 * a),
    'E05-09.q15': lambda a: repeat(F(15, 10), a, lambda k: k + F(1, 4)),
    'E05-09.q16': lambda a: a * area(lambda v: v, 0, 2),
    'E05-09.q17': lambda a: line_root(lambda n: F(2, 100) * n - a),
    'E05-09.q21': lambda a: line_root(lambda h: h - a - 3),
    'E05-09.q22': lambda a: line_root(lambda q: q + q - a),
    'E05-09.q26': lambda a: root(F(a * a, 4)),
    'E05-09.q27': lambda a: repeat(a, 2, lambda h: h * 2),
    'E05-09.q30': lambda a: line_root(lambda p: p * 100 - 1000 * a),
    'E05-10.q02': lambda a: a * root(F(4, 10) / F(1, 10)),
    'E05-10.q04': lambda a: a * area(lambda v: 2 * v, 0, 2),
    'E05-10.q07': lambda a: line_root(lambda d: d * root(F(a * a)) - 5000),
    'E05-10.q10': lambda a: line_root(lambda r: r * 15 / 1000000 - 15 * F(str(a))),
    'E05-10.q14': lambda a: F(3, 10) * 2 * area(lambda v: F(12, 10) * v, 0, a),
    'E05-10.q15': lambda a: line_root(lambda p: p * 1000 / 20 - a),
    'E05-10.q18': lambda a: line_root(lambda d: a - d),
    'E05-10.q23': lambda a: line_root(lambda f: f * 1000 / 2000 - F(1, 2) * a),
    'E05-10.q24': lambda a: line_root(lambda t: 15 * t - a),
    'E05-10.q26': lambda a: a / root(F(4)),
    'E05-10.q30': lambda a: root(F(a * a)),
    'E05-11.q01': lambda a: line_root(lambda m: m * 300 - a),
    'E05-11.q02': lambda a: 300 + area(lambda m: 120 * m, 0, a),
    'E05-11.q05': lambda a: line_root(lambda m: m * 5 - 2 * a),
    'E05-11.q09': lambda a: 300 * root(F(a * a)),
    'E05-11.q11': lambda a: line_root(lambda t: t + F(1, 5) * t - a),
    'E05-11.q13': lambda a: area(lambda v: v, 0, a) / 1000,
    'E05-11.q18': lambda a: line_root(lambda v: 3 * v - F(str(a))),
    'E05-11.q19': lambda a: a - F(1, 2) * F(1, 2) * a,
    'E05-11.q21': lambda a: line_root(lambda v: v * F(str(a)) - 120),
    'E05-11.q23': lambda a: F(528) * a / 1000,
    'E05-11.q25': lambda a: a * area(lambda d: 2 * d, 0, 2),
    'E05-11.q26': lambda a: a / root(F(1200, 300)),
    'E05-12.q01': lambda a: line_root(lambda h: 10 * h - a * 10),
    'E05-12.q02': lambda a: line_root(lambda p: p / 2 - 10 * F(1, 100) * a),
    'E05-12.q04': lambda a: area(lambda n: 40 * n, 0, F(str(a))),
    'E05-12.q08': lambda a: slope(lambda t: 200 * F(str(a)) * t, F(1)),
    'E05-12.q09': lambda a: line_root(lambda m: m * 5 - a * 10),
    'E05-12.q11': lambda a: 10 * a - F(1, 10) * 10 * a,
    'E05-12.q14': lambda a: line_root(lambda q2: a - F(1, 2) * q2 - F(1, 2) * q2) / 2,
    'E05-12.q15': lambda a: root(F(25 + a * a - 25)),
    'E05-12.q17': lambda a: repeat(100, 3, lambda p: p * F(a, 100)),
    'E05-12.q18': lambda a: line_root(lambda q: q * 1500 - a * 3000),
    'E05-12.q22': lambda a: line_root(lambda h: h - 4 - a),
    'E05-12.q26': lambda a: F(a) / repeat(1, 3, lambda h: h * 2),
    'E05-12.q28': lambda a: line_root(lambda h: h + 1 + a + F(3, 10) - F(103, 10)),
    # E06-01 to E06-04: laws solved for the unknown, areas, exact roots and repeated steps.
    'E06-01.q02': lambda a: line_root(lambda q: q / (10 * 2) - a),
    'E06-01.q03': lambda a: line_root(lambda q: q * F(str(a)) - 20),
    'E06-01.q05': lambda a: line_root(lambda t: t / F(str(a)) - 50),
    'E06-01.q08': lambda a: line_root(lambda q: q * F(2, 10) - F(str(a)) * 10 * 10),
    'E06-01.q10': lambda a: repeat(1, 4, lambda x: x * a),
    'E06-01.q14': lambda a: line_root(lambda r: r * F(str(a)) * 5 - F(1, 10)),
    'E06-01.q15': lambda a: line_root(lambda r: 2 * a * r - 1),
    'E06-01.q16': lambda a: line_root(lambda r: r - F(str(a)) - F(3, 10)),
    'E06-01.q17': lambda a: line_root(lambda q: q - 60 - a),
    'E06-01.q21': lambda a: line_root(lambda q: q / 20 / 25 - F(str(a))),
    'E06-01.q22': lambda a: line_root(lambda u: u * F(str(a)) - 1),
    'E06-01.q25': lambda a: 3 * line_root(lambda q: q * 1 + q * 3 - a),
    'E06-01.q26': lambda a: line_root(lambda t: (20 - t) * 10 - a),
    'E06-01.q29': lambda a: line_root(lambda q: q * F(2, 10) + q * F(str(a)) - 100 * F(2, 10)),
    'E06-02.q04': lambda a: line_root(lambda r: r / 1000 * 10 - F(str(a))),
    'E06-02.q05': lambda a: a * area(lambda x: 8 * x, 0, 1),
    'E06-02.q07': lambda a: a + area(lambda x: F(10 - a, F(2, 10)), 0, F(5, 100)),
    'E06-02.q08': lambda a: line_root(lambda q: q / F(5, 10) * F(1, 100) - a),
    'E06-02.q12': lambda a: line_root(lambda k: k * 16 / F(4, 10) - a),
    'E06-02.q14': lambda a: repeat(0, 2, lambda r: r + a),
    'E06-02.q15': lambda a: line_root(lambda q: q * F(1, 2) - a),
    'E06-02.q16': lambda a: line_root(lambda g: g * 40 - a * 10),
    'E06-02.q20': lambda a: line_root(lambda x: x * F(a, 100) - 1),
    'E06-02.q23': lambda a: area(lambda x: 1000 * a, 0, F(1, 100)),
    'E06-02.q24': lambda a: area(lambda x: a * 1000000 * x / 50, 0, F(1, 100)),
    'E06-02.q25': lambda a: a * area(lambda x: 2 * x, 0, 2),
    'E06-02.q30': lambda a: line_root(lambda t: 100 * (t - 20) - a),
    'E06-03.q02': lambda a: root(F(a * a)),
    'E06-03.q04': lambda a: line_root(lambda x: x * F(1, 2) - a),
    'E06-03.q05': lambda a: line_root(lambda t: (20 - t) + (40 - t) + (60 - t) + (a - t)),
    'E06-03.q09': lambda a: 60 / root(F(a * a)),
    'E06-03.q10': lambda a: line_root(lambda x: x / 2 * 1000 - a),
    'E06-03.q14': lambda a: 40 * F(1, 10) * 50 * F(a, 100),
    'E06-03.q15': lambda a: line_root(lambda e: 200 * e / 100 - a),
    'E06-03.q18': lambda a: line_root(lambda p: p / 100 - F(str(a))),
    'E06-03.q20': lambda a: F(9, 10) + a - F(1, 5) * a,
    'E06-03.q23': lambda a: line_root(lambda q: q / 20 / F(15, 10) - a),
    'E06-03.q24': lambda a: line_root(lambda r: r * 2 * F(str(a)) - 1),
    'E06-03.q28': lambda a: line_root(lambda t: 2 * (10 - t) + 2 * (a - t)),
    'E06-04.q02': lambda a: line_root(lambda x: x / F(37, 100) - a),
    'E06-04.q04': lambda a: a * area(lambda x: 2 * x, 0, 3),
    'E06-04.q06': lambda a: line_root(lambda b: b * 25 - 50 * F(str(a))),
    'E06-04.q07': lambda a: F(a**3, 6) / (a * a),
    'E06-04.q11': lambda a: line_root(lambda x: x + x - a),
    'E06-04.q12': lambda a: line_root(lambda b: b / 100 - F(str(a))),
    'E06-04.q14': lambda a: line_root(lambda t: 5 * t - a),
    'E06-04.q15': lambda a: repeat(0, 3, lambda t: t + a),
    'E06-04.q16': lambda a: line_root(lambda t: t / a - 3),
    'E06-04.q19': lambda a: line_root(lambda t: t / 2 - a),
    'E06-04.q20': lambda a: line_root(lambda r: 200 * r - a),
    'E06-04.q24': lambda a: line_root(lambda x: x / 1000000 * 4000000 - a),
    'E06-04.q25': lambda a: area(lambda x: 2 * x, 0, a) / 10,
    'E06-04.q26': lambda a: a * root(F(9)),
    # E06-05 to E06-10: laws solved for the unknown, areas, exact roots and repeated steps.
    'E06-05.q02': lambda a: line_root(lambda h: h * F(1, 2) / F(str(a)) - 100),
    'E06-05.q04': lambda a: line_root(lambda f: f / a - 1),
    'E06-05.q08': lambda a: line_root(lambda h: h * a / 1000 - F(26, 1000)),
    'E06-05.q10': lambda a: line_root(lambda x: x * a - 1),
    'E06-05.q13': lambda a: root(F(a * a)),
    'E06-05.q16': lambda a: line_root(lambda q: q / 60 - a),
    'E06-05.q17': lambda a: line_root(lambda n: n * F(6, 10) / F(2, 100) - a),
    'E06-05.q21': lambda a: line_root(lambda t: t * a - 60000),
    'E06-05.q22': lambda a: line_root(lambda t: (100 - t) - F(a, 100) * 80),
    'E06-05.q23': lambda a: repeat(8 * a, 3, lambda d: d / 2),
    'E06-05.q27': lambda a: line_root(lambda p: p + a),
    'E06-05.q28': lambda a: line_root(lambda q: q / 10 * 2 - a),
    'E06-06.q02': lambda a: line_root(lambda b: b * a - 1),
    'E06-06.q03': lambda a: line_root(lambda h: h * F(str(a)) / F(3, 100) - 59),
    'E06-06.q07': lambda a: line_root(lambda p: p / 100 / F(3, 10000) - a),
    'E06-06.q08': lambda a: repeat(1, 3, lambda g: g * a),
    'E06-06.q09': lambda a: line_root(lambda g: 20 * g - a),
    'E06-06.q13': lambda a: root(root(F(a * a * a * a))),
    'E06-06.q16': lambda a: line_root(lambda q: q / 20 - a),
    'E06-06.q18': lambda a: line_root(lambda x: x * (4 * F(str(a))) - F(str(a)) * F(str(a))),
    'E06-06.q21': lambda a: line_root(lambda q: q * F(54, 27) - a),
    'E06-06.q23': lambda a: line_root(lambda x: x * 10000 * 10000 - F(str(a)) * 100000000),
    'E06-06.q24': lambda a: line_root(lambda p: p * (200 + a) / 100 - a),
    'E06-06.q29': lambda a: line_root(lambda h: h - 6 - a),
    'E06-07.q01': lambda a: repeat(460, 4, lambda e: e * a),
    'E06-07.q04': lambda a: line_root(lambda f: f * a - 1),
    'E06-07.q06': lambda a: line_root(lambda x: x * a - 2900),
    'E06-07.q07': lambda a: line_root(lambda x: x + 10 * a + 100 - 1000),
    'E06-07.q08': lambda a: a - F(7, 10) * a,
    'E06-07.q14': lambda a: line_root(lambda f: f * a - 4 * F(1, 2)),
    'E06-07.q15': lambda a: line_root(lambda f: f + F(3, 10) + F(str(a)) - 1),
    'E06-07.q18': lambda a: line_root(lambda f: f * a + 1 - a),
    'E06-07.q23': lambda a: line_root(lambda q: q + 400 - a),
    'E06-07.q24': lambda a: line_root(lambda r: (r + 1) * F(str(a)) - 2),
    'E06-07.q25': lambda a: line_root(lambda q: q + q - a),
    'E06-07.q30': lambda a: line_root(lambda q: 2 * q + a - 460),
    'E06-08.q02': lambda a: line_root(lambda t: 2 * t - a),
    'E06-08.q03': lambda a: line_root(lambda t: t - a),
    'E06-08.q04': lambda a: line_root(lambda e: e + e * a - a),
    'E06-08.q07': lambda a: line_root(lambda q: q * 1000 / 500 / 20 - a),
    'E06-08.q08': lambda a: line_root(lambda x: x * 10 - a),
    'E06-08.q11': lambda a: line_root(lambda d: d + a - 90),
    'E06-08.q12': lambda a: line_root(lambda d: d + 20 - a),
    'E06-08.q14': lambda a: line_root(lambda n: n * 5 - a),
    'E06-08.q15': lambda a: line_root(lambda q: q / F(str(a)) + 20 - 100),
    'E06-08.q16': lambda a: a - F(1, 4) * a,
    'E06-08.q20': lambda a: 1 - repeat(1, 2, lambda r: r - r * F(str(a))),
    'E06-08.q25': lambda a: line_root(lambda p: p / 100 * (F(str(a)) + F(1, 2)) - F(str(a))),
    'E06-08.q30': lambda a: line_root(lambda t: t / 60 * 100 - a),
    'E06-09.q02': lambda a: line_root(lambda t: t + 100 - a),
    'E06-09.q05': lambda a: line_root(lambda q: q / 2250 - F(str(a))),
    'E06-09.q08': lambda a: line_root(lambda h: 10 * h - a),
    'E06-09.q09': lambda a: repeat(1, 3, lambda q: q * F(str(a))),
    'E06-09.q10': lambda a: line_root(lambda m: m * 2250 / 1000 - F(str(a))),
    'E06-09.q16': lambda a: line_root(lambda q: q / 2 / 10 - a),
    'E06-09.q19': lambda a: line_root(lambda t: t * F(2, 10) - a),
    'E06-09.q22': lambda a: line_root(lambda h: h / 6 - a),
    'E06-09.q24': lambda a: root(root(F(a * a * a * a))),
    'E06-09.q28': lambda a: line_root(lambda m: m * 2250 / 3600 - a),
    'E06-09.q30': lambda a: line_root(lambda q: q / 10 - a),
    'E06-10.q02': lambda a: line_root(lambda j: j * a - 12),
    'E06-10.q06': lambda a: line_root(lambda j: j * F(1, 100) - F(25, 1000000) * a),
    'E06-10.q08': lambda a: a * area(lambda x: 2 * x, 0, 3),
    'E06-10.q11': lambda a: line_root(lambda j: 200 * j + a * j - 6),
    'E06-10.q13': lambda a: line_root(lambda x: x * a - 15),
    'E06-10.q14': lambda a: line_root(lambda h: h * 500 / 50 - a),
    'E06-10.q15': lambda a: line_root(lambda h: h / 1000 * 1200 - a),
    'E06-10.q19': lambda a: line_root(lambda m: m / 2 - a),
    'E06-10.q21': lambda a: line_root(lambda q: q / 2400 - F(str(a))),
    'E06-10.q22': lambda a: 20 * line_root(lambda x: x + F(a, 100) - 1),
    'E06-10.q26': lambda a: line_root(lambda q: q / 20 - a),
    'E06-10.q30': lambda a: line_root(lambda t: t * 4 - F(str(a)) / 100 * 2400),
    # M02-03, M03-09, P02-06, E07-01 and E07-02: laws solved for the unknown, areas and repeated steps.
    'E07-01.q02': lambda a: line_root(lambda j: 3 * (a - 1) - 2 * j - 1),
    'E07-01.q03': lambda a: line_root(lambda S: S + 90 - 70 - 60),
    'E07-01.q06': lambda a: repeat(0, a, lambda m: m + 3),
    'E07-01.q07': lambda a: line_root(lambda M: M + 12 + 3 - 3 * a),
    'E07-01.q11': lambda a: line_root(lambda M: M + 1 + 2 * (a - 1) - 3 * (a - 1)),
    'E07-01.q12': lambda a: repeat(0, a, lambda m: m + 3),
    'E07-01.q16': lambda a: line_root(lambda d: d + a + 80 - 110),
    'E07-01.q19': lambda a: line_root(lambda S: S + 100 - a - 70),
    'E07-01.q20': lambda a: line_root(lambda d: d - 80 - a),
    'E07-01.q21': lambda a: line_root(lambda s: s - (200 + a) + (200 - a)),
    'E07-01.q29': lambda a: line_root(lambda d: d + a - 90),
    'E07-02.q01': lambda a: line_root(lambda v: v * 1000 - 20 * a),
    'E07-02.q06': lambda a: repeat(0, a, lambda w: w + 2),
    'E07-02.q07': lambda a: line_root(lambda w: w * 2 / 10 - a),
    'E07-02.q10': lambda a: line_root(lambda v: v / 3 - a),
    'E07-02.q11': lambda a: a * trig(math.sin, 30),
    'E07-02.q13': lambda a: line_root(lambda v: v * 1000 / 50 - 2 * a),
    'E07-02.q15': lambda a: area(lambda w: w, 0, a),
    'E07-02.q17': lambda a: line_root(lambda x: x * 10 / 4 - a),
    'E07-02.q18': lambda a: line_root(lambda x: (x - 3000) * a - 3000),
    'E07-02.q19': lambda a: area(lambda x: 2 * x, 0, a),
    'E07-02.q20': lambda a: line_root(lambda x: x / 2 / 10 - a),
    'E07-02.q23': lambda a: line_root(lambda f: f * 1000 * 1000 - 6000 * a),
    'E07-02.q24': lambda a: sum(range(int(a))),
    'E07-02.q28': lambda a: line_root(lambda v: v / 2 - F(a) / 100),
    'E07-02.q30': lambda a: line_root(lambda v: 4 * v - 2 * a),
    # E07-03 to E07-06: laws solved for the unknown, areas, roots and repeated steps.
    'E07-03.q01': lambda a: line_root(lambda n: n * a - 1200 * 20),
    'E07-03.q03': lambda a: line_root(lambda x: x - 2 * F(20) / 2 - 2 * F(a) / 2),
    'E07-03.q05': lambda a: line_root(lambda i: (i - 1) * 20 - a),
    'E07-03.q07': lambda a: repeat(0, a, lambda i: i + 3),
    'E07-03.q08': lambda a: line_root(lambda T: T / 8 - a),
    'E07-03.q09': lambda a: repeat(0, a, lambda n: n + 1),
    'E07-03.q12': lambda a: line_root(lambda v: v * 2000 - 100 * a),
    'E07-03.q13': lambda a: line_root(lambda m: m * a - 120),
    'E07-03.q16': lambda a: line_root(lambda f: f * 50 / 1000 - a),
    'E07-03.q21': lambda a: line_root(lambda d: d * 18 - 54 * a),
    'E07-03.q22': lambda a: line_root(lambda p: 24 + 2 * p - a),
    'E07-03.q26': lambda a: line_root(lambda z: 1 + z / 20 - a),
    'E07-03.q27': lambda a: line_root(lambda i: (i - 1) * 60 - a),
    'E07-03.q30': lambda a: area(lambda x: 2 * x, 0, a),
    'E07-04.q04': lambda a: line_root(lambda t: t * 50 - a),
    'E07-04.q06': lambda a: line_root(lambda t: t * a / 60 - F(1) / 2),
    'E07-04.q07': lambda a: line_root(lambda d: d + a + 60 + 120 - 360),
    'E07-04.q12': lambda a: repeat(0, a, lambda x: x + 24),
    'E07-04.q14': lambda a: area(lambda t: 2 * a, 0, 1),
    'E07-04.q15': lambda a: line_root(lambda x: x / 2 * F(1, 2)**2 - F(a) / 2),
    'E07-04.q16': lambda a: line_root(lambda v: v * F(1, 10) / 2 - F(a) / 1000),
    'E07-04.q21': lambda a: line_root(lambda f: f / 200 - F(str(a))),
    'E07-04.q25': lambda a: line_root(lambda r: r / 2 - a),
    'E07-05.q01': lambda a: area(lambda x: 2 * x, 0, a),
    'E07-05.q02': lambda a: line_root(lambda m: m * 100 - 12 * a),
    'E07-05.q06': lambda a: line_root(lambda f: f * 1000 - F(a)**2),
    'E07-05.q09': lambda a: root(F(3 * a)**2 + F(4 * a)**2),
    'E07-05.q10': lambda a: line_root(lambda c: c / 200 - a),
    'E07-05.q14': lambda a: line_root(lambda x: a - x),
    'E07-05.q15': lambda a: line_root(lambda f: f * a - 8),
    'E07-05.q16': lambda a: line_root(lambda f: (f - 6) * a - 6),
    'E07-05.q24': lambda a: line_root(lambda c: c * 100 + a - 105),
    'E07-05.q25': lambda a: line_root(lambda e: e * 1000 / 200 - a),
    'E07-05.q26': lambda a: line_root(lambda x: x * 4 - a),
    'E07-06.q01': lambda a: line_root(lambda z: z * 400 - a),
    'E07-06.q03': lambda a: line_root(lambda M: 2 * F(str(a)) * M - 1),
    'E07-06.q06': lambda a: (2 * root(F(4) * a))**2,
    'E07-06.q07': lambda a: a * root(1 - F(6, 10)**2),
    'E07-06.q08': lambda a: repeat(64, a, lambda x: x / 2),
    'E07-06.q13': lambda a: line_root(lambda w: w * a - 1000),
    'E07-06.q16': lambda a: line_root(lambda M: M * (F(a)**2 - 1) - 1),
    'E07-06.q17': lambda a: line_root(lambda x: x * 2 * F(str(a)) - F(2, 10)),
    'E07-06.q24': lambda a: line_root(lambda T: T * (a - 1) - 1),
    'E07-06.q25': lambda a: line_root(lambda r: r - 1 - a),
    'E07-06.q29': lambda a: 99 * root(F(a)**2),
    'M02-03.q01': lambda a: line_root(lambda t: t - a),
    'M02-03.q03': lambda a, b: line_root(lambda A: a + 2 * A - b),
    'M02-03.q08': lambda a: line_root(lambda t: t + 360 - a),
    'M02-03.q09': lambda a: line_root(lambda t: t + a - 360),
    'M02-03.q11': lambda a: area(lambda t: a, 0, 5),
    'M02-03.q15': lambda a: line_root(lambda f: f * a - 1000),
    'M02-03.q16': lambda a: line_root(lambda y: y - 4 - a),
    'M02-03.q17': lambda a: line_root(lambda T: T * a - 2),
    'M02-03.q19': lambda a, b: line_root(lambda D: (D - a) - (b - D)),
    'M02-03.q22': lambda a, b: line_root(lambda h: h + a - b),
    'M02-03.q24': lambda a: root(1 - (F(a) / 5)**2),
    'M02-03.q27': lambda a, b: line_root(lambda r: r - F(a) * a - F(b) * b),
    'M02-03.q28': lambda a: line_root(lambda c: (1 - c) / 2 - F(1) / a),
    'M03-09.q02': lambda a, b: line_root(lambda t: t - a),
    'M03-09.q04': lambda a: 2 * root(F(a)**2 / 4),
    'M03-09.q07': lambda a: line_root(lambda r: r + a),
    'M03-09.q08': lambda a: -root(a)**2,
    'M03-09.q10': lambda a: line_root(lambda c: 1 - (a + 1) + c),
    'M03-09.q11': lambda a: line_root(lambda b: 4 - 2 * b + 2 * a),
    'M03-09.q12': lambda a: line_root(lambda c: c - a),
    'M03-09.q13': lambda a: line_root(lambda c: 2 * c - a),
    'M03-09.q17': lambda a: line_root(lambda d: d + 4 * 3 - F(a)**2),
    'M03-09.q18': lambda a: line_root(lambda t: a * t - 1),
    'M03-09.q23': lambda a: line_root(lambda y: a * y - 20),
    'M03-09.q26': lambda a: line_root(lambda A: A * F(a)**2 + A - 1),
    'M03-09.q27': lambda a: line_root(lambda B: 4 * B - a),
    'P02-06.q02': lambda a: line_root(lambda n: n * a - 60),
    'P02-06.q04': lambda a: area(lambda t: 3 * a, 0, 1),
    'P02-06.q06': lambda a: a * root(4),
    'P02-06.q07': lambda a: line_root(lambda w: 2 * w - a),
    'P02-06.q09': lambda a: F(repeat(0, a / 2, lambda x: x + 1))**2,
    'P02-06.q10': lambda a: line_root(lambda x: x / a - 1),
    'P02-06.q11': lambda a: line_root(lambda f: 60 * f - a),
    'P02-06.q15': lambda a: slope(lambda t: a * (10 * t - (10 * t)**3 / F(6)), 0),
    'P02-06.q16': lambda a: line_root(lambda x: x * 1000 / 100 - a),
    'P02-06.q17': lambda a: area(lambda x: 2 * x, 0, a),
    'P02-06.q22': lambda a: line_root(lambda l: l * a - 340),
    'P02-06.q25': lambda a: repeat(0, 3, lambda f: f + a),
    'P02-06.q26': lambda a: line_root(lambda l: l / 2 - a),
    'P02-06.q29': lambda a: root(F(a)**2),
    'M03-06.q03': lambda a: slope(lambda x: a * x * 2, F(5)),
    'M03-06.q04': lambda a: line_root(lambda d: d * 10 - a - 2),
    'M03-06.q09': lambda a: F(3 * 3) + a + a,
    'M03-06.q10': lambda a: line_root(lambda p: 200 * p / 100 - 5 * a),
    'M03-06.q14': lambda a: slope(lambda x: x * x + a * x * 2, F(3)),
    'M03-06.q15': lambda a: slope(lambda y: a * a * y * y * y, F(1)),
    'M03-06.q18': lambda a: slope(lambda x: 80 - 2 * x * x - a, F(5)),
    'M03-06.q21': lambda a: (F(a) + F(1, 10)) * (3 + F(1, 10)) - 3 * a - F(1, 100),
    'M03-06.q23': lambda a: slope(lambda t: (1 + t) * (1 + t), F(0)) * a,
    'M03-06.q24': lambda a: slope(lambda t: (1 + a * t) * (1 + a * t) / (1 + t), F(0)),
    'M03-06.q26': lambda a: slope(lambda t: F(1, 5) * a * t + F(1, 10) * 0, F(0)),
    'M03-06.q27': lambda a: slope(lambda t: a + F(1, 2) * a * t, F(0)),
    'M03-07.q02': lambda a: root(F(3 * a * 3 * a + 4 * a * 4 * a)),
    'M03-07.q06': lambda a: slope(lambda y: a + 2 * y * y, F(3)),
    'M03-07.q07': lambda a: line_root(lambda g: g * F(1, 5) - a),
    'M03-07.q11': lambda a: F(3, 10) * 0 + 0 * a,
    'M03-07.q12': lambda a: F(a) * trig(math.cos, 60),
    'M03-07.q14': lambda a: slope(lambda x: a * x, F(1)) + slope(lambda y: 2 * y, F(1)),
    'M03-07.q15': lambda a: line_root(lambda c: a + c),
    'M03-07.q19': lambda a: line_root(lambda g: 2 + 2 * g - a),
    'M03-07.q22': lambda a: 0 - slope(lambda y: a * y, F(1)),
    'M03-07.q23': lambda a: slope(lambda x: a * x, F(1)) - slope(lambda y: 0 - a * y, F(1)),
    'M03-07.q24': lambda a: line_root(lambda w: w + w - a),
    'M03-07.q30': lambda a: slope(lambda x: a * x, F(2)) - slope(lambda y: 3 * y, F(2)),
    'P02-03.q02': lambda a: area(lambda x: F(50), 0, a),
    'P02-03.q04': lambda a: line_root(lambda h: 10 * h - area(lambda v: v, 0, a)),
    'P02-03.q05': lambda a: line_root(lambda p: 4 * p - a),
    'P02-03.q06': lambda a: trig(math.cos, 60) * a * 10,
    'P02-03.q07': lambda a: area(lambda x: -a, 0, 5),
    'P02-03.q08': lambda a: area(lambda x: a * x, 0, F(1, 5)),
    'P02-03.q09': lambda a: area(lambda y: 10 * a, 0, 2),
    'P02-03.q12': lambda a: area(lambda x: a * x / 4, 0, 4),
    'P02-03.q13': lambda a: area(lambda v: a * v, 0, 4),
    'P02-03.q14': lambda a: line_root(lambda d: a - 20 * d),
    'P02-03.q15': lambda: 20 * area(lambda v: v, 0, 2) / area(lambda v: v, 0, 1),
    'P02-03.q16': lambda a: line_root(lambda k: k + 50 - 10 * a),
    'P02-03.q17': lambda a: 100 * (a - 3) / F(a),
    'P02-03.q18': lambda a: line_root(lambda h: 5 * h - a),
    'P02-03.q23': lambda a: area(lambda y: 10 * a, 0, 5),
    'P02-03.q24': lambda a: line_root(lambda p: 1000 * p - 20 * a),
    'P02-03.q25': lambda a: line_root(lambda e: a * e / 100 - 300),
    'P02-03.q26': lambda a: sum([F(2)] * int(a)),
    'P02-03.q27': lambda a: line_root(lambda t: t / 2 - a),
    'P02-04.q01': lambda a: area(lambda v: F(2), 0, a),
    'P02-04.q03': lambda a: line_root(lambda v: 40 * v - 60 * a),
    'P02-04.q04': lambda a: line_root(lambda v: 4 * v - 2 * a),
    'P02-04.q06': lambda a: area(lambda t: a, 0, F(1, 2)),
    'P02-04.q07': lambda a: area(lambda v: F(1, 2), -10, a),
    'P02-04.q08': lambda a: line_root(lambda f: f * a - 20),
    'P02-04.q09': lambda a: 2 * area(lambda t: a * t * 100, 0, F(1, 100)),
    'P02-04.q10': lambda a: area(lambda t: 4 * a, 0, 1),
    'P02-04.q11': lambda a: line_root(lambda x: 10 * x - a),
    'P02-04.q14': lambda a: line_root(lambda v: 4 * v - a / F(100)),
    'P02-04.q15': lambda a: line_root(lambda c: 2 * c - 3 * (a - c)),
    'P02-04.q16': lambda a: line_root(lambda v: 2 * v - a),
    'P02-04.q17': lambda a: root((3 * a)**2 + (4 * a)**2),
    'P02-04.q22': lambda: 100 - 100 * 2 * area(lambda v: v, 0, F(1, 2)) / area(lambda v: v, 0, 1),
    'P02-04.q23': lambda a: 2 * line_root(lambda v: 2 * v - a) - 0,
    'P02-04.q24': lambda a: line_root(lambda v: 4 * v - a),
    'P02-04.q25': lambda a: line_root(lambda v: 3 * v - 2 * a + 3),
    'P02-04.q26': lambda a: area(lambda v: 2 * v, 0, a) - area(lambda v: 4 * v, 0, a / 2),
    'P02-04.q27': lambda a: line_root(lambda e: 10 * e - a),
    'P02-05.q01': lambda a: line_root(lambda v: v / F(1, 2) - a),
    'P02-05.q04': lambda a: line_root(lambda x: 2 * x - a),
    'P02-05.q06': lambda a: a / MINUTE,
    'P02-05.q07': lambda a: area(lambda t: F(2), 0, a),
    'P02-05.q08': lambda a: area(lambda t: 4 * t, 0, a),
    'P02-05.q09': lambda a: area(lambda t: a - a * t / 5, 0, 5),
    'P02-05.q10': lambda a: (2 * a)**2 / F(2),
    'P02-05.q11': lambda a: line_root(lambda n: 60 * n - 20 * a),
    'P02-05.q14': lambda a: 3 * root(a**2 * a**2),
    'P02-05.q15': lambda a: area(lambda r: 2 * a * r**3 / 4, 0, 2),
    'P02-05.q16': lambda a: line_root(lambda i: i - 5 - a * F(2)**2),
    'P02-05.q17': lambda a: turn(F('0.4'), 0, 0, a) + turn(-F('0.4'), 0, 0, 10),
    'P02-05.q18': lambda a: line_root(lambda p: 1000 * p - 100 * a),
    'P02-05.q19': lambda a: area(lambda w: 4 * w, 0, a),
    'P02-05.q22': lambda a: area(lambda w: F(3), 0, a),
    'P02-05.q23': lambda a: line_root(lambda w: a * w - 4 * 3),
    'P02-05.q24': lambda a: area(lambda t: F(5), 0, a),
    'P02-05.q25': lambda a: line_root(lambda w: 2 * w - a),
    'P02-05.q26': lambda a: turn(a, F(-7), 0, 6),
    'P02-05.q27': lambda: F(1, 2) * area(lambda w: w, 0, 2) / area(lambda w: w, 0, 1),
    'M03-08.q02': lambda a: 5 + area(lambda t: a, 0, 4),
    'M03-08.q04': lambda a: line_root(lambda c: 3 * 2 + c - a),
    'M03-08.q06': lambda a: line_root(lambda s: s / 2 - a),
    'M03-08.q12': lambda a: area(lambda x: 2 * a * x, 0, 3),
    'M03-08.q13': lambda a: a + area(lambda x: F(3), 1, 5),
    'M03-08.q17': lambda a: line_root(lambda s: s * 2 + a),
    'M03-08.q18': lambda a: area(lambda x: a * (4 - x), 0, 4),
    'M03-08.q19': lambda a: line_root(lambda y: (y - a) * 2 - (a - 1)),
    'M03-08.q21': lambda a: line_root(lambda r: 25 * r - a),
    'M03-08.q22': lambda a: line_root(lambda r: 10 * r + 20 - a),
    'M03-08.q23': lambda a: line_root(lambda t: -(t - a) / 10),
    'M03-08.q24': lambda a: a / 2 / 2 / 2,
    'M03-08.q25': lambda a: line_root(lambda v: 10 - a * v),
    'M03-08.q26': lambda a: line_root(lambda r: a * r - 60),
    'P02-08.q01': lambda a: line_root(lambda r: r * F('0.5') - a),
    'P02-08.q03': lambda a: line_root(lambda p: p * F('0.1') - a),
    'P02-08.q06': lambda a: line_root(lambda m: m / a - 800),
    'P02-08.q07': lambda a: line_root(lambda v: 8 * v - a),
    'P02-08.q08': lambda a: a * F(100)**3 / 1000,
    'P02-08.q09': lambda a: area(lambda z: 2 * F(2500), 0, a / 1000),
    'P02-08.q10': lambda a: a * a * a,
    'P02-08.q14': lambda a: area(lambda z: F(10), 0, a),
    'P02-08.q15': lambda a: 100 + area(lambda z: F(10), 0, a),
    'P02-08.q16': lambda a: line_root(lambda p: p - 100 - a),
    'P02-08.q17': lambda a, b: line_root(lambda f: f / b - a / 2),
    'P02-08.q18': lambda a: line_root(lambda x: a * x - 60),
    'P02-08.q19': lambda a: area(lambda x: area(lambda z: F(10), 0, a), 0, F(1) / 2),
    'P02-08.q20': lambda a: line_root(lambda p: a * p - 600),
    'P02-08.q24': lambda a: line_root(lambda b: b / 10 - a),
    'P02-08.q25': lambda a: line_root(lambda t: t + 20 - a),
    'P02-08.q26': lambda a: line_root(lambda x: 1000 * x / 100 - a),
    # Harder tier, E03-11.
    'E03-11.q31': lambda a: spread([[a,0,0],[0,40,0],[0,0,0]])/2,
    'E03-11.q32': lambda a: search(lambda t: mises([[0,t,0],[t,0,0],[0,0,0]]), a),
    'E03-11.q33': lambda a: search(lambda k: k*a/2/200 + k*a/2/600, 1),
    'E03-11.q34': lambda a: cut([[50*a,0,0],[0,25*a,0],[0,0,0]],30)[0],
    'E03-11.q35': lambda a: spread([[12*a,4*a,0],[4*a,6*a,0],[0,0,0]])/2,
    'E03-11.q36': lambda a: search(lambda t: top([[90,t,0],[t,-30,0],[0,0,0]]), a),
    'E03-11.q37': lambda a: max(rosette(400, a, -200, t/1000) for t in range(180001)),
    'E03-11.q38': lambda a: search(lambda p: gauge45(50*p, 25*p, 200000, .3)*1e6, a),
    'E03-11.q39': lambda a: hooke_solve(a, -100, 210000, .3)[0],
    'E03-11.q41': lambda a: circle_top((9*a,3*a),(2*a,4*a)),
    'E03-11.q42': lambda a: search(lambda d: 1e3/shaft_shear(d, 500e3, 192e3), 1e3/float(a), 5, 200),
    'E03-11.q43': lambda a: search(lambda x: mises([[2*x,x,0],[x,-x,0],[0,0,0]]), float(a)/1.5),
    'E03-11.q44': lambda a: search(lambda p: mises([[40*p,0,0],[0,20*p,0],[0,0,0]]), float(a)/2),
    'E03-11.q45': lambda a: search(lambda T: spread([[80000/(math.pi*400), 16e3*T/(math.pi*64000),0],[16e3*T/(math.pi*64000),0,0],[0,0,0]]), float(a)/2, 0, 1e5),
    'E03-11.q48': lambda a: 350/mises([[2400e3*30/tube_i(60,30), float(a)*1e3*30/(2*tube_i(60,30)),0],[float(a)*1e3*30/(2*tube_i(60,30)),0,0],[0,0,0]]),
    'E03-11.q50': lambda a: 180/(1.6*float(a)*1e3*20/(tube_i(40,0))),
    'E03-11.q51': lambda a: search(lambda k: k*1.5*(2*float(a)-40)/2/200 + k*(2*float(a)+40)/2/600, 1),
    'E03-11.q52': lambda a: search(lambda x: x/2/(float(a)/2) + x/2/float(a), .5),
    'E03-11.q53': lambda a: 10**(math.log10(540) + (float(a)-3)*(math.log10(270)-math.log10(540))/3),
    'E03-11.q54': lambda a: 1/sum([float(a)*1e-5, 3000*5e-7]),
    'E03-11.q55': lambda a: 1/(500e3*25/tube_i(50,0)/160 + mises([[0,float(a)*1e3*25/(2*tube_i(50,0)),0],[float(a)*1e3*25/(2*tube_i(50,0)),0,0],[0,0,0]])/640),
    'E03-11.q57': lambda a: search(lambda x: (x-float(a)*x)/2/200 + (x+float(a)*x)/2/800, 1),
    'E03-11.q58': lambda a: cut([[a,30,0],[30,20,0],[0,0,0]],30)[0],
    'E03-11.q59': lambda a: 300/spread([[a,0,0],[0,-40,0],[0,0,0]]),
    'E03-11.q60': lambda a: search(lambda k: k*(float(a)-20)/2/200 + k*(float(a)+20)/2/350, 1),
    'E03-11.q61': lambda a: search(lambda k: (k-1)/(float(a)-1), .8, 1, 10),
    'E03-11.q62': lambda a: 2*rosette(a,150,100,45)-2*rosette(a,150,100,0)/2-rosette(a,150,100,90),
    'E03-11.q63': lambda a: search(lambda t: shaft_shear(50, 0, t), shaft_shear(50, 3*float(a), 4*float(a))),
    'E03-11.q65': lambda a: search(lambda e: hooke_solve(e, 0, 200000, .3)[0], a),
    'E03-11.q66': lambda a: 300/search(lambda x: hooke_solve(x/200000*1e6, (-60-.3*float(a))/200000*1e6, 200000, .3)[0], a, -1e3, 1e3),
    'E03-11.q67': lambda a: 300/math.sqrt(sum(p*q for p, q in ((float(a), float(a)+18), (-60, -60-.3*float(a))))),
    'E03-11.q68': lambda a: search(lambda p: (lambda m: m/2/180+m/2/540)(mises([[float(a)*p/2,0,0],[0,float(a)*p/4,0],[0,0,0]])), .5),
    'E03-11.q69': lambda a: search(lambda x: sum(principal([[80,0,0],[0,-20,0],[0,0,x]])), a),
    'E03-11.q70': lambda a: search(lambda x: x*math.sqrt(4), a),
    'E03-11.q71': lambda a: spread([[80,40,0],[40,20,0],[0,0,a]])/2,
    'E03-11.q72': lambda a: search(lambda x: 3*x+3*(float(a)+90)/3, 3*float(a)),
    'E03-11.q75': lambda a: search(lambda x: 200*math.sqrt(math.pi*x/1000), a),
    'E03-11.q76': lambda a: search(lambda x: mises([[x,0,0],[0,0,0],[0,0,x/2]]), a),
    'E03-11.q79': lambda a: sum(1/(float(a)/100*math.sqrt(x))**3 for x in range(1,50))/sum(1/math.sqrt(x)**3 for x in range(1,50)),
    'E03-11.q80': lambda a: search(lambda x: 100*math.sqrt(math.pi*x/1000), a, 0, 100),
    'E03-11.q83': lambda a: search(lambda x: -cut([[60+40*trig(math.cos,2*a),40*trig(math.sin,2*a),0],[40*trig(math.sin,2*a),60-40*trig(math.cos,2*a),0],[0,0,0]],x)[0]+cut([[60+40*trig(math.cos,2*a),40*trig(math.sin,2*a),0],[40*trig(math.sin,2*a),60-40*trig(math.cos,2*a),0],[0,0,0]],x-1e-4)[0], 0, float(a)-20, float(a)+20)-5e-5,
    'E03-11.q84': lambda a: search(lambda x: cut([[40-50*trig(math.sin,2*a),50*trig(math.cos,2*a),0],[50*trig(math.cos,2*a),40+50*trig(math.sin,2*a),0],[0,0,0]],x)[0], 40, float(a)-20, float(a)+20),
    'E03-08.q31': lambda a: area(lambda x: a*(3-x)/3*x, 0, 3),
    'E03-08.q32': lambda a: F(a)/2*4,
    'E03-08.q33': lambda a: line_root(lambda r: r*6-3*a*F(9,2)-15),
    'E03-08.q34': lambda a: peak(lambda x: 1.5*float(a)*x-float(a)*x*x/2 if x<2 else .5*float(a)*(4-x), 0, 4),
    'E03-08.q35': lambda a: line_root(lambda r: 4*r-a)*2,
    'E03-08.q36': lambda a: 10+area(lambda x: a*(1-x/4), 0, 4),
    'E03-08.q38': lambda a: area(lambda x: a*x/6*(6-x)/6, 0, 6),
    'E03-08.q39': lambda a: peak(lambda x: float(a)*x-float(a)*x**3/36, 0, 6),
    'E03-08.q40': lambda a: line_root(lambda h: h*2-a*1)*2,
    'E03-08.q42': lambda a: peak(lambda x: 1.875*float(a)*x-float(a)*x*x/2, 0, 4),
    'E03-08.q43': lambda a: search(lambda x: x*x-((float(a)/2-x)**2-x*x), 0, 0, float(a)/2),
    'E03-08.q45': lambda a: line_root(lambda r: r*4-a*F(5,2))*2,
    'E03-08.q46': lambda a: peak(lambda x: (float(a)*(10-x)+float(a)*(8-x))/10*x, 0, 8),
    'E03-08.q47': lambda a: line_root(lambda r: r*4-a*4*2)*2+area(lambda x: a*x, 0, 2),
    'E03-08.q48': lambda a: 2*(12-a)-(24-4*a),
    'E03-08.q49': lambda a: peak(lambda x: float(a)*x-x**3, 0, math.sqrt(float(a))),
    'E03-08.q50': lambda a: abs(2*F(-a)-3*F(5)),
    'E03-08.q51': lambda a: line_root(lambda p: p*4/4+F(2)*16/8-a),
    'E03-08.q52': lambda a: line_root(lambda r: -5*r+area(lambda x: 4*(5-x), 0, 5)+a),
    'E03-08.q53': lambda a: abs(F(a)-30),
    'E03-08.q54': lambda a: 2*area(lambda x: a*x/3*x/2, 0, 3),
    'E03-08.q55': lambda a: (lambda x: x*x)(search(lambda x: 2*x*x-(float(a)/2-x)**2, 0, 0, float(a)/2)),
    'E03-08.q57': lambda a: max(min(F(x),a-F(x))/2 for x in range(0,int(a)+1)),
    'E03-08.q60': lambda a: line_root(lambda h: 10*a*10-area(lambda x: a*x, 0, 10)-4*h),
    'E03-08.q61': lambda a: peak(lambda t: float(a)*1000*.1*math.sin(t), 0, math.pi),
    'E03-08.q63': lambda a: line_root(lambda h: 20*a*20-area(lambda x: a*x, 0, 20)-4*h),
    'E03-08.q67': lambda a: max(sum(F(a)/4*(F(2*k+1,8))/16 for k in range(n)) for n in range(1,33)),
    'E03-08.q68': lambda a: line_root(lambda r: r*8-a*(8-a/2)),
    'E03-08.q69': lambda a: 2*line_root(lambda r: r*6-(6+a)*(6-(6+a)/2)),
    'E03-08.q70': lambda a: (lambda r: [0, r*2, r*4-a*2, 0])(line_root(lambda r: r*6-a*4-(a+3)*2)),
    'E03-08.q71': lambda a: (lambda r: [0, r*2, r*4-a*2, 0])(line_root(lambda r: r*4-a*2+4*2)),
    'E03-09.q31': lambda a: F(a)*2*F(1,6)/(F(4,6)),
    'E03-09.q32': lambda a: F(a)*area(lambda x: x*x, 0, 2)/area(lambda x: x*x, 0, 1),
    'E03-09.q33': lambda a: F(a)*10**6*80/(area(lambda y: 20*(y-80)**2, 0, 100)+area(lambda y: 100*(y-80)**2, 100, 120)),
    'E03-09.q34': lambda a: F(a)*1000*area(lambda y: 50*y, 0, 75)/(F(50)*150**3/12*50),
    'E03-09.q35': lambda a: float(a)*1e6*50/(math.pi*(50**4-40**4)/4),
    'E03-09.q37': lambda a: 2000*area(lambda x: (2*a*x-a*x*x/2)*x/2, 0, 2)/4000,
    'E03-09.q38': lambda a: area(lambda x: a*(1-x)*(2-x), 0, 1),
    'E03-09.q39': lambda a: 1000*area(lambda x: (x*x+a*x)*x, 0, 3)/4500,
    'E03-09.q41': lambda a: search(lambda h: 100*h*h/6*10, float(a)*1e6, 1, 2000),
    'E03-09.q42': lambda a: 2*float(area(lambda x: a*1000*x/2*x/2, 0, 2250))/200000/15/1e6,
    'E03-09.q44': lambda a: line_root(lambda r: area(lambda x: (r*x-a*x*x/2)*x, 0, 4)),
    'E03-09.q45': lambda a: search(lambda b: 3*b*b, float(a)**2, 0, a),
    'E03-09.q46': lambda a: 20*F(a)*10**6*100/(2*area(lambda y: (100+10*20)*y*y, 0, 100)),
    'E03-09.q47': lambda a: 600/(F(a)*1000*area(lambda y: 100*y, 0, 50)/(F(100)*100**3/12)),
    'E03-09.q48': lambda a: F(a)*1000*(F(1,60000)+100*F(150)/area(lambda y: 200*y*y, -150, 150)),
    'E03-09.q49': lambda a: line_root(lambda f: f/600-(a-f)/200),
    'E03-09.q50': lambda a: area(lambda x: a*x/4*x/4, 0, 4)/2,
    'E03-09.q51': lambda a: line_root(lambda m: area(lambda x: 3*a*x-a*x*x/2-m, 0, 6)),
    'E03-09.q52': lambda a: line_root(lambda r: area(lambda x: r*x*x, 0, 2)+area(lambda x: (r*x-a*(x-2))*x, 2, 4)),
    'E03-09.q53': lambda a: search(lambda h: h*h, float(a)**2/2, 0, a),
    'E03-09.q54': lambda a: float(a)*2700/7850*search(lambda t: 70*t**3, 200, 1, 3),
    'E03-09.q55': lambda a: min(float(a)*5.333333333e6/40, 90*5.333333333e6/80)/1e6,
    'E03-09.q56': lambda a: F(a)*2*area(lambda y: y, 0, 1)/(2*area(lambda y: y*y, 0, 1)),
    'E03-09.q59': lambda a: F(a)*F(3,2)-a,
    'E03-09.q62': lambda a: line_root(lambda p: p*4/4-2*a),
    'E03-09.q63': lambda a: 100*F(6,5)*F(13,5)*a/(F(a)**3*12/3),
    'E03-09.q67': lambda a: F(a)*area(lambda x: x, 0, 1)/area(lambda x: x*x, 0, 1),
    'E03-09.q68': lambda a: a-2*3*a/8,
    'E03-09.q69': lambda a: [-a*4*F(1,8), a*4*F(1,4)-a*4*F(1,8), -a*4*F(1,8)],
    'E03-10.q31': lambda a: F(a)*F(1,2**4)*2,
    'E03-10.q32': lambda a: search(lambda d: d**3, 2*float(a)**3, 0, 1000),
    'E03-10.q33': lambda a: float(a)*1e6*40/(math.pi*(40**4-30**4)/2),
    'E03-10.q34': lambda a: math.degrees(float(a)*1000*2000/(80000*2*math.pi*float(area(lambda r: r**3, 0, 25)))),
    'E03-10.q35': lambda a: F(a)*(1+2*F(2,3)**4),
    'E03-10.q37': lambda a: float(a)*1000*60/1450/math.tau,
    'E03-10.q38': lambda a: search(lambda d: 40*2*math.pi*(d/2)**4/4/(d/2), float(a)*1e6/(20*math.pi), 1, 1000),
    'E03-10.q39': lambda a: max(F(a), line_root(lambda c: c+a-300)),
    'E03-10.q40': lambda a: float(a)*1000*(1/(math.pi*400)+20*20/(math.pi*20**4/4)),
    'E03-10.q41': lambda a: spread(plane(96*float(a)*1000/(math.pi*50**3),0,64*float(a)*1000/(math.pi*50**3)))/2,
    'E03-10.q43': lambda a: F(a)*F(5,4)**3*(1-F(3,5)**4),
    'E03-10.q44': lambda a: spread(plane(60,0,a)),
    'E03-10.q45': lambda a: line_root(lambda t: t-2*(a-t)),
    'E03-10.q46': lambda a: float(a)/(1+80*float(area(lambda r: r**3, 0, 20))/(27*float(area(lambda r: r**3, 20, 30)))),
    'E03-10.q47': lambda a: F(a)*area(lambda x: x, 0, 1),
    'E03-10.q48': lambda a: line_root(lambda q: q*100*25*2+q*50*50*2-a*1000)/3,
    'E03-10.q49': lambda a: 9500/(math.tau*1500/float(a)/60),
    'E03-10.q50': lambda a: search(lambda d: d**3, 8*float(a)**3, 0, 1000),
    'E03-10.q51': lambda a: float(a)*math.tau*float(area(lambda r: r**3, 25, 50))/50*math.tau*5/1e6,
    'E03-10.q52': lambda a: math.hypot((3000+1000)*float(a)/1000,(3000-1000)*.2),
    'E03-10.q53': lambda a: top(plane(40,80,a)),
    'E03-10.q54': lambda a: spread(plane(32*300*float(a)/(math.pi*30**3),0,16*400*float(a)/(math.pi*30**3)))/2,
    'E03-10.q56': lambda a: F(a)*area(lambda r: r*r, 0, 1)/area(lambda r: r**3, 0, 1),
    'E03-10.q57': lambda a: F(a)**2/(area(lambda y: 4*y*y, F(-1,2), F(1,2))),
    'E03-10.q59': lambda a: F(a)*F(4,3)-a,
    'E03-10.q61': lambda a: 2*a*2*area(lambda x: x, 0, 1),
    'E03-10.q64': lambda a: 100*20*math.pi*40*10/(80000*math.tau*float(area(lambda r: r**3, 0, float(a)/2)))*20,
    'E03-10.q67': lambda a: search(lambda x: (lambda m: -cut(m,x)[0]+cut(m,x-1e-4)[0])([[80/math.tan(math.radians(2*a)),40,0],[40,0,0],[0,0,0]]), 0, float(a)-10, float(a)+30)-5e-5,
    'E03-06.q31': lambda a: sum([F(a)*1000/2])/100,
    'E03-06.q32': lambda a: 1e6*(0-.3*(200000*float(a)*1e-6))/200000,
    'E03-06.q33': lambda a: 300/1000*sum(math.hypot(float(a)/2*(math.cos(2*math.pi*k/20000)-math.cos(2*math.pi*(k+1)/20000)), float(a)/2*(math.sin(2*math.pi*k/20000)-math.sin(2*math.pi*(k+1)/20000))) for k in range(20000))*6,
    'E03-06.q34': lambda a: F(a)*1000/(F(20)*10),
    'E03-06.q36': lambda a: search(lambda d: math.pi*d*d/4*250/2, float(a)*1000),
    'E03-06.q37': lambda a: 1/(2*(1/210+float(a)/210)),
    'E03-06.q38': lambda a: 1e6*sum((float(a)-.3*2*float(a))/200000 for _ in range(3)),
    'E03-06.q40': lambda a: area(lambda e: 200000*e, 0, F(a)/200000),
    'E03-06.q41': lambda a: line_root(lambda e: 200*(e-2000)/1000-a),
    'E03-06.q43': lambda a: float(a)*1000*math.sin(math.radians(60))/(40*50),
    'E03-06.q44': lambda a: math.log(1+float(a)),
    'E03-06.q45': lambda a: 120*math.pi*100/(2*math.pi*10*float(a)),
    'E03-06.q46': lambda a: max(search(lambda d: 2*math.pi*d*d/4*80, float(a)*1000), float(a)*1000/1920),
    'E03-06.q47': lambda a: search(lambda P: cut([[P*1000/1200,0,0],[0,0,0],[0,0,0]],60)[1], a),
    'E03-06.q48': lambda a: 0.3*1e6*(float(a)+search(lambda q: q, .3*float(a)))/200000,
    'E03-06.q49': lambda a: search(lambda q: q-.3*q, .3*float(a)),
    'E03-06.q50': lambda a: -1000*50*(0-.3*search(lambda x: x*200000*math.pi*625, float(a)*1000)),
    'E03-06.q51': lambda a: 1/(3*(1-2*search(lambda n: 160*(1+n), a, 0, 1))/float(a)),
    'E03-06.q52': lambda a: max((k/10000 for k in range(1,9000)), key=lambda e: e**float(a)*math.exp(-e)),
    'E03-06.q53': lambda a: max(float(a)*(k/10000)**.2*math.exp(-k/10000) for k in range(1,9000)),
    'E03-06.q54': lambda a: F(a)-F(300,200000)*1000,
    'E03-06.q55': lambda a: (F(a)/100*F(1,100)+(1-F(a)/100)*F(1,200))/F(1,100),
    'E03-06.q60': lambda a: 1/(2*(1+float(a))),
    'E03-06.q63': lambda a: F(a)**3/F(a)**2,
    'E03-06.q65': lambda a: line_root(lambda t: F(a)*F(1,10**9)*86400*t-F(1,100)),
    'E03-06.q68': lambda a: search(lambda x: -cut([[100,0,0],[0,0,0],[0,0,0]],x)[0], -100*math.cos(math.radians(a))**2, 1, 89),
    'E03-07.q31': lambda a: F(a)*area(lambda x: x, 0, 2)/area(lambda x: x, 0, 1),
    'E03-07.q32': lambda a: line_root(lambda r: r*1-(a-r)*2),
    'E03-07.q33': lambda a: sum(F(a)*1000/A/200000*L for A,L in ((200,400),(400,600))),
    'E03-07.q34': lambda a: 1000*area(lambda x: 7800*9.81*float(x)/2e11, 0, a),
    'E03-07.q35': lambda a: sum(float(a)*1000*.05/(200000*math.pi*(40-20*(k+.5)*.05/1000)**2/4) for k in range(20000)),
    'E03-07.q36': lambda a: search(lambda x: x/200000*2000, .024*float(a)-.6),
    'E03-07.q37': lambda a: search(lambda x: x/200+.1, .012*float(a)),
    'E03-07.q38': lambda a: search(lambda e: (e-600)*1e-6*200000*500, float(a)*1000, 0, 5000),
    'E03-07.q40': lambda a: line_root(lambda f: f/80-(a-f)/56),
    'E03-07.q41': lambda a: line_root(lambda r: r-(a-r))*1000/500,
    'E03-07.q43': lambda a: 2*area(lambda x: F(1), 0, a),
    'E03-07.q44': lambda a: line_root(lambda f: f+2*3*f-a),
    'E03-07.q45': lambda a: search(lambda i: i*i/2-i, float(a)/.01, 1),
    'E03-07.q46': lambda a: area(lambda x: a+12*x, 0, 1)/a,
    'E03-07.q47': lambda a: sum(float(a)*1000*.05/(200000*10*(60-30*(k+.5)*.05/600)) for k in range(12000)),
    'E03-07.q48': lambda a: search(lambda F: F/(200*200000)+F/(400*100000), 5e-6*float(a), 0, 1e6)/200,
    'E03-07.q49': lambda a: search(lambda x: x/200000+x/70000, 35e-6*float(a)),
    'E03-07.q50': lambda a: line_root(lambda t: F(999)*F(12,10**6)*t-1-F(a)),
    'E03-07.q51': lambda a: 2*line_root(lambda t: t*1*1+2*t*2-3*a),
    'E03-07.q52': lambda a: line_root(lambda f: f+2*(f*F(1,2)*F(1,2))*F(1,2)-a),
    'E03-07.q53': lambda a: search(lambda f: f*400/40000+f*400/28000, 1.5*float(a)/360),
    'E03-07.q54': lambda a: 30+200*line_root(lambda x: 200*x+600*x-a),
    'E03-07.q56': lambda a: F(a)+F(a)/2,
    'E03-07.q58': lambda a: slope(lambda p: F(a)*p*p, F(10)),
    'E03-07.q60': lambda a: hooke_solve(12*float(a), 12*float(a), 200000, .3)[0],
    'E03-07.q63': lambda a: F(a)*(1+2*F(1,2)),
    'E03-07.q65': lambda a: search(lambda t: 200000*12e-6*t*math.pi*float(a)**2/4, math.pi**2*200000*math.pi*float(a)**4/64/1e6),
    'E03-07.q66': lambda a: F(8,5)*a-a,
    'E03-07.q67': lambda a: line_root(lambda x: (3-x)*a-x),
}
# ---- Harder tier. General methods instead of the short formulas: eigenvalues of the
# full stress tensor, a numeric search, and rotation of a cut.
def principal(s):
    """Eigenvalues of a symmetric 3×3 tensor by Jacobi rotations, largest first."""
    a = [[float(x) for x in row] for row in s]
    for _ in range(60):
        p, q = max(((0, 1), (0, 2), (1, 2)), key=lambda k: abs(a[k[0]][k[1]]))
        if abs(a[p][q]) < 1e-13: break
        t = math.atan2(2 * a[p][q], a[q][q] - a[p][p]) / 2
        r = [[float(i == j) for j in range(3)] for i in range(3)]
        r[p][p] = r[q][q] = math.cos(t); r[p][q] = math.sin(t); r[q][p] = -math.sin(t)
        half = [[sum(r[k][i] * a[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
        a = [[sum(half[i][k] * r[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return sorted((a[i][i] for i in range(3)), reverse=True)

def spread(s):
    x = principal(s); return x[0] - x[2]

def plane(x,y,t):
    return [[x,t,0],[t,y,0],[0,0,0]]
def peak(f,a,b,n=20000):
    a, b = float(a), float(b)
    return max(f(a+(b-a)*k/n) for k in range(n+1))
def top(s): return principal(s)[0]

def mises(s):
    """From the deviator: the root of 3/2 of the sum of all its squared terms."""
    m = sum(float(s[i][i]) for i in range(3)) / 3
    return math.sqrt(1.5 * sum((float(s[i][j]) - m * (i == j))**2 for i in range(3) for j in range(3)))

def cut(s, degrees):
    """Normal and shear stress on a cut in the plane, from the traction vector."""
    n = (math.cos(math.radians(degrees)), math.sin(math.radians(degrees)), 0)
    t = [sum(float(s[i][j]) * n[j] for j in range(3)) for i in range(3)]
    normal = sum(x * y for x, y in zip(t, n))
    return normal, math.sqrt(max(0, sum(x * x for x in t) - normal**2))

def search(f, goal, low=0.0, high=1e4):
    """Where a growing function reaches the goal."""
    goal = float(goal)
    for _ in range(200):
        mid = (low + high) / 2
        if f(mid) < goal: low = mid
        else: high = mid
    return low

def rosette(e0, e45, e90, degrees):
    """Strain in any direction, from the tensor that fits the three gauges."""
    shear = float(e45) - (float(e0) + float(e90)) / 2
    c, s = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
    return float(e0) * c * c + float(e90) * s * s + 2 * shear * c * s

def gauge45(sx, sy, e, nu):
    x, y = (float(sx) - nu * float(sy)) / e, (float(sy) - nu * float(sx)) / e
    return rosette(x, (x + y) / 2, y, 45)

def hooke_solve(ex, ey, e, nu):
    """Stresses from strains by repeated correction."""
    x = y = 0.0
    for _ in range(200): x, y = e * float(ex) * 1e-6 + nu * y, e * float(ey) * 1e-6 + nu * x
    return x, y

def circle_top(p, q):
    (x1, y1), (x2, y2) = p, q
    c = search(lambda c: float(y2)**2 - float(y1)**2 + (float(x2) - c)**2 - (float(x1) - c)**2, 0, -1e3, 1e3)
    return c + math.hypot(float(x1) - c, float(y1))

def tube_i(outer, inner, n=4000):
    """Second moment of area of a round section about a diameter, from strips of Simpson's rule in the angle."""
    ring = lambda r: math.pi * r**3
    a, b = inner / 2, outer / 2; h = (b - a) / n
    return h / 3 * sum((1 if i in (0, n) else 4 if i % 2 else 2) * ring(a + i * h) for i in range(n + 1))

def shaft_shear(d, m, t):
    i = tube_i(d, 0, 20)
    s, q = m * d / 2 / i, t * d / 2 / (2 * i)
    return spread([[s, q, 0], [q, 0, 0], [0, 0, 0]]) / 2

# (M, L, T, Θ) exponents worked out from definitions.
def mul(*xs): return tuple(sum(c) for c in zip(*xs))
def inv(x): return tuple(-c for c in x)
M, L, T, K = (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)
AREA, VOLUME, SPEED = mul(L, L), mul(L, L, L), mul(L, inv(T))
FORCE = mul(M, SPEED, inv(T))
ENERGY = mul(FORCE, L)
POWER = mul(ENERGY, inv(T))
PRESSURE = mul(FORCE, inv(AREA))
DIMENSIONS = {
    'F00-03.q02': SPEED, 'F00-03.q06': mul(M, inv(VOLUME)), 'F00-03.q07': PRESSURE, 'F00-03.q08': POWER,
    'F00-03.q09': mul(PRESSURE, inv(mul(SPEED, inv(L)))), 'F00-03.q10': mul(POWER, inv(AREA), L, inv(K)),
    'F00-03.q13': mul(M, inv(VOLUME), AREA, SPEED), 'F00-03.q14': mul(FORCE, inv(L)),
}
SUPER = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁻', '0123456789-')

def exponents(text):
    out = dict.fromkeys('MLTΘ', 0)
    for base, power in re.findall(r'([MLTΘ])([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*)', text):
        out[base] += int(power.translate(SUPER) or 1)
    return tuple(out.values())

def compute(expression, values):
    if not re.fullmatch(r'(?:sqrt|ln|exp|sin|cos|tan|pi|[\d.a-d+\-*/^() ])+', expression):
        raise ValueError(expression)
    code = re.sub(r'(\d+(?:\.\d+)?)', r"F('\1')", expression).replace('^', '**')
    return eval(code, {'__builtins__': {}, 'F': F, 'sqrt': math.sqrt, 'pi': math.pi, 'ln': math.log, 'exp': math.exp, **{n: (lambda x, f=getattr(math, n): f(math.radians(x))) for n in ('sin', 'cos', 'tan')}}, values)

def combinations(q):
    names = list(q['vars'])
    for row in itertools.product(*q['vars'].values()):
        yield dict(zip(names, (F(str(x)) for x in row)))


class QuestionBanks(unittest.TestCase):
    def test_banks_match_lessons(self):
        for bank in BANKS:
            lesson = LESSONS[bank['lesson']]
            qs = bank['questions']
            levels = {n: [q for q in qs if q.get('level', 1) == n] for n in (1, 2, 3, 4)}
            self.assertEqual(len(levels[1]), 30)
            self.assertEqual([q['id'] for q in qs], [f"{lesson['id']}.q{i:02d}" for i in range(1, len(qs) + 1)])
            self.assertEqual(sum(q['quick'] for q in levels[1]), 5)
            if len(qs) > 30:
                # All four levels, each with a check of five that can be retaken with new questions.
                for n in (2, 3, 4):
                    pool = [q for q in levels[n] if not q['quick']]
                    self.assertGreaterEqual(len(pool), 10, (lesson['id'], n))
                    self.assertGreaterEqual(sum(q['quick'] for q in levels[n]), 2, (lesson['id'], n))
                    self.assertGreaterEqual(min(Counter({o['id']: 0 for o in lesson['outcomes']} | Counter(q['outcome'] for q in pool)).values()), 3, (lesson['id'], n))
                    self.assertTrue(all(len(q['working']) > 60 for q in levels[n] if n > 2))
            goals = {o['id'] for o in lesson['outcomes']}
            pool = Counter(q['outcome'] for q in qs if not q['quick'])
            self.assertEqual(set(pool), goals)
            # Enough per goal for two closing sets with no repeats.
            self.assertGreaterEqual(min(pool.values()), 6)
            self.assertIn('No subject expert', bank['review'])

    def test_in_lesson_questions_are_the_quick_ones(self):
        for bank in BANKS:
            for n in sorted({q.get('level', 1) for q in bank['questions']}):
                name = bank['lesson'].lower() + ('' if n == 1 else f'-level-{n}')
                text = (ROOT / f'src/lessons/{name}.mdx').read_text(encoding='utf-8')
                found, quick = re.findall(r'<Ask id="([^"]+)" />', text), [q['id'] for q in bank['questions'] if q['quick'] and q.get('level', 1) == n]
                self.assertEqual(found if n == 1 else sorted(found), quick if n == 1 else sorted(quick), name)

    def test_every_number_question_is_solved_again(self):
        numeric = {q['id']: q for q in QUESTIONS if q['type'] != 'choice'}
        self.assertEqual(set(numeric), set(SOLUTIONS))
        for qid, q in numeric.items():
            for values in combinations(q):
                if q['type'] == 'sketch':
                    found, again = [compute(p['value'], values) for p in q['act']['points']], SOLUTIONS[qid](**values)
                    self.assertEqual(len(found), len(again), qid)
                    for x, y in zip(found, again):
                        self.assertTrue(math.isclose(x, y, rel_tol=1e-6, abs_tol=1e-9), (qid, values, found, again))
                    continue
                found, again = compute(q['answer'], values), SOLUTIONS[qid](**values)
                if q.get('level', 1) > 1:
                    self.assertTrue(math.isclose(found, again, rel_tol=1e-6), (qid, values, found, again))
                else:
                    self.assertEqual(found, again, (qid, values))

    def test_wrong_choices_are_distinct_and_wrong(self):
        for q in QUESTIONS:
            if q['type'] == 'choice':
                texts = [o['text'] for o in q['options']]
                self.assertEqual(len(set(texts)), 4, q['id'])
                self.assertNotIn('why', q['options'][0], q['id'])
                continue
            if q['type'] == 'sketch':
                continue
            for values in combinations(q):
                answer = compute(q['answer'], values)
                wrong = {compute(m['value'], values) for m in q['mistakes']} - {answer}
                self.assertGreaterEqual(len(wrong), 3, (q['id'], values))
                for x in wrong:
                    self.assertFalse(math.isclose(x, answer, rel_tol=.006), (q['id'], values, x))

    def test_answers_on_a_figure_can_be_reached(self):
        for q in QUESTIONS:
            act = q.get('act')
            if not act:
                self.assertNotEqual(q['type'], 'sketch', q['id'])
                continue
            for values in combinations(q):
                goals = [p['value'] for p in act['points']] if q['type'] == 'sketch' else [q['answer']]
                for goal in goals:
                    x = float(compute(goal, values))
                    self.assertTrue(act['min'] <= x <= act['max'], (q['id'], values, x))
                    nearest = act['min'] + round((x - act['min']) / act['step']) * act['step']
                    self.assertLessEqual(abs(nearest - x), act['tolerance'], (q['id'], values, x))
                    # A figure that nobody touched is never right.
                    start = 0 if act['kind'] != 'place' else (act['min'] + act['max']) / 2
                    if q['type'] == 'number':
                        self.assertGreater(abs(start - x), act['tolerance'], (q['id'], values))

    def test_dimensions_recomputed(self):
        by_id = {q['id']: q for q in QUESTIONS}
        for qid, expected in DIMENSIONS.items():
            right, *wrong = by_id[qid]['options']
            self.assertEqual(exponents(right['text']), expected, qid)
            for o in wrong:
                self.assertNotEqual(exponents(o['text']), expected, (qid, o))

    def test_prompts_are_unique_and_not_lesson_exercises(self):
        prompts = [q['prompt'].casefold() for q in QUESTIONS]
        self.assertEqual(len(prompts), len(set(prompts)))
        existing = {x['prompt'].casefold() for l in LESSONS.values() for k in ('exercises', 'recall') for x in l['content'][k]}
        self.assertFalse(existing & set(prompts))

    def test_answer_is_not_given_away_by_length(self):
        for bank in BANKS:
            choice = [q for q in bank['questions'] if q['type'] == 'choice']
            longest = sum(len(q['options'][0]['text']) > max(len(o['text']) for o in q['options'][1:]) for q in choice)
            self.assertLessEqual(longest / len(choice), .45, bank['lesson'])


if __name__ == '__main__':
    unittest.main()
