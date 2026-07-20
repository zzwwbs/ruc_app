var tests = []
var passed = 0
var failed = 0

function test(name, fn) {
  tests.push({ name: name, fn: fn })
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'assertion failed')
}

function assertEqual(actual, expected, msg) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error((msg || 'equality failed') + ' - expected: ' + JSON.stringify(expected) + ', got: ' + JSON.stringify(actual))
  }
}

function assertType(value, type) {
  if (typeof value !== type) {
    throw new Error('expected ' + type + ', got ' + typeof value)
  }
}

function assertDeepEqual(actual, expected, msg) {
  assertEqual(JSON.parse(JSON.stringify(actual)), JSON.parse(JSON.stringify(expected)), msg)
}

function run() {
  tests.forEach(function (t) {
    try {
      t.fn()
      passed++
      console.log('  PASS: ' + t.name)
    } catch (e) {
      failed++
      console.log('  FAIL: ' + t.name + ' — ' + e.message)
    }
  })
  console.log('')
  console.log('Results: ' + passed + ' passed, ' + failed + ' failed, ' + tests.length + ' total')
  if (failed > 0) process.exit(1)
}

module.exports = { test: test, assert: assert, assertEqual: assertEqual, assertType: assertType, assertDeepEqual: assertDeepEqual, run: run }
