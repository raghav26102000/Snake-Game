import React from 'react'
import './SnakeGame.css'
import GameOver from './GameOver.jsx'

class SnakeGame extends React.Component {
  constructor(props) {
    super(props)

    this.handleKeyDown = this.handleKeyDown.bind(this)

    this.state = {
      width: 0,
      height: 0,
      blockWidth: 0,
      blockHeight: 0,
      gameLoopTimeout: 50,
      timeoutId: 0,
      startSnakeSize: 0,
      snake1: [],
      snake2: [],
      feed1: {},
      feed2: {},
      direction1: 'right',
      direction2: 'left',
      directionChanged1: false,
      directionChanged2: false,
      isGameOver: false,
      snake1Color: this.props.snakeColor || this.getRandomColor(),
      snake2Color: this.getRandomColor(),
      feed1Color: this.props.appleColor || this.getRandomColor(),
      feed2Color: this.getRandomColor(),
      score1: 0,
      score2: 0,
    }
  }

  componentDidMount() {
    this.initGame()
    window.addEventListener('keydown', this.handleKeyDown)
    setTimeout(() => this.gameLoop(), 50)
  }

  initGame() {
    let percentageWidth = this.props.percentageWidth || 40
    let width =
      document.getElementById('GameBoard').parentElement.offsetWidth *
      (percentageWidth / 100)
    width -= width % 30
    if (width < 30) width = 30
    let height = (width / 3) * 2
    let blockWidth = width / 30
    let blockHeight = height / 20

    let startSnakeSize = this.props.startSnakeSize || 6

    let snake1 = []
    let Xpos1 = width / 4
    let Ypos1 = height / 2
    let snakeHead1 = { Xpos: Xpos1, Ypos: Ypos1 }
    snake1.push(snakeHead1)
    for (let i = 1; i < startSnakeSize; i++) {
      Xpos1 -= blockWidth
      let snakePart = { Xpos: Xpos1, Ypos: Ypos1 }
      snake1.push(snakePart)
    }

    let snake2 = []
    let Xpos2 = (width / 4) * 3
    let Ypos2 = height / 2
    let snakeHead2 = { Xpos: Xpos2, Ypos: Ypos2 }
    snake2.push(snakeHead2)
    for (let i = 1; i < startSnakeSize; i++) {
      Xpos2 += blockWidth
      let snakePart = { Xpos: Xpos2, Ypos: Ypos2 }
      snake2.push(snakePart)
    }

    let feed1Xpos =
      Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
      blockWidth
    let feed1Ypos =
      Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
      blockHeight
    while (this.isFeedOnSnakes(feed1Xpos, feed1Ypos, snake1, snake2)) {
      feed1Xpos =
        Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
        blockWidth
      feed1Ypos =
        Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
        blockHeight
    }

    let feed2Xpos =
      Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
      blockWidth
    let feed2Ypos =
      Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
      blockHeight
    while (
      this.isFeedOnSnakes(feed2Xpos, feed2Ypos, snake1, snake2) ||
      (feed2Xpos === feed1Xpos && feed2Ypos === feed1Ypos)
    ) {
      feed2Xpos =
        Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
        blockWidth
      feed2Ypos =
        Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
        blockHeight
    }

    this.setState({
      width,
      height,
      blockWidth,
      blockHeight,
      startSnakeSize,
      snake1,
      snake2,
      feed1: { Xpos: feed1Xpos, Ypos: feed1Ypos },
      feed2: { Xpos: feed2Xpos, Ypos: feed2Ypos },
    })
  }

  gameLoop() {
    const tick = () => {
      if (!this.state.isGameOver) {
        let snake1 = this.moveSnake(1, this.state.snake1)
        let snake2 = this.moveSnake(2, this.state.snake2)

        console.log('TICK - HEADS:', { p1: snake1[0], p2: snake2[0] })
        console.log('TICK - FEEDS:', { feed1: this.state.feed1, feed2: this.state.feed2 })

        if (this.checkCollisions(snake1, snake2)) {
          this.setState({ isGameOver: true })
        } else {
          const eatResult = this.tryToEatFeed(snake1, snake2)

          if (eatResult.stateChanged) {
            this.setState({
              snake1: eatResult.snake1,
              snake2: eatResult.snake2,
              feed1: eatResult.feed1,
              feed2: eatResult.feed2,
              score1: eatResult.score1,
              score2: eatResult.score2,
              directionChanged1: false,
              directionChanged2: false,
            })
          } else {
            this.setState({
              snake1,
              snake2,
              directionChanged1: false,
              directionChanged2: false,
            })
          }
        }
      }

      const timeoutId = setTimeout(tick, this.state.gameLoopTimeout)
      this.setState({ timeoutId })
    }

    const timeoutId = setTimeout(tick, this.state.gameLoopTimeout)
    this.setState({ timeoutId })
  }

