function getAnswers() {
  try {
    const raw = wx.getStorageSync('answers')
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      try { wx.setStorageSync('answers', '{}') } catch (e) { /* repair write failed, ignore */ }
      return {}
    }
    return parsed
  } catch (e) {
    try { wx.setStorageSync('answers', '{}') } catch (e) { /* repair write failed, ignore */ }
    return {}
  }
}

function saveAnswer(id, value) {
  const answers = getAnswers()
  answers[id] = value
  try {
    wx.setStorageSync('answers', JSON.stringify(answers))
    return answers
  } catch (e) {
    return null
  }
}

function clearAnswers() {
  try {
    wx.removeStorageSync('answers')
  } catch (e) {
  }
}

module.exports = {
  getAnswers,
  saveAnswer,
  clearAnswers
}
