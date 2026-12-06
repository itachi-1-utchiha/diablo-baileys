// ═════════════════════════════════════════════════════════════
// ☬ DIABLO BAILEYS — HTML Primitives (مثل هيرو بوت)
// إرسال كود HTML/CSS/JS حقيقي داخل محادثة واتساب
// ═════════════════════════════════════════════════════════════

import type { WASocket, WAMessage } from '@whiskeysockets/baileys';
import type { HtmlPrimitiveOptions } from '../types/index.js';

/**
 * يرسل HTML مخصص داخل واتساب (مثل ألعاب هيرو)
 * ⚠️ يعمل فقط في نسخ واتساب الحديثة (2024+)
 */
export async function sendHtmlPrimitive(
  sock: WASocket,
  jid: string,
  options: HtmlPrimitiveOptions
): Promise<WAMessage | undefined> {
  const item = {
    __typename: "GenAIaeacdsnwHtmlPrimitive",
    payload: options.html,
    trusted_sources: options.trustedSources || ["diablo.bot"],
  };

  const msg = {
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          submessages: [],
          unifiedResponse: {
            data: Buffer.from(
              JSON.stringify({
                response_id: crypto.randomUUID(),
                sections: [
                  {
                    view_model: {
                      primitive: item,
                      __typename: `GenAI${options.layout || 'Single'}LayoutViewModel`,
                    },
                  },
                ],
              })
            ).toString('base64'),
          },
          contextInfo: {
            isForwarded: true,
            forwardingScore: 1,
            forwardOrigin: 4,
            forwardedAiBotMessageInfo: {
              botJid: '0@bot',
            },
          },
        },
      },
    },
  };

  return sock.relayMessage(jid, msg, {
    messageId: sock.generateMessageTag(),
  });
}

/**
 * قالب HTML أساسي للألعاب (مثل Dino, Snake, XO)
 */
export function createGameTemplate(options: {
  title: string;
  subtitle?: string;
  canvasWidth?: number;
  canvasHeight?: number;
  gameCode: string;
  controls?: string;
}): string {
  return `<!DOCTYPE html>
<html dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { 
    background: #0a0a0a; 
    color: #fff; 
    font-family: system-ui;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
  }
  .game-card {
    width: 100%;
    max-width: 620px;
    background: rgba(255,255,255,0.06);
    backdrop-filter: blur(14px);
    border: 1px solid rgba(255,255,255,0.15);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(0,0,0,0.35);
  }
  .header {
    padding: 18px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.12);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .title { font-size: 21px; font-weight: bold; }
  .subtitle { font-size: 11px; color: rgba(255,255,255,0.45); letter-spacing: 1.5px; }
  .canvas-wrap {
    padding: 18px;
    position: relative;
  }
  canvas {
    width: 100%;
    height: auto;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 12px;
    display: block;
  }
  .controls {
    padding: 0 18px 18px;
    display: flex;
    justify-content: center;
    gap: 12px;
  }
  .btn {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 40px;
    padding: 8px 22px;
    font-size: 14px;
    font-weight: 600;
    color: #eee;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn:active { transform: scale(0.95); }
  .footer {
    text-align: center;
    padding: 14px;
    font-size: 11px;
    letter-spacing: 2px;
    color: rgba(255,255,255,0.25);
    border-top: 1px solid rgba(255,255,255,0.06);
  }
</style>
</head>
<body>
  <div class="game-card">
    <div class="header">
      <div>
        <div class="subtitle">☬ DIABLO ARCADE</div>
        <div class="title">${options.title}</div>
      </div>
      ${options.subtitle ? `<div style="font-size:13px;color:rgba(255,255,255,0.4)">${options.subtitle}</div>` : ''}
    </div>
    <div class="canvas-wrap">
      <canvas id="game" width="${options.canvasWidth || 480}" height="${options.canvasHeight || 270}"></canvas>
    </div>
    ${options.controls ? `<div class="controls">${options.controls}</div>` : ''}
    <div class="footer">☬ DIABLO BOT • HTML PRIMITIVE</div>
  </div>
  <script>
    ${options.gameCode}
  </script>
</body>
</html>`;
}

/**
 * لعبة XO (Tic Tac Toe) ضد البوت
 */