  componentWillUnmount() {
    clearTimeout(this.state.timeoutId)
    window.removeEventListener('keydown', this.handleKeyDown)
  }

  resetGame() {
    let width = this.state.width
    let height = this.state.height
    let blockWidth = this.state.blockWidth
    let blockHeight = this.state.blockHeight

    let snake1 = []
    let Xpos1 = width / 4
    let Ypos1 = height / 2
    let snakeHead1 = { Xpos: Xpos1, Ypos: Ypos1 }
    snake1.push(snakeHead1)
    for (let i = 1; i < this.state.startSnakeSize; i++) {
      Xpos1 -= blockWidth
      let snakePart = { Xpos: Xpos1, Ypos: Ypos1 }
      snake1.push(snakePart)
    }

    let snake2 = []
    let Xpos2 = (width / 4) * 3
    let Ypos2 = height / 2
    let snakeHead2 = { Xpos: Xpos2, Ypos: Ypos2 }
    snake2.push(snakeHead2)
    for (let i = 1; i < this.state.startSnakeSize; i++) {
      Xpos2 += blockWidth
      let snakePart = { Xpos: Xpos2, Ypos: Ypos2 }
      snake2.push(snakePart)
    }

    let feed1 = {}
    feed1.Xpos =
      Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
      blockWidth
    feed1.Ypos =
      Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
      blockHeight
    while (this.isFeedOnSnakes(feed1.Xpos, feed1.Ypos, snake1, snake2)) {
      feed1.Xpos =
        Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
        blockWidth
      feed1.Ypos =
        Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
        blockHeight
    }

    let feed2 = {}
    feed2.Xpos =
      Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
      blockWidth
    feed2.Ypos =
      Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
      blockHeight
    while (
      this.isFeedOnSnakes(feed2.Xpos, feed2.Ypos, snake1, snake2) ||
      (feed2.Xpos === feed1.Xpos && feed2.Ypos === feed1.Ypos)
    ) {
      feed2.Xpos =
        Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) *
        blockWidth
      feed2.Ypos =
        Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) *
        blockHeight
    }

    this.setState({
      snake1,
      snake2,
      feed1,
      feed2,
      direction1: 'right',
      direction2: 'left',
      directionChanged1: false,
      directionChanged2: false,
      isGameOver: false,
      gameLoopTimeout: 50,
      snake1Color: this.getRandomColor(),
      snake2Color: this.getRandomColor(),
      feed1Color: this.getRandomColor(),
      feed2Color: this.getRandomColor(),
      score1: 0,
      score2: 0,
    })
  }

  getRandomColor() {
    let hexa = '0123456789ABCDEF'
    let color = '#'
    for (let i = 0; i < 6; i++) color += hexa[Math.floor(Math.random() * 16)]
    return color
  }

  moveSnake(playerNum, snakeIn = null) {
    let snake
    if (snakeIn) {
      snake = snakeIn.map(part => ({ ...part }))
    } else {
      snake = (playerNum === 1 ? this.state.snake1 : this.state.snake2).map(part => ({ ...part }))
    }

    let previousPartX = snake[0].Xpos
    let previousPartY = snake[0].Ypos
    let tmpPartX = previousPartX
    let tmpPartY = previousPartY

    snake = this.moveHead(playerNum, snake)

    for (let i = 1; i < snake.length; i++) {
      tmpPartX = snake[i].Xpos
      tmpPartY = snake[i].Ypos
      snake[i].Xpos = previousPartX
      snake[i].Ypos = previousPartY
      previousPartX = tmpPartX
      previousPartY = tmpPartY
    }

    return snake
  }

  moveHead(playerNum, snake) {
    let direction = playerNum === 1 ? this.state.direction1 : this.state.direction2

    switch (direction) {
      case 'left':
        return this.moveHeadLeft(snake)
      case 'up':
        return this.moveHeadUp(snake)
      case 'right':
        return this.moveHeadRight(snake)
      default:
        return this.moveHeadDown(snake)
    }
  }

  moveHeadLeft(snake) {
    let blockWidth = this.state.blockWidth
    snake[0] = { ...snake[0], Xpos: snake[0].Xpos - blockWidth }
    return snake
  }

  moveHeadUp(snake) {
    let blockHeight = this.state.blockHeight
    snake[0] = { ...snake[0], Ypos: snake[0].Ypos - blockHeight }
    return snake
  }

  moveHeadRight(snake) {
    let blockWidth = this.state.blockWidth
    snake[0] = { ...snake[0], Xpos: snake[0].Xpos + blockWidth }
    return snake
  }

  moveHeadDown(snake) {
    let blockHeight = this.state.blockHeight
    snake[0] = { ...snake[0], Ypos: snake[0].Ypos + blockHeight }
    return snake
  }

  checkCollisions(snake1 = this.state.snake1, snake2 = this.state.snake2) {
    let width = this.state.width
    let height = this.state.height

    if (
      snake1[0].Xpos < 0 ||
      snake1[0].Xpos >= width ||
      snake1[0].Ypos < 0 ||
      snake1[0].Ypos >= height
    ) {
      return true
    }

    if (
      snake2[0].Xpos < 0 ||
      snake2[0].Xpos >= width ||
      snake2[0].Ypos < 0 ||
      snake2[0].Ypos >= height
    ) {
      return true
    }

    for (let i = 0; i < snake2.length; i++) {
      if (snake1[0].Xpos === snake2[i].Xpos && snake1[0].Ypos === snake2[i].Ypos) {
        return true
      }
    }

    for (let i = 0; i < snake1.length; i++) {
      if (snake2[0].Xpos === snake1[i].Xpos && snake2[0].Ypos === snake1[i].Ypos) {
        return true
      }
    }

    return false
  }

  tryToEatFeed(snake1, snake2) {
    let feed1 = { ...this.state.feed1 }
    let feed2 = { ...this.state.feed2 }
    let score1 = this.state.score1
    let score2 = this.state.score2
    let width = this.state.width
    let height = this.state.height
    let blockWidth = this.state.blockWidth
    let blockHeight = this.state.blockHeight
    let stateChanged = false

    const respawnFeed = (otherFeed) => {
      let nx = Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) * blockWidth
      let ny = Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) * blockHeight
      while (this.isFeedOnSnakes(nx, ny, snake1, snake2) || (otherFeed && nx === otherFeed.Xpos && ny === otherFeed.Ypos)) {
        nx = Math.floor(Math.random() * ((width - blockWidth) / blockWidth + 1)) * blockWidth
        ny = Math.floor(Math.random() * ((height - blockHeight) / blockHeight + 1)) * blockHeight
      }
      return { Xpos: nx, Ypos: ny }
    }

    if (snake1[0].Xpos === feed1.Xpos && snake1[0].Ypos === feed1.Ypos) {
      console.log('EVENT: P1 ate feed1', { head: snake1[0], feed: feed1 })
      snake1.push({ Xpos: snake1[snake1.length - 1].Xpos, Ypos: snake1[snake1.length - 1].Ypos })
      score1++
      feed1 = respawnFeed(feed2)
      stateChanged = true
    }

    if (snake1[0].Xpos === feed2.Xpos && snake1[0].Ypos === feed2.Ypos) {
      console.log('EVENT: P1 ate feed2', { head: snake1[0], feed: feed2 })
      snake1.push({ Xpos: snake1[snake1.length - 1].Xpos, Ypos: snake1[snake1.length - 1].Ypos })
      score1++
      feed2 = respawnFeed(feed1)
      stateChanged = true
    }

    if (snake2[0].Xpos === feed1.Xpos && snake2[0].Ypos === feed1.Ypos) {
      console.log('EVENT: P2 ate feed1', { head: snake2[0], feed: feed1 })
      snake2.push({ Xpos: snake2[snake2.length - 1].Xpos, Ypos: snake2[snake2.length - 1].Ypos })
      score2++
      feed1 = respawnFeed(feed2)
      stateChanged = true
    }

    if (snake2[0].Xpos === feed2.Xpos && snake2[0].Ypos === feed2.Ypos) {
      console.log('EVENT: P2 ate feed2', { head: snake2[0], feed: feed2 })
      snake2.push({ Xpos: snake2[snake2.length - 1].Xpos, Ypos: snake2[snake2.length - 1].Ypos })
      score2++
      feed2 = respawnFeed(feed1)
      stateChanged = true
    }

    return { snake1, snake2, feed1, feed2, score1, score2, stateChanged }
  }

  isFeedOnSnakes(feedXpos, feedYpos, snake1, snake2) {
    for (let i = 0; i < snake1.length; i++) {
      if (feedXpos === snake1[i].Xpos && feedYpos === snake1[i].Ypos) return true
    }
    for (let i = 0; i < snake2.length; i++) {
      if (feedXpos === snake2[i].Xpos && feedYpos === snake2[i].Ypos) return true
    }
    return false
  }

  handleKeyDown(event) {
    if (this.state.isGameOver && event.keyCode === 32) {
      this.resetGame()
      return
    }

    if (!this.state.directionChanged1) {
      switch (event.keyCode) {
        case 65:
          this.goLeft(1)
          this.setState({ directionChanged1: true })
          break
        case 87:
          this.goUp(1)
          this.setState({ directionChanged1: true })
          break
        case 68:
          this.goRight(1)
          this.setState({ directionChanged1: true })
          break
        case 83:
          this.goDown(1)
          this.setState({ directionChanged1: true })
          break
        default:
      }
    }

    if (!this.state.directionChanged2) {
      switch (event.keyCode) {
        case 37:
          this.goLeft(2)
          this.setState({ directionChanged2: true })
          break
        case 38:
          this.goUp(2)
          this.setState({ directionChanged2: true })
          break
        case 39:
          this.goRight(2)
          this.setState({ directionChanged2: true })
          break
        case 40:
          this.goDown(2)
          this.setState({ directionChanged2: true })
          break
        default:
      }
    }
  }

  goLeft(playerNum) {
    let currentDirection = playerNum === 1 ? this.state.direction1 : this.state.direction2
    let newDirection = currentDirection === 'right' ? 'right' : 'left'
    if (playerNum === 1) {
      this.setState({ direction1: newDirection })
    } else {
      this.setState({ direction2: newDirection })
    }
  }

  goUp(playerNum) {
    let currentDirection = playerNum === 1 ? this.state.direction1 : this.state.direction2
    let newDirection = currentDirection === 'down' ? 'down' : 'up'
    if (playerNum === 1) {
      this.setState({ direction1: newDirection })
    } else {
      this.setState({ direction2: newDirection })
    }
  }

  goRight(playerNum) {
    let currentDirection = playerNum === 1 ? this.state.direction1 : this.state.direction2
    let newDirection = currentDirection === 'left' ? 'left' : 'right'
    if (playerNum === 1) {
      this.setState({ direction1: newDirection })
    } else {
      this.setState({ direction2: newDirection })
    }
  }

  goDown(playerNum) {
    let currentDirection = playerNum === 1 ? this.state.direction1 : this.state.direction2
    let newDirection = currentDirection === 'up' ? 'up' : 'down'
    if (playerNum === 1) {
      this.setState({ direction1: newDirection })
    } else {
      this.setState({ direction2: newDirection })
    }
  }

  render() {
    if (this.state.isGameOver) {
      return (
        <GameOver
          width={this.state.width}
          height={this.state.height}
          score1={this.state.score1}
          score2={this.state.score2}
        />
      )
    }

    return (
      <div
        id="GameBoard"
        style={{
          width: this.state.width,
          height: this.state.height,
          borderWidth: this.state.width / 50,
        }}>
        {this.state.snake1.map((snakePart, index) => {
          return (
            <div
              key={`snake1-${index}`}
              className="Block"
              style={{
                width: this.state.blockWidth,
                height: this.state.blockHeight,
                left: snakePart.Xpos,
                top: snakePart.Ypos,
                background: this.state.snake1Color,
              }}
            />
          )
        })}
        {this.state.snake2.map((snakePart, index) => {
          return (
            <div
              key={`snake2-${index}`}
              className="Block"
              style={{
                width: this.state.blockWidth,
                height: this.state.blockHeight,
                left: snakePart.Xpos,
                top: snakePart.Ypos,
                background: this.state.snake2Color,
              }}
            />
          )
        })}
        <div
          className="Block"
          style={{
            width: this.state.blockWidth,
            height: this.state.blockHeight,
            left: this.state.feed1.Xpos,
            top: this.state.feed1.Ypos,
            background: this.state.feed1Color,
          }}
        />
        <div
          className="Block"
          style={{
            width: this.state.blockWidth,
            height: this.state.blockHeight,
            left: this.state.feed2.Xpos,
            top: this.state.feed2.Ypos,
            background: this.state.feed2Color,
          }}
        />
        <div id="Score" style={{ fontSize: this.state.width / 20 }}>
          P1: {this.state.score1}&ensp;&ensp;&ensp;&ensp;P2: {this.state.score2}
        </div>
      </div>
    )
  }
}

export default SnakeGame