import React, { Component } from 'react';
import Resultat from '../commun/Resultat';
import CompteRebours from '../commun/CompteRebours';
import { Helmet } from 'react-helmet';
import './tetris.css';
import { message } from 'antd';

const COLS = 4;
const SHOT_ANIMATION_TIME = 450;

export default class JeuTetris extends Component {
  constructor(props) {
    super(props);
    this.dataJeu = [
      [
        { img: 'image3.jpg', titre: 'Danseuse créole - Henri Matisse (extrait)' },
        { img: 'image31.jpg', titre: "Le Foyer de la danse à l'Opéra de la rue Le Peletier - Edgar Degas" },
        { img: 'image32.jpg', titre: "Souvenir d'Océanie - Henri Matisse (extrait)" }
      ],
      [
        { img: 'image4.jpg', titre: 'Jaune-rouge-bleu - Vassily Kandinsky (extrait)' },
        { img: 'image41.jpg', titre: 'Le Lavandou de Nicolas de Staël (extrait)' },
        { img: 'image42.jpg', titre: 'Grisande - Maurice Estève' }
      ],
      [
        { img: 'image5.jpg', titre: 'Les Régates - Raoul Dufy' },
        { img: 'image51.jpg', titre: 'Femmes et oiseau dans la nuit - Joan Miró' },
        { img: 'image52.jpg', titre: 'La Lecture - Pablo Picasso' }
      ]
    ];

    this.level = 0;
    this.rows = 2;
    this.cellSize = 80;
    this.image = new Image();
    this.canvasRef = React.createRef();
    this.previewRef = React.createRef();
    this.grid = [];
    this.targets = [];
    this.pieceIndex = 0;
    this.currentPiece = null;
    this.flight = null;
    this.animationId = null;
    this.countdownIntervalId = null;
    this.restartTimeoutId = null;
    this.nextLevelTimeout = null;
    this.placedInColumn = Array(COLS).fill(0);
    this.selectedColumn = 1;
    this.touchAim = { active: false, pointerId: null };
    this.gameEnded = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.loop = this.loop.bind(this);
    this.finTimer = this.finTimer.bind(this);

    this.state = {
      nomTableau: '',
      score: 0,
      afficheResultat: false,
      shotCountdown: null,
      shooting: false,
      selectedColumn: this.selectedColumn
    };
  }

