const BOARD_SIZE = 10;

function Ship(length) {
  let hit = 0;
  let positions = []; // Store ship coordinates
  let isSunk = false;

  const getHit = () => {
    hit++;
    if (hit >= length) {
      isSunk = true;
    }
  };

  const checkSunk = () => {
    return isSunk || hit >= length;
  };

  const getPositions = () => {
    return positions;
  };

  // Validate if a ship can be placed at given position
  const canPlace = (startX, startY, isVertical, board) => {
    const endX = isVertical ? startX : startX + length - 1;
    const endY = isVertical ? startY + length - 1 : startY;

    // Check if the ship fits within the board
    if (endX >= BOARD_SIZE || endY >= BOARD_SIZE) {
      return false;
    }

    // Check for collision with other ships (including all adjacent cells)
    for (let i = 0; i < length; i++) {
      const x = isVertical ? startX : startX + i;
      const y = isVertical ? startY + i : startY;

      // Check the ship cell itself
      if (board[x][y].hasShip) {
        return false;
      }

      // Check all 8 adjacent cells
      const adjacentOffsets = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],          [0, 1],
        [1, -1],  [1, 0],  [1, 1],
      ];

      for (const [dx, dy] of adjacentOffsets) {
        const ax = x + dx;
        const ay = y + dy;

        if (ax >= 0 && ax < BOARD_SIZE && ay >= 0 && ay < BOARD_SIZE) {
          if (board[ax][ay].hasShip) {
            return false;
          }
        }
      }
    }

    return true;
  };

  // Define the public interface object
  let publicInterface = {
    get length() {
      return length;
    },
    get hit() {
      return hit;
    },
    get isSunk() {
      return isSunk;
    },
    getHit,
    checkSunk,
    getPositions,
  };

  // Randomly place the ship on the board
  const randomPlace = (board) => {
    let placed = false;
    let attempts = 0;
    const maxAttempts = 1000; // Prevent infinite loops

    while (!placed && attempts < maxAttempts) {
      attempts++;

      // Randomly choose orientation
      const isVertical = Math.random() > 0.5;

      // Random starting position
      const startX = Math.floor(Math.random() * BOARD_SIZE);
      const startY = Math.floor(Math.random() * BOARD_SIZE);

      // Check if placement is valid
      if (canPlace(startX, startY, isVertical, board)) {
        positions = [];

        // Place the ship
        for (let i = 0; i < length; i++) {
          const x = isVertical ? startX : startX + i;
          const y = isVertical ? startY + i : startY;

          board[x][y].placeShip(publicInterface);
          positions.push({ x, y });
        }

        placed = true;
      }
    }

    if (!placed) {
      console.error(`Failed to place ship of length ${length} after ${maxAttempts} attempts`);
    }

    return placed;
  };

  // Add randomPlace to publicInterface after it's defined
  publicInterface.randomPlace = randomPlace;

  return publicInterface;
}

function Node([x, y]) {
  let hasShip = null;
  let isHit = false;

  const placeShip = (ship) => {
    hasShip = ship;
  };

  const bomb = () => {
    if (!isHit) {
      isHit = true;
      if (hasShip) {
        hasShip.getHit();
        hasShip.checkSunk();
      }
    }
  };

  return {
    x,
    y,
    placeShip,
    get hasShip() {
      return hasShip;
    },
    set hasShip(value) {
      hasShip = value;
    },
    get isHit() {
      return isHit;
    },
    set isHit(value) {
      isHit = value;
    },
    bomb,
  };
}

function Gameboard() {
  // Initialize board array properly
  const board = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    board[i] = [];
    for (let j = 0; j < BOARD_SIZE; j++) {
      board[i][j] = Node([i, j]);
    }
  }

  const carrier = Ship(5);
  const battleship = Ship(4);
  const destroyer = Ship(3);
  const submarine = Ship(3);
  const patrolBoat = Ship(2);

  const ships = [carrier, battleship, destroyer, submarine, patrolBoat];

  // Randomly place all ships
  const placeShipsRandomly = () => {
    // Clear board
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        board[i][j].hasShip = null;
        board[i][j].isHit = false;
      }
    }

    // Place each ship
    ships.forEach((ship) => {
      ship.randomPlace(board);
    });

    console.log("All ships placed randomly!");
    return getShipPositions();
  };

  const getShipPositions = () => {
    const positions = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j].hasShip) {
          positions.push({ x: i, y: j, ship: board[i][j].hasShip });
        }
      }
    }
    return positions;
  };

  const receiveAttack = ([x, y]) => {
    if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
      board[x][y].bomb();
    }
  };

  const checkAllShipsSunk = () => {
    return ships.every((ship) => ship.checkSunk());
  };

  return {
    board,
    ships,
    placeShipsRandomly,
    getShipPositions,
    receiveAttack,
    checkAllShipsSunk,
  };
}

function distance([ax, ay], [bx, by]) {
  let dx = ax - bx;
  let dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function Player(name, type = "real") {
  const gameBoard = Gameboard();

  return {
    name,
    type,
    gameBoard,
  };
}

// Create players
const player = Player("player1");
const computer = Player("computer", "computer");

// Print board for debugging
const printBoard = (board, name) => {
  console.log(`\n=== ${name} ===`);
  console.log("  0 1 2 3 4 5 6 7 8 9");
  for (let i = 0; i < BOARD_SIZE; i++) {
    let row = `${i} `;
    for (let j = 0; j < BOARD_SIZE; j++) {
      const cell = board[i][j];
      if (cell.hasShip) {
        row += "■ ";
      } else {
        row += "□ ";
      }
    }
    console.log(row);
  }
  console.log(`Total ships placed: ${board.flatMap(row => row.filter(cell => cell.hasShip)).length} cells`);
};

// Generate and print both boards
player.gameBoard.placeShipsRandomly();
computer.gameBoard.placeShipsRandomly();

printBoard(player.gameBoard.board, "Player Board");
printBoard(computer.gameBoard.board, "Computer Board");

// Export for testing if needed
export { Ship, Node, Gameboard, Player, player, computer };
