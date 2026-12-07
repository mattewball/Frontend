import { describe, it, expect } from "vitest";
import { createInitialState, step, changeDirection } from "../GameEngine";

describe("GameEngine", () => {
  it("Правило 1: Инициализация змейки по центру", () => {
    const game = createInitialState(20, 10);
    expect(game.width).toBe(20);
    expect(game.height).toBe(10);
    expect(game.snake.length).toBe(3);
    expect(game.snake[0].x).toBe(10);
    expect(game.snake[0].y).toBe(5);
  });

  it("Правило 2: Изменение направления и корректный шаг логики", () => {
    let game = createInitialState(20, 10);
    game = changeDirection(game, "ArrowDown");
    game = step(game);
    expect(game.snake[0].x).toBe(10);
    expect(game.snake[0].y).toBe(6);
  });

  it("Правило 3: Сквозной телепорт через правую стену карты", () => {
    let game = createInitialState(10, 10);
    game = {
      ...game,
      snake: [
        { x: 9, y: 5 },
        { x: 8, y: 5 },
        { x: 7, y: 5 }
      ],
      direction: { x: 1, y: 0 },
      nextDirection: { x: 1, y: 0 },
      isStarted: true
    };
    game = step(game);
    expect(game.snake[0].x).toBe(0);
    expect(game.snake[0].y).toBe(5);
  });
});
