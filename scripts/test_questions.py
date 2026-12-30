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
}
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
    if not re.fullmatch(r'[\d.a-d+\-*/^() ]+', expression):
        raise ValueError(expression)
    code = re.sub(r'(\d+(?:\.\d+)?)', r"F('\1')", expression).replace('^', '**')
    return eval(code, {'__builtins__': {}, 'F': F}, values)

def combinations(q):
    names = list(q['vars'])
    for row in itertools.product(*q['vars'].values()):
        yield dict(zip(names, (F(str(x)) for x in row)))


class QuestionBanks(unittest.TestCase):
    def test_banks_match_lessons(self):
        for bank in BANKS:
            lesson = LESSONS[bank['lesson']]
            qs = bank['questions']
            self.assertEqual(len(qs), 30)
            self.assertEqual([q['id'] for q in qs], [f"{lesson['id']}.q{i:02d}" for i in range(1, 31)])
            self.assertEqual(sum(q['quick'] for q in qs), 5)
            goals = {o['id'] for o in lesson['outcomes']}
            pool = Counter(q['outcome'] for q in qs if not q['quick'])
            self.assertEqual(set(pool), goals)
            # Enough per goal for two closing sets with no repeats.
            self.assertGreaterEqual(min(pool.values()), 6)
            self.assertIn('No subject expert', bank['review'])

    def test_in_lesson_questions_are_the_quick_ones(self):
        for bank in BANKS:
            text = (ROOT / f"src/lessons/{bank['lesson'].lower()}.mdx").read_text(encoding='utf-8')
            self.assertEqual(re.findall(r'<Ask id="([^"]+)" />', text), [q['id'] for q in bank['questions'] if q['quick']])

    def test_every_number_question_is_solved_again(self):
        numeric = {q['id']: q for q in QUESTIONS if q['type'] == 'number'}
        self.assertEqual(set(numeric), set(SOLUTIONS))
        for qid, q in numeric.items():
            for values in combinations(q):
                self.assertEqual(compute(q['answer'], values), SOLUTIONS[qid](**values), (qid, values))

    def test_wrong_choices_are_distinct_and_wrong(self):
        for q in QUESTIONS:
            if q['type'] == 'choice':
                texts = [o['text'] for o in q['options']]
                self.assertEqual(len(set(texts)), 4, q['id'])
                self.assertNotIn('why', q['options'][0], q['id'])
                continue
            for values in combinations(q):
                answer = compute(q['answer'], values)
                wrong = {compute(m['value'], values) for m in q['mistakes']} - {answer}
                self.assertGreaterEqual(len(wrong), 3, (q['id'], values))
                for x in wrong:
                    self.assertFalse(math.isclose(x, answer, rel_tol=.006), (q['id'], values, x))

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
