var questions = require('../../utils/questions')
var storage = require('../../utils/storage')

Page({
  data: {
    currentIndex: 0,
    questions: [],
    answers: {},
    processing: false
  },

  onLoad() {
    const savedAnswers = storage.getAnswers()
    const answeredCount = Object.keys(savedAnswers).length

    this.setData({
      questions: questions.QUESTIONS,
      answers: savedAnswers,
      currentIndex: answeredCount
    })
  },

  handleTap(e) {
    if (this.data.processing) return

    this.setData({ processing: true })

    const value = e.currentTarget.dataset.value
    const questionId = 'q' + (this.data.currentIndex + 1)

    storage.saveAnswer(questionId, value)

    const newAnswers = Object.assign({}, this.data.answers)
    newAnswers[questionId] = value
    const nextIndex = this.data.currentIndex + 1

    this.setData({
      answers: newAnswers,
      currentIndex: nextIndex,
      processing: false
    })
  }
})
