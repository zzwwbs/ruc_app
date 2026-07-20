require('./wx-mock')
var { test, assert, assertEqual, assertType, assertDeepEqual, run } = require('./runner')

function resetStorage() {
  global.wx._reset()
}

test('getAnswers returns empty object when no data stored', function () {
  resetStorage()
  var storage = require('../utils/storage')
  var answers = storage.getAnswers()
  assertType(answers, 'object')
  assertEqual(Object.keys(answers).length, 0, 'should be empty object')
})

test('getAnswers returns parsed answers from storage', function () {
  resetStorage()
  global.wx.setStorageSync('answers', JSON.stringify({ q1: true, q2: false }))
  var storage = require('../utils/storage')
  var answers = storage.getAnswers()
  assertEqual(answers.q1, true)
  assertEqual(answers.q2, false)
})

test('getAnswers returns empty object on corrupted JSON', function () {
  resetStorage()
  global.wx.setStorageSync('answers', '{invalid json{{{')
  var storage = require('../utils/storage')
  var answers = storage.getAnswers()
  assertEqual(Object.keys(answers).length, 0, 'should return {} for corrupted data')
})

test('getAnswers returns empty object on non-object storage value', function () {
  resetStorage()
  global.wx.setStorageSync('answers', 'null')
  var storage = require('../utils/storage')
  var answers = storage.getAnswers()
  assertEqual(Object.keys(answers).length, 0, 'should return {} for null value')
})

test('saveAnswer persists answer correctly', function () {
  resetStorage()
  var storage = require('../utils/storage')
  var result = storage.saveAnswer('q1', true)
  assertEqual(result.q1, true, 'result should contain saved answer')

  var raw = global.wx.getStorageSync('answers')
  var parsed = JSON.parse(raw)
  assertEqual(parsed.q1, true, 'storage should contain saved answer')
})

test('saveAnswer appends to existing answers', function () {
  resetStorage()
  var storage = require('../utils/storage')
  storage.saveAnswer('q1', true)
  storage.saveAnswer('q2', false)
  var answers = storage.getAnswers()
  assertEqual(answers.q1, true)
  assertEqual(answers.q2, false)
  assertEqual(Object.keys(answers).length, 2)
})

test('saveAnswer returns null on write failure', function () {
  resetStorage()
  var storage = require('../utils/storage')
  var originalSetStorageSync = global.wx.setStorageSync
  global.wx.setStorageSync = function () { throw new Error('storage full') }

  var result = storage.saveAnswer('q1', true)
  assertEqual(result, null, 'should return null on failure')

  global.wx.setStorageSync = originalSetStorageSync
})

test('clearAnswers removes storage key', function () {
  resetStorage()
  global.wx.setStorageSync('answers', JSON.stringify({ q1: true }))
  var storage = require('../utils/storage')
  storage.clearAnswers()
  var raw = global.wx.getStorageSync('answers')
  assertEqual(raw, '', 'storage should be empty after clear')
})

test('clearAnswers handles missing key gracefully', function () {
  resetStorage()
  var storage = require('../utils/storage')
  storage.clearAnswers()
  var raw = global.wx.getStorageSync('answers')
  assertEqual(raw, '', 'should not throw on missing key')
})

test('answers object uses flat key-boolean structure', function () {
  resetStorage()
  var storage = require('../utils/storage')
  storage.saveAnswer('q1', true)
  storage.saveAnswer('q2', false)
  storage.saveAnswer('q3', true)
  var answers = storage.getAnswers()
  assertEqual(typeof answers.q1, 'boolean')
  assertEqual(typeof answers.q2, 'boolean')
  assertEqual(typeof answers.q3, 'boolean')
  assertEqual(Object.keys(answers).length, 3)
})

test('saveAnswer overwrites existing answer for same question', function () {
  resetStorage()
  var storage = require('../utils/storage')
  storage.saveAnswer('q1', false)
  var result = storage.saveAnswer('q1', true)
  assertEqual(result.q1, true, 'should overwrite with new value')
})

test('storage schema matches contract — additional properties not present', function () {
  resetStorage()
  var storage = require('../utils/storage')
  storage.saveAnswer('q1', true)
  storage.saveAnswer('q2', false)
  storage.saveAnswer('q3', false)
  var answers = storage.getAnswers()
  var keys = Object.keys(answers)
  keys.forEach(function (k) {
    assert(['q1', 'q2', 'q3'].indexOf(k) !== -1, 'key ' + k + ' should be q1/q2/q3')
  })
  assert(keys.length <= 3, 'max 3 properties')
})

run()
