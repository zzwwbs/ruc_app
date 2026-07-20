global.wx = {
  _store: {},
  getStorageSync: function (key) {
    return this._store[key] !== undefined ? this._store[key] : ''
  },
  setStorageSync: function (key, value) {
    this._store[key] = value
  },
  removeStorageSync: function (key) {
    delete this._store[key]
  },
  _reset: function () {
    this._store = {}
  }
}
