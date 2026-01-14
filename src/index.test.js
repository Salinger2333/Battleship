import { Ship, Node, Gameboard, Player } from './index.js';

describe('Ship', () => {
  test('should create a ship with correct length', () => {
    const ship = Ship(5);
    expect(ship.length).toBe(5);
  });

  test('should initialize with 0 hits', () => {
    const ship = Ship(5);
    expect(ship.hit).toBe(0);
  });

  test('should not be sunk initially', () => {
    const ship = Ship(5);
    expect(ship.checkSunk()).toBe(false);
  });

  test('should track hits correctly', () => {
    const ship = Ship(5);
    ship.getHit();
    expect(ship.hit).toBe(1);
    ship.getHit();
    expect(ship.hit).toBe(2);
  });

  test('should be sunk when hits equal length', () => {
    const ship = Ship(3);
    ship.getHit();
    expect(ship.checkSunk()).toBe(false);
    ship.getHit();
    expect(ship.checkSunk()).toBe(false);
    ship.getHit();
    expect(ship.checkSunk()).toBe(true);
  });

  test('should be sunk property set correctly', () => {
    const ship = Ship(2);
    ship.getHit();
    expect(ship.isSunk).toBe(false);
    ship.getHit();
    expect(ship.isSunk).toBe(true);
  });
});

describe('Node', () => {
  test('should create a node with correct coordinates', () => {
    const node = new Node([2, 3]);
    expect(node.x).toBe(2);
    expect(node.y).toBe(3);
  });

  test('should initialize with no ship and not hit', () => {
    const node = new Node([0, 0]);
    expect(node.hasShip).toBeNull();
    expect(node.isHit).toBe(false);
  });

  test('should allow placing a ship', () => {
    const node = new Node([0, 0]);
    const ship = Ship(3);
    node.placeShip(ship);
    expect(node.hasShip).toBe(ship);
  });

  test('should track hit status', () => {
    const node = new Node([0, 0]);
    const ship = Ship(3);
    node.placeShip(ship);
    expect(node.isHit).toBe(false);
    node.bomb();
    expect(node.isHit).toBe(true);
  });

  test('should register hit on ship when bombed', () => {
    const node = new Node([0, 0]);
    const ship = Ship(3);
    node.placeShip(ship);
    node.bomb();
    expect(ship.hit).toBe(1);
  });

  test('should not register duplicate hits', () => {
    const node = new Node([0, 0]);
    const ship = Ship(3);
    node.placeShip(ship);
    node.bomb();
    node.bomb();
    expect(ship.hit).toBe(1);
  });
});

describe('Gameboard', () => {
  let gameboard;

  beforeEach(() => {
    gameboard = Gameboard();
  });

  test('should create a 10x10 board', () => {
    expect(gameboard.board.length).toBe(10);
    expect(gameboard.board[0].length).toBe(10);
  });

  test('should create all required ships', () => {
    expect(gameboard.ships.length).toBe(5);
    expect(gameboard.ships[0].length).toBe(5); // carrier
    expect(gameboard.ships[1].length).toBe(4); // battleship
    expect(gameboard.ships[2].length).toBe(3); // destroyer
    expect(gameboard.ships[3].length).toBe(3); // submarine
    expect(gameboard.ships[4].length).toBe(2); // patrol boat
  });

  test('should have no ships placed initially', () => {
    const positions = gameboard.getShipPositions();
    expect(positions.length).toBe(0);
  });

  test('should place 17 cells of ships (5+4+3+3+2)', () => {
    gameboard.placeShipsRandomly();
    const positions = gameboard.getShipPositions();
    expect(positions.length).toBe(17);
  });

  test('should have no overlapping ships', () => {
    gameboard.placeShipsRandomly();
    const positions = gameboard.getShipPositions();

    // Check that each cell has only one ship
    const seenCells = new Set();
    positions.forEach((pos) => {
      const key = `${pos.x},${pos.y}`;
      expect(seenCells.has(key)).toBe(false);
      seenCells.add(key);
    });
  });

  test('should not allow ships to be adjacent', () => {
    gameboard.placeShipsRandomly();
    const board = gameboard.board;

    // Check that no two adjacent cells have ships from different ships
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        if (board[x][y].hasShip) {
          const currentShip = board[x][y].hasShip;

          // Check all adjacent cells
          const adjacent = [
            [x - 1, y],
            [x + 1, y],
            [x, y - 1],
            [x, y + 1],
          ];

          adjacent.forEach(([ax, ay]) => {
            if (ax >= 0 && ax < 10 && ay >= 0 && ay < 10) {
              if (board[ax][ay].hasShip) {
                expect(board[ax][ay].hasShip).toBe(currentShip);
              }
            }
          });
        }
      }
    }
  });

  test('should receive attacks correctly', () => {
    gameboard.placeShipsRandomly();
    const positions = gameboard.getShipPositions();

    if (positions.length > 0) {
      const firstShipPos = positions[0];
      gameboard.receiveAttack([firstShipPos.x, firstShipPos.y]);
      expect(gameboard.board[firstShipPos.x][firstShipPos.y].isHit).toBe(true);
    }
  });

  test('should check all ships sunk correctly', () => {
    gameboard.placeShipsRandomly();
    expect(gameboard.checkAllShipsSunk()).toBe(false);

    // Sink all ships
    gameboard.ships.forEach((ship) => {
      for (let i = 0; i < ship.length; i++) {
        ship.getHit();
      }
    });

    expect(gameboard.checkAllShipsSunk()).toBe(true);
  });
});

describe('Player', () => {
  test('should create a player with correct name', () => {
    const player = Player('John', 'real');
    expect(player.name).toBe('John');
  });

  test('should default type to real', () => {
    const player = Player('John');
    expect(player.type).toBe('real');
  });

  test('should have a gameboard', () => {
    const player = Player('John');
    expect(player.gameBoard).toBeDefined();
    expect(player.gameBoard.board).toBeDefined();
  });
});