  componentDidMount() {
    this.infoGame = this.dataJeu.map(
      (level) => level[Math.floor(Math.random() * level.length)]
    );
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.handleResize);
    this.loadLevelImage();
  }

  componentWillUnmount() {
    this.endGame();
  }

  endGame() {
    this.gameEnded = true;
    this.touchAim.active = false;
    this.touchAim.pointerId = null;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.handleResize);
    this.clearCountdown();
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.restartTimeoutId) {
      clearTimeout(this.restartTimeoutId);
      this.restartTimeoutId = null;
    }
    if (this.nextLevelTimeout) {
      clearTimeout(this.nextLevelTimeout);
      this.nextLevelTimeout = null;
    }
  }

  clearCountdown() {
    if (this.countdownIntervalId) {
      clearInterval(this.countdownIntervalId);
      this.countdownIntervalId = null;
    }
  }

  loadLevelImage() {
    const levelInfo = this.infoGame[this.level];
    this.image.onload = () => {
      if (this.gameEnded) return;
      this.initLevel();
      this.setState({ nomTableau: levelInfo.titre });
    };
    this.image.src = `/images/tetris/${levelInfo.img}`;
  }

  initLevel() {
    this.rows = this.level + 2;
    this.setCanvasSize();
    this.grid = Array.from({ length: this.rows }, () => Array(COLS).fill(null));
    this.placedInColumn = Array(COLS).fill(0);
    this.pieceIndex = 0;
    this.currentPiece = null;
    this.flight = null;
    this.selectedColumn = 1;
    this.targets = this.createPieceOrder();
    this.setState({
      selectedColumn: this.selectedColumn,
      shotCountdown: null,
      shooting: false
    });
    this.renderGame();
    this.showNextPiece();
  }

  setCanvasSize() {
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const maxWidth = Math.max(144, window.innerWidth - 56);
    const maxHeight = Math.max(
      120,
      window.innerHeight * (window.innerWidth < 740 ? 0.45 : 0.53)
    );
    this.cellSize = Math.max(
      36,
      Math.min(80, Math.floor(maxWidth / COLS), Math.floor(maxHeight / this.rows))
    );
    const ratio = window.devicePixelRatio || 1;
    this.dpr = ratio;
    canvas.width = COLS * this.cellSize * ratio;
    canvas.height = this.rows * this.cellSize * ratio;
    canvas.style.width = `${COLS * this.cellSize}px`;
    canvas.style.height = `${this.rows * this.cellSize}px`;
    const wrapper = canvas.parentElement;
    if (wrapper) {
      wrapper.style.width = `${COLS * this.cellSize}px`;
      wrapper.style.height = `${this.rows * this.cellSize}px`;
    }
    this.renderGame();
  }

  handleResize() {
    if (!this.gameEnded && this.image.complete && this.image.naturalWidth) {
      this.setCanvasSize();
      this.renderGame();
    }
  }

  createPieceOrder() {
    const placed = Array(COLS).fill(0);
    const pieces = [];
    while (pieces.length < this.rows * COLS) {
      const availableColumns = placed
        .map((count, column) => (count < this.rows ? column : -1))
        .filter((column) => column >= 0);
      const targetCol = availableColumns[Math.floor(Math.random() * availableColumns.length)];
      const targetRow = placed[targetCol];
      pieces.push({ srcRow: targetRow, srcCol: targetCol, targetRow, targetCol });
      placed[targetCol] += 1;
    }
    return pieces;
  }

  getShotCountdown() {
    return Math.max(1, 8 - this.level);
  }

  startCountdown() {
    this.clearCountdown();
    if (this.gameEnded || !this.currentPiece) return;
    this.setState({ shotCountdown: this.getShotCountdown() });
    this.countdownIntervalId = setInterval(() => {
      if (this.gameEnded || this.state.shooting) {
        this.clearCountdown();
        return;
      }
      if (this.state.shotCountdown <= 1) {
        this.clearCountdown();
        this.setState({ shotCountdown: null }, () => this.shootPiece());
      } else {
        this.setState((state) => ({ shotCountdown: state.shotCountdown - 1 }));
      }
    }, 1000);
  }

  showNextPiece() {
    if (this.gameEnded || this.pieceIndex >= this.targets.length) return;
    this.currentPiece = this.targets[this.pieceIndex];
    this.setState({ shooting: false, shotCountdown: this.getShotCountdown() }, () => {
      this.renderPreview();
      this.renderGame();
      this.startCountdown();
    });
  }

  renderPreview() {
    const canvas = this.previewRef.current;
    if (!canvas || !this.currentPiece || !this.image.complete) return;
    const size = this.cellSize;
    const ratio = this.dpr || 1;
    canvas.width = size * ratio;
    canvas.height = size * ratio;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(
      this.image,
      this.currentPiece.srcCol * (this.image.width / COLS),
      this.currentPiece.srcRow * (this.image.height / this.rows),
      this.image.width / COLS,
      this.image.height / this.rows,
      0,
      0,
      size,
      size
    );
  }

  moveAim(direction) {
    if (this.state.shooting || this.gameEnded) return;
    this.selectedColumn = (this.selectedColumn + direction + COLS) % COLS;
    this.setState({ selectedColumn: this.selectedColumn });
    this.renderGame();
  }

  updateAimFromPointer(clientX) {
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    const position = Math.max(0, Math.min(0.999999, (clientX - bounds.left) / bounds.width));
    const column = Math.floor(position * COLS);
    if (column === this.selectedColumn) return;
    this.selectedColumn = column;
    this.setState({ selectedColumn: column });
    this.renderGame();
  }

  handlePointerDown(event) {
    if (
      event.pointerType !== 'touch' ||
      !this.currentPiece ||
      this.state.shooting ||
      this.gameEnded
    ) return;
    event.preventDefault();
    this.touchAim.active = true;
    this.touchAim.pointerId = event.pointerId;
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    this.updateAimFromPointer(event.clientX);
  }

  handlePointerMove(event) {
    if (!this.touchAim.active || event.pointerId !== this.touchAim.pointerId) return;
    event.preventDefault();
    this.updateAimFromPointer(event.clientX);
  }

  handlePointerUp(event) {
    if (!this.touchAim.active || event.pointerId !== this.touchAim.pointerId) return;
    event.preventDefault();
    this.updateAimFromPointer(event.clientX);
    this.touchAim.active = false;
    this.touchAim.pointerId = null;
    this.shootPiece();
  }

  handlePointerCancel(event) {
    if (!this.touchAim.active || event.pointerId !== this.touchAim.pointerId) return;
    this.touchAim.active = false;
    this.touchAim.pointerId = null;
  }

  shootPiece() {
    if (!this.currentPiece || this.flight || this.state.shooting || this.gameEnded) return;
    this.clearCountdown();
    this.touchAim.active = false;
    this.touchAim.pointerId = null;
    const preview = this.previewRef.current;
    if (preview) {
      preview.getContext('2d').clearRect(0, 0, preview.width, preview.height);
    }
    this.flight = {
      piece: this.currentPiece,
      column: this.selectedColumn,
      startedAt: performance.now()
    };
    this.setState({ shooting: true, shotCountdown: null });
    this.animationId = requestAnimationFrame(this.loop);
  }

  loop(now) {
    if (!this.flight || this.gameEnded) {
      this.animationId = null;
      return;
    }
    this.renderGame(now);
    if (now - this.flight.startedAt >= SHOT_ANIMATION_TIME) {
      const { piece, column } = this.flight;
      this.flight = null;
      this.animationId = null;
      this.placePiece(piece, column);
      return;
    }
    this.animationId = requestAnimationFrame(this.loop);
  }

  placePiece(piece, column) {
    const row = this.placedInColumn[column];
    if (row < 0 || row >= this.rows) {
      this.handleWrongPlacement();
      return;
    }
    const correct = piece.targetCol === column && piece.targetRow === row;
    this.grid[row][column] = { srcRow: piece.srcRow, srcCol: piece.srcCol, correct };
    this.placedInColumn[column] += 1;
    this.currentPiece = null;
    this.renderGame();

    if (!correct) {
      this.handleWrongPlacement();
      return;
    }

    this.pieceIndex += 1;
    if (this.pieceIndex === this.targets.length) {
      this.finishLevel();
    } else {
      this.showNextPiece();
    }
  }

  handleWrongPlacement() {
    this.clearCountdown();
    this.currentPiece = null;
    this.renderGame();
    message.error('Mauvaise position — recommence ce tableau !', 1);
    this.setState({ shooting: false, shotCountdown: null });
    this.restartTimeoutId = setTimeout(() => {
      this.restartTimeoutId = null;
      if (this.gameEnded) return;
      this.grid = Array.from({ length: this.rows }, () => Array(COLS).fill(null));
      this.placedInColumn = Array(COLS).fill(0);
      this.pieceIndex = 0;
      this.currentPiece = null;
      this.targets = this.createPieceOrder();
      this.selectedColumn = 1;
      this.setState({ selectedColumn: this.selectedColumn });
      this.renderGame();
      this.showNextPiece();
    }, 1000);
  }

  finishLevel() {
    this.clearCountdown();
    this.currentPiece = null;
    message.success('Bravo — image reconstituée !');
    if (this.level === this.infoGame.length - 1) {
      this.setState((state) => ({
        afficheResultat: true,
        score: state.score + 50,
        shooting: false
      }));
      this.endGame();
      return;
    }
    this.setState((state) => ({ score: state.score + 25, shooting: false }));
    this.nextLevelTimeout = setTimeout(() => {
      this.nextLevelTimeout = null;
      if (this.gameEnded) return;
      this.level += 1;
      this.loadLevelImage();
    }, 1500);
  }

  handleKeyDown(event) {
    if (this.state.afficheResultat || this.state.shooting) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.moveAim(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.moveAim(1);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.shootPiece();
    }
  }

  renderGame(now) {
    const canvas = this.canvasRef.current;
    if (!canvas || !this.image.complete || !this.image.naturalWidth) return;
    const ctx = canvas.getContext('2d');
    const ratio = this.dpr || 1;
    const width = COLS * this.cellSize;
    const height = this.rows * this.cellSize;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#172536';
    ctx.fillRect(0, 0, width, height);

    for (let row = 0; row < this.rows; row++) {
      for (let column = 0; column < COLS; column++) {
        const cell = this.grid[row] && this.grid[row][column];
        const x = column * this.cellSize;
        const y = row * this.cellSize;
        if (cell) {
          ctx.drawImage(
            this.image,
            cell.srcCol * (this.image.width / COLS),
            cell.srcRow * (this.image.height / this.rows),
            this.image.width / COLS,
            this.image.height / this.rows,
            x,
            y,
            this.cellSize,
            this.cellSize
          );
          if (!cell.correct) {
            ctx.fillStyle = 'rgba(220, 35, 35, 0.42)';
            ctx.fillRect(x, y, this.cellSize, this.cellSize);
          }
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.64)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, this.cellSize - 1, this.cellSize - 1);
      }
    }

    const targetColumn = this.flight ? this.flight.column : this.selectedColumn;
    const targetRow = this.placedInColumn[targetColumn];
    if (this.currentPiece && targetRow < this.rows) {
      const x = targetColumn * this.cellSize;
      const y = targetRow * this.cellSize;
      ctx.fillStyle = 'rgba(255, 213, 79, 0.18)';
      ctx.fillRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
    }

    if (this.flight) {
      const progress = Math.min(1, (now - this.flight.startedAt) / SHOT_ANIMATION_TIME);
      const eased = 1 - (1 - progress) * (1 - progress);
      const row = this.placedInColumn[this.flight.column];
      const fromX = width / 2 - this.cellSize / 2;
      const fromY = height + this.cellSize * 0.65;
      const toX = this.flight.column * this.cellSize;
      const toY = Math.max(0, row) * this.cellSize;
      const x = fromX + (toX - fromX) * eased;
      const y = fromY + (toY - fromY) * eased;
      const piece = this.flight.piece;
      ctx.drawImage(
        this.image,
        piece.srcCol * (this.image.width / COLS),
        piece.srcRow * (this.image.height / this.rows),
        this.image.width / COLS,
        this.image.height / this.rows,
        x,
        y,
        this.cellSize,
        this.cellSize
      );
    }
  }

  finTimer() {
    this.endGame();
    this.setState({ afficheResultat: true });
  }

  render() {
    const arrowAngles = [-35, -12, 12, 35];
    return (
      <React.Fragment>
        <Helmet>
          <title>Puzzle Bubble Musée</title>
          <meta name="description" content="Reconstituez des tableaux célèbres en visant et en envoyant leurs fragments." />
        </Helmet>
        {this.state.afficheResultat ? (
          <Resultat score={this.state.score} typeExo="vitessetetris" />
        ) : (
          <div className="puzzle-bubble">
            <div className="puzzle-bubble-frame">
              <div
                className="puzzle-content"
                style={{
                  '--board-width': `${COLS * this.cellSize}px`,
                  '--board-height': `${this.rows * this.cellSize}px`
                }}
              >
                <div
                  className="game-wrapper"
                  onPointerDown={this.handlePointerDown}
                  onPointerMove={this.handlePointerMove}
                  onPointerUp={this.handlePointerUp}
                  onPointerCancel={this.handlePointerCancel}
                >
                  <canvas ref={this.canvasRef} className="canvas" aria-label="Plateau de jeu" />
                </div>
                <div className="puzzle-controls">
                  <canvas
                    ref={this.previewRef}
                    className="puzzle-piece-preview"
                    aria-label="Fragment à placer"
                  />
                  <div
                    className="puzzle-aim"
                    style={{ transform: `rotate(${arrowAngles[this.state.selectedColumn]}deg)` }}
                    aria-label={`Visée vers la colonne ${this.state.selectedColumn + 1}`}
                  >
                    ↑
                  </div>
                  <div className="puzzle-buttons">
                    <button
                      type="button"
                      onClick={() => this.moveAim(-1)}
                      disabled={this.state.shooting}
                      aria-label="Viser la colonne précédente"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="puzzle-send"
                      onClick={() => this.shootPiece()}
                      disabled={this.state.shooting || !this.currentPiece}
                    >
                      Envoi
                    </button>
                    <button
                      type="button"
                      onClick={() => this.moveAim(1)}
                      disabled={this.state.shooting}
                      aria-label="Viser la colonne suivante"
                    >
                      →
                    </button>
                  </div>
                  <div className="puzzle-countdown" aria-live="polite">
                    {this.state.shotCountdown !== null
                      ? `Tir automatique dans ${this.state.shotCountdown}…`
                      : 'Choisis une colonne'}
                  </div>
                  <div className="puzzle-touch-hint">
                    Sur le plateau, glisse à gauche ou à droite et relâche pour tirer.
                  </div>
                </div>
                {this.state.nomTableau && (
                  <img
                    className="puzzle-reference-image"
                    src={this.image.src}
                    alt={`Aperçu du tableau : ${this.state.nomTableau}`}
                  />
                )}
              </div>
              <div className="texteTitre">{this.state.nomTableau}</div>
              <div className="marge20 centre">
                <CompteRebours temps={120} finTimer={this.finTimer} />
              </div>
            </div>
          </div>
        )}
      </React.Fragment>
    );
  }
}