export function getXOGame(): string {
  return createGameTemplate({
    title: 'XO Game',
    subtitle: 'vs AI',
    canvasWidth: 480,
    canvasHeight: 480,
    gameCode: `
      const canvas = document.getElementById('game');
      const ctx = canvas.getContext('2d');
      const size = 480;
      const cell = size / 3;
      let board = Array(9).fill(null);
      let currentPlayer = 'X';
      let gameOver = false;

      function draw() {
        ctx.clearRect(0, 0, size, size);
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 4;
        for (let i = 1; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * cell, 0);
          ctx.lineTo(i * cell, size);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i * cell);
          ctx.lineTo(size, i * cell);
          ctx.stroke();
        }
        for (let i = 0; i < 9; i++) {
          if (board[i]) {
            const x = (i % 3) * cell + cell / 2;
            const y = Math.floor(i / 3) * cell + cell / 2;
            ctx.fillStyle = board[i] === 'X' ? '#00f2fe' : '#ff007f';
            ctx.font = 'bold 80px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(board[i], x, y);
          }
        }
      }

      function checkWin() {
        const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (const [a,b,c] of wins) {
          if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
        }
        return board.every(c => c) ? 'DRAW' : null;
      }

      function botMove() {
        if (gameOver) return;
        const available = board.map((v, i) => v === null ? i : null).filter(v => v !== null);
        if (available.length === 0) return;
        const move = available[Math.floor(Math.random() * available.length)];
        board[move] = 'O';
        const winner = checkWin();
        if (winner) {
          gameOver = true;
          setTimeout(() => alert(winner === 'DRAW' ? 'تعادل!' : winner === 'X' ? 'فزت!' : 'البوت فاز!'), 100);
        } else {
          currentPlayer = 'X';
        }
        draw();
      }

      canvas.addEventListener('click', (e) => {
        if (gameOver || currentPlayer !== 'X') return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const col = Math.floor(x / cell);
        const row = Math.floor(y / cell);
        const idx = row * 3 + col;
        if (board[idx] === null) {
          board[idx] = 'X';
          const winner = checkWin();
          if (winner) {
            gameOver = true;
            setTimeout(() => alert(winner === 'DRAW' ? 'تعادل!' : 'فزت!'), 100);
          } else {
            currentPlayer = 'O';
            setTimeout(botMove, 500);
          }
          draw();
        }
      });

      draw();
    `,
  });
}

/**
 * لعبة Snake بسيطة
 */
export function getSnakeGame(): string {
  return createGameTemplate({
    title: 'Snake',
    subtitle: 'Classic',
    canvasWidth: 480,
    canvasHeight: 480,
    gameCode: `
      const canvas = document.getElementById('game');
      const ctx = canvas.getContext('2d');
      const gridSize = 20;
      const tileCount = canvas.width / gridSize;
      let snake = [{x: 10, y: 10}];
      let food = {x: 15, y: 15};
      let dx = 0, dy = 0;
      let score = 0;

      function draw() {
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00ff00';
        snake.forEach((segment, i) => {
          ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        });
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
        ctx.fillStyle = '#fff';
        ctx.font = '20px Arial';
        ctx.fillText('Score: ' + score, 10, 30);
      }

      function update() {
        const head = {x: snake[0].x + dx, y: snake[0].y + dy};
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
          alert('Game Over! Score: ' + score);
          snake = [{x: 10, y: 10}];
          dx = 0; dy = 0;
          score = 0;
          return;
        }
        if (snake.some(s => s.x === head.x && s.y === head.y)) {
          alert('Game Over! Score: ' + score);
          snake = [{x: 10, y: 10}];
          dx = 0; dy = 0;
          score = 0;
          return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score++;
          food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
          };
        } else {
          snake.pop();
        }
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && dy === 0) { dx = 0; dy = -1; }
        if (e.key === 'ArrowDown' && dy === 0) { dx = 0; dy = 1; }
        if (e.key === 'ArrowLeft' && dx === 0) { dx = -1; dy = 0; }
        if (e.key === 'ArrowRight' && dx === 0) { dx = 1; dy = 0; }
      });

      setInterval(() => {
        update();
        draw();
      }, 100);

      draw();
    `,
  });
  }
