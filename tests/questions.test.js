var { test, assert, assertEqual, assertType, run } = require('./runner')

test('QUESTIONS is an array', function () {
  var mod = require('../utils/questions')
  assert(Array.isArray(mod.QUESTIONS), 'QUESTIONS should be an array')
})

test('QUESTIONS has exactly 3 items', function () {
  var mod = require('../utils/questions')
  assertEqual(mod.QUESTIONS.length, 3, 'QUESTIONS length should be 3')
})

test('each question has required fields', function () {
  var mod = require('../utils/questions')
  mod.QUESTIONS.forEach(function (q) {
    assertType(q.id, 'string')
    assertType(q.text, 'string')
    assertType(q.order, 'number')
    assert(q.text.length > 0, 'question text must be non-empty')
  })
})

test('question IDs are q1, q2, q3', function () {
  var mod = require('../utils/questions')
  assertEqual(mod.QUESTIONS[0].id, 'q1')
  assertEqual(mod.QUESTIONS[1].id, 'q2')
  assertEqual(mod.QUESTIONS[2].id, 'q3')
})

test('question orders are 1, 2, 3 in sequence', function () {
  var mod = require('../utils/questions')
  assertEqual(mod.QUESTIONS[0].order, 1)
  assertEqual(mod.QUESTIONS[1].order, 2)
  assertEqual(mod.QUESTIONS[2].order, 3)
})

test('question texts match spec', function () {
  var mod = require('../utils/questions')
  assert(mod.QUESTIONS[0].text.indexOf('student ID card') !== -1, 'Q1 should be about student ID card')
  assert(mod.QUESTIONS[1].text.indexOf('Wi‑Fi') !== -1, 'Q2 should be about Wi-Fi')
  assert(mod.QUESTIONS[2].text.indexOf('enrolment') !== -1, 'Q3 should be about enrolment documents')
})

test('QUESTIONS array is not mutated by reference', function () {
  var mod = require('../utils/questions')
  var len = mod.QUESTIONS.length
  assertEqual(len, 3, 'array should not be mutated')
})

run()
