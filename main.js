// node_modules/tsshogi/dist/esm/helpers/time.mjs
function millisecondsToHHMMSS(ms) {
  return secondsToHHMMSS(Math.floor(ms / 1e3));
}
function millisecondsToMSS(ms) {
  return secondsToMSS(Math.floor(ms / 1e3));
}
function secondsToHHMMSS(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds - h * 3600) / 60);
  const s = seconds % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}
function secondsToMSS(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, " ") + ":" + String(s).padStart(2, "0");
}

// node_modules/tsshogi/dist/esm/errors.mjs
var InvalidMoveError = class extends Error {
  data;
  constructor(data) {
    super(`Invalid move: ${data}`);
    this.data = data;
    this.name = "InvalidMoveError";
  }
};
var InvalidUSIError = class extends Error {
  data;
  constructor(data) {
    super(`Invalid USI: ${data}`);
    this.data = data;
    this.name = "InvalidUSIError";
  }
};

// node_modules/tsshogi/dist/esm/color.mjs
var Color;
(function(Color2) {
  Color2["BLACK"] = "black";
  Color2["WHITE"] = "white";
})(Color || (Color = {}));
function reverseColor(color) {
  return color === Color.BLACK ? Color.WHITE : Color.BLACK;
}
function colorToSFEN(color) {
  return color === Color.BLACK ? "b" : "w";
}
function isValidSFENColor(sfen) {
  return sfen === "b" || sfen === "w";
}
function parseSFENColor(sfen) {
  return sfen === "b" ? Color.BLACK : Color.WHITE;
}

// node_modules/tsshogi/dist/esm/piece.mjs
var PieceType;
(function(PieceType2) {
  PieceType2["PAWN"] = "pawn";
  PieceType2["LANCE"] = "lance";
  PieceType2["KNIGHT"] = "knight";
  PieceType2["SILVER"] = "silver";
  PieceType2["GOLD"] = "gold";
  PieceType2["BISHOP"] = "bishop";
  PieceType2["ROOK"] = "rook";
  PieceType2["KING"] = "king";
  PieceType2["PROM_PAWN"] = "promPawn";
  PieceType2["PROM_LANCE"] = "promLance";
  PieceType2["PROM_KNIGHT"] = "promKnight";
  PieceType2["PROM_SILVER"] = "promSilver";
  PieceType2["HORSE"] = "horse";
  PieceType2["DRAGON"] = "dragon";
})(PieceType || (PieceType = {}));
var pieceTypes = [
  PieceType.PAWN,
  PieceType.LANCE,
  PieceType.KNIGHT,
  PieceType.SILVER,
  PieceType.GOLD,
  PieceType.BISHOP,
  PieceType.ROOK,
  PieceType.KING,
  PieceType.PROM_PAWN,
  PieceType.PROM_LANCE,
  PieceType.PROM_KNIGHT,
  PieceType.PROM_SILVER,
  PieceType.HORSE,
  PieceType.DRAGON
];
var handPieceTypes = [
  PieceType.PAWN,
  PieceType.LANCE,
  PieceType.KNIGHT,
  PieceType.SILVER,
  PieceType.GOLD,
  PieceType.BISHOP,
  PieceType.ROOK
];
var promotable = {
  pawn: true,
  lance: true,
  knight: true,
  silver: true,
  gold: false,
  bishop: true,
  rook: true,
  king: false,
  promPawn: false,
  promLance: false,
  promKnight: false,
  promSilver: false,
  horse: false,
  dragon: false
};
function isPromotable(pieceType) {
  return !!promotable[pieceType];
}
var promoteMap = {
  pawn: PieceType.PROM_PAWN,
  lance: PieceType.PROM_LANCE,
  knight: PieceType.PROM_KNIGHT,
  silver: PieceType.PROM_SILVER,
  bishop: PieceType.HORSE,
  rook: PieceType.DRAGON
};
var unpromoteMap = {
  promPawn: PieceType.PAWN,
  promLance: PieceType.LANCE,
  promKnight: PieceType.KNIGHT,
  promSilver: PieceType.SILVER,
  horse: PieceType.BISHOP,
  dragon: PieceType.ROOK
};
var toSFENCharBlack = {
  pawn: "P",
  lance: "L",
  knight: "N",
  silver: "S",
  gold: "G",
  bishop: "B",
  rook: "R",
  king: "K",
  promPawn: "+P",
  promLance: "+L",
  promKnight: "+N",
  promSilver: "+S",
  horse: "+B",
  dragon: "+R"
};
function pieceTypeToSFEN(type) {
  return toSFENCharBlack[type];
}
var toSFENCharWhite = {
  pawn: "p",
  lance: "l",
  knight: "n",
  silver: "s",
  gold: "g",
  bishop: "b",
  rook: "r",
  king: "k",
  promPawn: "+p",
  promLance: "+l",
  promKnight: "+n",
  promSilver: "+s",
  horse: "+b",
  dragon: "+r"
};
var sfenCharToTypeMap = {
  P: PieceType.PAWN,
  L: PieceType.LANCE,
  N: PieceType.KNIGHT,
  S: PieceType.SILVER,
  G: PieceType.GOLD,
  B: PieceType.BISHOP,
  R: PieceType.ROOK,
  K: PieceType.KING,
  "+P": PieceType.PROM_PAWN,
  "+L": PieceType.PROM_LANCE,
  "+N": PieceType.PROM_KNIGHT,
  "+S": PieceType.PROM_SILVER,
  "+B": PieceType.HORSE,
  "+R": PieceType.DRAGON,
  p: PieceType.PAWN,
  l: PieceType.LANCE,
  n: PieceType.KNIGHT,
  s: PieceType.SILVER,
  g: PieceType.GOLD,
  b: PieceType.BISHOP,
  r: PieceType.ROOK,
  k: PieceType.KING,
  "+p": PieceType.PROM_PAWN,
  "+l": PieceType.PROM_LANCE,
  "+n": PieceType.PROM_KNIGHT,
  "+s": PieceType.PROM_SILVER,
  "+b": PieceType.HORSE,
  "+r": PieceType.DRAGON
};
var sfenCharToColorMap = {
  P: Color.BLACK,
  L: Color.BLACK,
  N: Color.BLACK,
  S: Color.BLACK,
  G: Color.BLACK,
  B: Color.BLACK,
  R: Color.BLACK,
  K: Color.BLACK,
  "+P": Color.BLACK,
  "+L": Color.BLACK,
  "+N": Color.BLACK,
  "+S": Color.BLACK,
  "+B": Color.BLACK,
  "+R": Color.BLACK,
  p: Color.WHITE,
  l: Color.WHITE,
  n: Color.WHITE,
  s: Color.WHITE,
  g: Color.WHITE,
  b: Color.WHITE,
  r: Color.WHITE,
  k: Color.WHITE,
  "+p": Color.WHITE,
  "+l": Color.WHITE,
  "+n": Color.WHITE,
  "+s": Color.WHITE,
  "+b": Color.WHITE,
  "+r": Color.WHITE
};
var rotateMap = /* @__PURE__ */ new Map();
rotateMap.set(PieceType.PAWN, {
  type: PieceType.PROM_PAWN,
  reverseColor: false
});
rotateMap.set(PieceType.LANCE, {
  type: PieceType.PROM_LANCE,
  reverseColor: false
});
rotateMap.set(PieceType.KNIGHT, {
  type: PieceType.PROM_KNIGHT,
  reverseColor: false
});
rotateMap.set(PieceType.SILVER, {
  type: PieceType.PROM_SILVER,
  reverseColor: false
});
rotateMap.set(PieceType.GOLD, { type: PieceType.GOLD, reverseColor: true });
rotateMap.set(PieceType.BISHOP, { type: PieceType.HORSE, reverseColor: false });
rotateMap.set(PieceType.ROOK, { type: PieceType.DRAGON, reverseColor: false });
rotateMap.set(PieceType.KING, { type: PieceType.KING, reverseColor: true });
rotateMap.set(PieceType.PROM_PAWN, {
  type: PieceType.PAWN,
  reverseColor: true
});
rotateMap.set(PieceType.PROM_LANCE, {
  type: PieceType.LANCE,
  reverseColor: true
});
rotateMap.set(PieceType.PROM_KNIGHT, {
  type: PieceType.KNIGHT,
  reverseColor: true
});
rotateMap.set(PieceType.PROM_SILVER, {
  type: PieceType.SILVER,
  reverseColor: true
});
rotateMap.set(PieceType.HORSE, { type: PieceType.BISHOP, reverseColor: true });
rotateMap.set(PieceType.DRAGON, { type: PieceType.ROOK, reverseColor: true });
var Piece = class _Piece {
  color;
  type;
  constructor(color, type) {
    this.color = color;
    this.type = type;
  }
  /**
   * 先手番の駒に変換します。
   */
  black() {
    return this.withColor(Color.BLACK);
  }
  /**
   * 後手番の駒に変換します。
   */
  white() {
    return this.withColor(Color.WHITE);
  }
  /**
   * 手番を変更した駒を返します。
   */
  withColor(color) {
    return new _Piece(color, this.type);
  }
  /**
   * 等しい駒かどうかを判定します。
   */
  equals(piece) {
    return this.type === piece.type && this.color === piece.color;
  }
  /**
   * 成った駒を返します。
   */
  promoted() {
    const type = promoteMap[this.type];
    return new _Piece(this.color, type || this.type);
  }
  /**
   * 成る前の駒を返します。
   */
  unpromoted() {
    const type = unpromoteMap[this.type];
    return new _Piece(this.color, type || this.type);
  }
  /**
   * 成ることが可能な駒かどうかを返します。
   */
  isPromotable() {
    return isPromotable(this.type);
  }
  /**
   * 駒の向きと種類をローテートします。
   * ex) 先手・歩 -> 先手・と -> 後手・歩 -> 後手・と -> 先手・歩
   */
  rotate() {
    const r = rotateMap.get(this.type);
    const piece = new _Piece(this.color, r ? r.type : this.type);
    if (r && r.reverseColor) {
      piece.color = reverseColor(this.color);
    }
    return piece;
  }
  /**
   * 手番と種類を一意に識別する ID を返します。
   */
  get id() {
    return this.color + "_" + this.type;
  }
  /**
   * SFEN形式の文字列を取得します。
   */
  get sfen() {
    switch (this.color) {
      default:
      case Color.BLACK:
        return toSFENCharBlack[this.type];
      case Color.WHITE:
        return toSFENCharWhite[this.type];
    }
  }
  /**
   * 指定した文字列が正しいSFEN形式の駒かどうかを判定します。
   * @param sfen
   */
  static isValidSFEN(sfen) {
    return !!sfenCharToTypeMap[sfen];
  }
  /**
   * SFEN形式の文字列から駒を生成します。
   * @param sfen
   */
  static newBySFEN(sfen) {
    const type = sfenCharToTypeMap[sfen];
    if (!type) {
      return null;
    }
    const color = sfenCharToColorMap[sfen];
    if (!color) {
      return null;
    }
    return new _Piece(color, type);
  }
};

// node_modules/tsshogi/dist/esm/direction.mjs
var Direction;
(function(Direction2) {
  Direction2["UP"] = "up";
  Direction2["DOWN"] = "down";
  Direction2["LEFT"] = "left";
  Direction2["RIGHT"] = "right";
  Direction2["LEFT_UP"] = "left_up";
  Direction2["RIGHT_UP"] = "right_up";
  Direction2["LEFT_DOWN"] = "left_down";
  Direction2["RIGHT_DOWN"] = "right_down";
  Direction2["LEFT_UP_KNIGHT"] = "left_up_knight";
  Direction2["RIGHT_UP_KNIGHT"] = "right_up_knight";
  Direction2["LEFT_DOWN_KNIGHT"] = "left_down_knight";
  Direction2["RIGHT_DOWN_KNIGHT"] = "right_down_knight";
})(Direction || (Direction = {}));
var reverseMap = {
  up: Direction.DOWN,
  down: Direction.UP,
  left: Direction.RIGHT,
  right: Direction.LEFT,
  left_up: Direction.RIGHT_DOWN,
  right_up: Direction.LEFT_DOWN,
  left_down: Direction.RIGHT_UP,
  right_down: Direction.LEFT_UP,
  left_up_knight: Direction.RIGHT_DOWN_KNIGHT,
  right_up_knight: Direction.LEFT_DOWN_KNIGHT,
  left_down_knight: Direction.RIGHT_UP_KNIGHT,
  right_down_knight: Direction.LEFT_UP_KNIGHT
};
function reverseDirection(dir) {
  return reverseMap[dir];
}
var directions = [
  Direction.UP,
  Direction.DOWN,
  Direction.LEFT,
  Direction.RIGHT,
  Direction.LEFT_UP,
  Direction.RIGHT_UP,
  Direction.LEFT_DOWN,
  Direction.RIGHT_DOWN,
  Direction.LEFT_UP_KNIGHT,
  Direction.RIGHT_UP_KNIGHT,
  Direction.LEFT_DOWN_KNIGHT,
  Direction.RIGHT_DOWN_KNIGHT
];
var MoveType;
(function(MoveType2) {
  MoveType2["SHORT"] = "short";
  MoveType2["LONG"] = "long";
})(MoveType || (MoveType = {}));
var movableDirectionMap = {
  black: {
    pawn: { up: MoveType.SHORT },
    lance: { up: MoveType.LONG },
    knight: { left_up_knight: MoveType.SHORT, right_up_knight: MoveType.SHORT },
    silver: {
      left_up: MoveType.SHORT,
      up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left_down: MoveType.SHORT,
      right_down: MoveType.SHORT
    },
    gold: {
      left_up: MoveType.SHORT,
      up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      down: MoveType.SHORT
    },
    bishop: {
      left_up: MoveType.LONG,
      right_up: MoveType.LONG,
      left_down: MoveType.LONG,
      right_down: MoveType.LONG
    },
    rook: {
      up: MoveType.LONG,
      left: MoveType.LONG,
      right: MoveType.LONG,
      down: MoveType.LONG
    },
    king: {
      left_down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left_up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    promPawn: {
      left_up: MoveType.SHORT,
      up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      down: MoveType.SHORT
    },
    promLance: {
      left_up: MoveType.SHORT,
      up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      down: MoveType.SHORT
    },
    promKnight: {
      left_up: MoveType.SHORT,
      up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      down: MoveType.SHORT
    },
    promSilver: {
      left_up: MoveType.SHORT,
      up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      down: MoveType.SHORT
    },
    horse: {
      left_up: MoveType.LONG,
      right_up: MoveType.LONG,
      left_down: MoveType.LONG,
      right_down: MoveType.LONG,
      up: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      down: MoveType.SHORT
    },
    dragon: {
      up: MoveType.LONG,
      left: MoveType.LONG,
      right: MoveType.LONG,
      down: MoveType.LONG,
      left_up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      left_down: MoveType.SHORT,
      right_down: MoveType.SHORT
    }
  },
  white: {
    pawn: { down: MoveType.SHORT },
    lance: { down: MoveType.LONG },
    knight: {
      left_down_knight: MoveType.SHORT,
      right_down_knight: MoveType.SHORT
    },
    silver: {
      left_down: MoveType.SHORT,
      down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left_up: MoveType.SHORT,
      right_up: MoveType.SHORT
    },
    gold: {
      left_down: MoveType.SHORT,
      down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    bishop: {
      left_down: MoveType.LONG,
      right_down: MoveType.LONG,
      left_up: MoveType.LONG,
      right_up: MoveType.LONG
    },
    rook: {
      down: MoveType.LONG,
      left: MoveType.LONG,
      right: MoveType.LONG,
      up: MoveType.LONG
    },
    king: {
      left_down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left_up: MoveType.SHORT,
      right_up: MoveType.SHORT,
      down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    promPawn: {
      left_down: MoveType.SHORT,
      down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    promLance: {
      left_down: MoveType.SHORT,
      down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    promKnight: {
      left_down: MoveType.SHORT,
      down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    promSilver: {
      left_down: MoveType.SHORT,
      down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    horse: {
      left_down: MoveType.LONG,
      right_down: MoveType.LONG,
      left_up: MoveType.LONG,
      right_up: MoveType.LONG,
      down: MoveType.SHORT,
      left: MoveType.SHORT,
      right: MoveType.SHORT,
      up: MoveType.SHORT
    },
    dragon: {
      down: MoveType.LONG,
      left: MoveType.LONG,
      right: MoveType.LONG,
      up: MoveType.LONG,
      left_down: MoveType.SHORT,
      right_down: MoveType.SHORT,
      left_up: MoveType.SHORT,
      right_up: MoveType.SHORT
    }
  }
};
function movableDirections(piece) {
  return Object.keys(movableDirectionMap[piece.color][piece.type]);
}
function resolveMoveType(piece, direction) {
  return movableDirectionMap[piece.color][piece.type][direction];
}
var directionToDeltaMap = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  left_up: { x: -1, y: -1 },
  right_up: { x: 1, y: -1 },
  left_down: { x: -1, y: 1 },
  right_down: { x: 1, y: 1 },
  left_up_knight: { x: -1, y: -2 },
  right_up_knight: { x: 1, y: -2 },
  left_down_knight: { x: -1, y: 2 },
  right_down_knight: { x: 1, y: 2 }
};
function vectorToDirectionAndDistance(x, y) {
  if (x === 1 && y === -2) {
    return { direction: Direction.RIGHT_UP_KNIGHT, distance: 1, ok: true };
  }
  if (x === -1 && y === -2) {
    return { direction: Direction.LEFT_UP_KNIGHT, distance: 1, ok: true };
  }
  if (x === 1 && y === 2) {
    return { direction: Direction.RIGHT_DOWN_KNIGHT, distance: 1, ok: true };
  }
  if (x === -1 && y === 2) {
    return { direction: Direction.LEFT_DOWN_KNIGHT, distance: 1, ok: true };
  }
  if (x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y)) {
    return { direction: "", distance: 0, ok: false };
  }
  let dx = x;
  let dy = y;
  let distance = 0;
  if (dx !== 0) {
    distance = Math.abs(dx);
    dx /= distance;
  }
  if (dy !== 0) {
    distance = Math.abs(dy);
    dy /= distance;
  }
  if (dx === -1 && dy === -1) {
    return { direction: Direction.LEFT_UP, distance, ok: true };
  }
  if (dx === 0 && dy === -1) {
    return { direction: Direction.UP, distance, ok: true };
  }
  if (dx === 1 && dy === -1) {
    return { direction: Direction.RIGHT_UP, distance, ok: true };
  }
  if (dx === -1 && dy === 0) {
    return { direction: Direction.LEFT, distance, ok: true };
  }
  if (dx === 1 && dy === 0) {
    return { direction: Direction.RIGHT, distance, ok: true };
  }
  if (dx === -1 && dy === 1) {
    return { direction: Direction.LEFT_DOWN, distance, ok: true };
  }
  if (dx === 0 && dy === 1) {
    return { direction: Direction.DOWN, distance, ok: true };
  }
  if (dx === 1 && dy === 1) {
    return { direction: Direction.RIGHT_DOWN, distance, ok: true };
  }
  return { direction: "", distance: 0, ok: false };
}
var VDirection;
(function(VDirection2) {
  VDirection2["UP"] = "up";
  VDirection2["NONE"] = "none";
  VDirection2["DOWN"] = "down";
})(VDirection || (VDirection = {}));
function directionToVDirection(direction) {
  switch (direction) {
    case Direction.UP:
    case Direction.LEFT_UP:
    case Direction.RIGHT_UP:
    case Direction.LEFT_UP_KNIGHT:
    case Direction.RIGHT_UP_KNIGHT:
      return VDirection.UP;
    case Direction.DOWN:
    case Direction.LEFT_DOWN:
    case Direction.RIGHT_DOWN:
    case Direction.LEFT_DOWN_KNIGHT:
    case Direction.RIGHT_DOWN_KNIGHT:
      return VDirection.DOWN;
    default:
      return VDirection.NONE;
  }
}
var HDirection;
(function(HDirection2) {
  HDirection2["LEFT"] = "left";
  HDirection2["NONE"] = "none";
  HDirection2["RIGHT"] = "right";
})(HDirection || (HDirection = {}));
function directionToHDirection(direction) {
  switch (direction) {
    case Direction.LEFT:
    case Direction.LEFT_UP:
    case Direction.LEFT_DOWN:
    case Direction.LEFT_UP_KNIGHT:
    case Direction.LEFT_DOWN_KNIGHT:
      return HDirection.LEFT;
    case Direction.RIGHT:
    case Direction.RIGHT_UP:
    case Direction.RIGHT_DOWN:
    case Direction.RIGHT_UP_KNIGHT:
    case Direction.RIGHT_DOWN_KNIGHT:
      return HDirection.RIGHT;
    default:
      return HDirection.NONE;
  }
}

// node_modules/tsshogi/dist/esm/square.mjs
function usiFileToNumber(usi) {
  return usi >= "1" && usi <= "9" ? Number(usi) : null;
}
function usiRankToNumber(usi) {
  switch (usi) {
    case "a":
      return 1;
    case "b":
      return 2;
    case "c":
      return 3;
    case "d":
      return 4;
    case "e":
      return 5;
    case "f":
      return 6;
    case "g":
      return 7;
    case "h":
      return 8;
    case "i":
      return 9;
    default:
      return null;
  }
}
var sfenRanks = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
var Square = class _Square {
  file;
  rank;
  constructor(file, rank) {
    this.file = file;
    this.rank = rank;
  }
  /**
   * 9筋を0としたx座標
   */
  get x() {
    return 9 - this.file;
  }
  /**
   * 1段目を0としたy座標
   */
  get y() {
    return this.rank - 1;
  }
  /**
   * 0～80のインデックス
   * 0=「9一」, 1=「8一」, ..., 80=「1九」
   */
  get index() {
    return this.y * 9 + this.x;
  }
  /**
   * 先後を反転したマスを取得します。
   */
  get opposite() {
    return new _Square(10 - this.file, 10 - this.rank);
  }
  neighbor(arg0, arg1) {
    switch (arg0) {
      case Direction.UP:
        return new _Square(this.file, this.rank - 1);
      case Direction.DOWN:
        return new _Square(this.file, this.rank + 1);
      case Direction.LEFT:
        return new _Square(this.file + 1, this.rank);
      case Direction.RIGHT:
        return new _Square(this.file - 1, this.rank);
      case Direction.LEFT_UP:
        return new _Square(this.file + 1, this.rank - 1);
      case Direction.RIGHT_UP:
        return new _Square(this.file - 1, this.rank - 1);
      case Direction.LEFT_DOWN:
        return new _Square(this.file + 1, this.rank + 1);
      case Direction.RIGHT_DOWN:
        return new _Square(this.file - 1, this.rank + 1);
      case Direction.LEFT_UP_KNIGHT:
        return new _Square(this.file + 1, this.rank - 2);
      case Direction.RIGHT_UP_KNIGHT:
        return new _Square(this.file - 1, this.rank - 2);
      case Direction.LEFT_DOWN_KNIGHT:
        return new _Square(this.file + 1, this.rank + 2);
      case Direction.RIGHT_DOWN_KNIGHT:
        return new _Square(this.file - 1, this.rank + 2);
    }
    const dx = arg0;
    const dy = arg1;
    return new _Square(this.file - dx, this.rank + dy);
  }
  /** 指定したマスへの方向を返します。 */
  directionTo(square2) {
    return vectorToDirectionAndDistance(square2.x - this.x, square2.y - this.y).direction;
  }
  /** 有効なマス目であるか判定します。 */
  get valid() {
    return this.file >= 1 && this.file <= 9 && this.rank >= 1 && this.rank <= 9;
  }
  /** 同じマス目か判定します。 */
  equals(square2) {
    return !!square2 && this.file === square2.file && this.rank === square2.rank;
  }
  /**
   * 座標を指定してマスを取得します。
   * @param x
   * @param y
   */
  static newByXY(x, y) {
    return new _Square(9 - x, y + 1);
  }
  /**
   * インデクスを指定してマスを取得します。
   * @param index
   */
  static newByIndex(index2) {
    return new _Square(9 - index2 % 9, Math.trunc(index2 / 9) + 1);
  }
  /**
   * 全てのマス目の一覧
   */
  static all = [];
  /**
   * SFEN形式の文字列を取得します。
   * @deprecated Use usi instead.
   */
  get sfen() {
    return this.usi;
  }
  /**
   * USI形式の文字列を取得します。
   */
  get usi() {
    return this.file + sfenRanks[this.rank - 1];
  }
  /**
   * SFEN形式のマス目をパースします。
   * @param sfen
   * @deprecated Use newByUSI instead.
   */
  static parseSFENSquare(sfen) {
    return _Square.newByUSI(sfen);
  }
  /**
   * USI形式のマス目をパースします。
   * @param usi
   */
  static newByUSI(usi) {
    const file = usiFileToNumber(usi[0]);
    const rank = usiRankToNumber(usi[1]);
    if (!file || !rank) {
      return null;
    }
    return new _Square(file, rank);
  }
};
for (let index2 = 0; index2 < 81; index2 += 1) {
  Square.all.push(Square.newByIndex(index2));
}

// node_modules/tsshogi/dist/esm/move.mjs
var Move = class _Move {
  from;
  to;
  promote;
  color;
  pieceType;
  capturedPieceType;
  constructor(from, to, promote, color, pieceType, capturedPieceType) {
    this.from = from;
    this.to = to;
    this.promote = promote;
    this.color = color;
    this.pieceType = pieceType;
    this.capturedPieceType = capturedPieceType;
  }
  /**
   * 指し手が等しいかどうかを判定します。
   * @param move
   */
  equals(move) {
    if (!move) {
      return false;
    }
    return (this.from instanceof Square && move.from instanceof Square && this.from.equals(move.from) || !(this.from instanceof Square) && !(move.from instanceof Square) && this.from === move.from) && this.to.equals(move.to) && this.promote === move.promote && this.color === move.color && this.pieceType === move.pieceType && this.capturedPieceType === move.capturedPieceType;
  }
  /**
   * 成る手を返します。
   */
  withPromote() {
    return new _Move(this.from, this.to, true, this.color, this.pieceType, this.capturedPieceType);
  }
  /**
   * USI形式の文字列を取得します。
   */
  get usi() {
    let ret = "";
    if (this.from instanceof Square) {
      ret += this.from.usi;
    } else {
      ret += pieceTypeToSFEN(this.from) + "*";
    }
    ret += this.to.usi;
    if (this.promote) {
      ret += "+";
    }
    return ret;
  }
};
function parseUSIMove(usiMove) {
  let from;
  if (usiMove[1] === "*") {
    const piece = Piece.newBySFEN(usiMove[0]);
    if (!piece) {
      return null;
    }
    from = piece.type;
  } else {
    const square2 = Square.newByUSI(usiMove);
    if (!square2) {
      return null;
    }
    from = square2;
  }
  const to = Square.newByUSI(usiMove.substring(2));
  if (!to) {
    return null;
  }
  const promote = usiMove.length >= 5 && usiMove[4] === "+";
  return { from, to, promote };
}
var SpecialMoveType;
(function(SpecialMoveType2) {
  SpecialMoveType2["START"] = "start";
  SpecialMoveType2["INTERRUPT"] = "interrupt";
  SpecialMoveType2["RESIGN"] = "resign";
  SpecialMoveType2["MAX_MOVES"] = "maxMoves";
  SpecialMoveType2["IMPASS"] = "impass";
  SpecialMoveType2["DRAW"] = "draw";
  SpecialMoveType2["REPETITION_DRAW"] = "repetitionDraw";
  SpecialMoveType2["MATE"] = "mate";
  SpecialMoveType2["NO_MATE"] = "noMate";
  SpecialMoveType2["TIMEOUT"] = "timeout";
  SpecialMoveType2["FOUL_WIN"] = "foulWin";
  SpecialMoveType2["FOUL_LOSE"] = "foulLose";
  SpecialMoveType2["ENTERING_OF_KING"] = "enteringOfKing";
  SpecialMoveType2["WIN_BY_DEFAULT"] = "winByDefault";
  SpecialMoveType2["LOSE_BY_DEFAULT"] = "loseByDefault";
  SpecialMoveType2["TRY"] = "try";
})(SpecialMoveType || (SpecialMoveType = {}));
function specialMove(type) {
  return { type };
}
function isKnownSpecialMove(move) {
  return !(move instanceof Move) && move.type !== "any";
}
function areSameSpecialMoves(a, b) {
  if (a.type === "any" && b.type === "any") {
    return a.name === b.name;
  }
  return a.type === b.type;
}
function areSameMoves(a, b) {
  if (a instanceof Move && b instanceof Move) {
    return a.equals(b);
  }
  if (a instanceof Move || b instanceof Move) {
    return false;
  }
  return areSameSpecialMoves(a, b);
}

// node_modules/tsshogi/dist/esm/board.mjs
function sfenCharToNumber(sfen) {
  switch (sfen) {
    case "1":
      return 1;
    case "2":
      return 2;
    case "3":
      return 3;
    case "4":
      return 4;
    case "5":
      return 5;
    case "6":
      return 6;
    case "7":
      return 7;
    case "8":
      return 8;
    case "9":
      return 9;
    default:
      return null;
  }
}
var Board = class _Board {
  squares;
  constructor() {
    this.squares = new Array();
    for (let i = 0; i < 81; i += 1) {
      this.squares.push(null);
    }
    this.resetBySFEN("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL");
  }
  /**
   * 指定したマスの駒を取得します。
   * @param square
   */
  at(square2) {
    return this.squares[square2.index];
  }
  /**
   * 指定したマスに駒を配置します。
   * @param square
   * @param piece
   */
  set(square2, piece) {
    this.squares[square2.index] = piece;
  }
  /**
   * 指定した2マスの駒を入れ替えます。
   * @param square1
   * @param square2
   */
  swap(square1, square2) {
    const tmp = this.squares[square1.index];
    this.squares[square1.index] = this.squares[square2.index];
    this.squares[square2.index] = tmp;
  }
  /**
   * 指定したマスの駒を取り除きます。
   * @param square
   */
  remove(square2) {
    const removed = this.squares[square2.index];
    this.squares[square2.index] = null;
    return removed;
  }
  /**
   * 空ではないマスの一覧を取得します。
   */
  listNonEmptySquares() {
    return Square.all.filter((square2) => {
      return this.squares[square2.index];
    });
  }
  /**
   * 指定した手番の駒があるマスの一覧を取得します。
   * @param color
   */
  listSquaresByColor(color) {
    return Square.all.filter((square2) => {
      const piece = this.squares[square2.index];
      return piece && piece.color === color;
    });
  }
  /**
   * 指定した駒があるマスの一覧を取得します。
   * @param target
   */
  listSquaresByPiece(target) {
    return Square.all.filter((square2) => {
      const piece = this.squares[square2.index];
      return piece && target.equals(piece);
    });
  }
  /**
   * 全てのマスの駒を取り除きます。
   */
  clear() {
    Square.all.forEach((square2) => {
      this.squares[square2.index] = null;
    });
  }
  /**
   * SFEN形式の文字列を取得します。
   */
  get sfen() {
    let ret = "";
    let empty = 0;
    for (let y = 0; y < 9; y += 1) {
      for (let x = 0; x < 9; x += 1) {
        const piece = this.at(Square.newByXY(x, y));
        if (piece) {
          if (empty) {
            ret += empty;
            empty = 0;
          }
          ret += piece.sfen;
        } else {
          empty += 1;
        }
      }
      if (empty) {
        ret += empty;
        empty = 0;
      }
      if (y !== 8) {
        ret += "/";
      }
    }
    return ret;
  }
  /**
   * SFENで盤面を初期化します。
   * @param sfen
   */
  resetBySFEN(sfen) {
    if (!_Board.isValidSFEN(sfen)) {
      return false;
    }
    this.clear();
    const rows = sfen.split("/");
    for (let y = 0; y < 9; y += 1) {
      let x = 0;
      for (let i = 0; i < rows[y].length; i += 1) {
        let c = rows[y][i];
        if (c === "+") {
          i += 1;
          c += rows[y][i];
        }
        const n = sfenCharToNumber(c);
        if (n) {
          x += n;
        } else {
          this.set(Square.newByXY(x, y), Piece.newBySFEN(c));
          x += 1;
        }
      }
    }
    return true;
  }
  /**
   * 指定した手番の玉のマスを返します。
   * @param color
   */
  findKing(color) {
    const king = new Piece(color, PieceType.KING);
    return Square.all.find((square2) => {
      const piece = this.at(square2);
      if (piece && king.equals(piece)) {
        return true;
      }
      return;
    });
  }
  /**
   * 指定したマスに指定した手番の駒の利きがあるかどうかを判定します。
   * @param target
   * @param color
   * @param option
   */
  hasPower(target, color, option) {
    return !!directions.find((dir) => {
      let step2 = 0;
      for (let square2 = target.neighbor(dir); square2.valid; square2 = square2.neighbor(dir)) {
        step2 += 1;
        if (option && option.filled && square2.equals(option.filled)) {
          break;
        }
        if (option && option.ignore && square2.equals(option.ignore)) {
          continue;
        }
        const piece = this.at(square2);
        if (piece) {
          if (piece.color !== color) {
            return false;
          }
          const rdir = reverseDirection(dir);
          const type = resolveMoveType(piece, rdir);
          return type === MoveType.LONG || type === MoveType.SHORT && step2 === 1;
        }
      }
      return false;
    });
  }
  /**
   * 指定した手番の玉に対して王手がかかっているかどうかを判定します。
   * @param kingColor
   * @param option
   */
  isChecked(kingColor, option) {
    const square2 = this.findKing(kingColor);
    if (!square2) {
      return false;
    }
    return this.hasPower(square2, reverseColor(kingColor), {
      filled: option && option.filled,
      ignore: option && option.ignore
    });
  }
  /**
   * 文字列が正しいSFEN形式であるか判定します。
   * @param sfen
   */
  static isValidSFEN(sfen) {
    const rows = sfen.split("/");
    if (rows.length !== 9) {
      return false;
    }
    for (let y = 0; y < 9; y += 1) {
      let x = 0;
      for (let i = 0; i < rows[y].length; i += 1) {
        let c = rows[y][i];
        if (c === "+") {
          i += 1;
          c += rows[y][i];
        }
        const n = sfenCharToNumber(c);
        if (n) {
          x += n;
        } else if (Piece.isValidSFEN(c)) {
          x += 1;
        } else {
          return false;
        }
      }
      if (x !== 9) {
        return false;
      }
    }
    return true;
  }
  /**
   * 別のオブジェクトから盤面をコピーします。
   * @param board
   */
  copyFrom(board) {
    Square.all.forEach((square2) => {
      this.squares[square2.index] = board.at(square2);
    });
  }
};

// node_modules/tsshogi/dist/esm/hand.mjs
function buildSFEN(n, piece) {
  if (n === 0) {
    return "";
  }
  return (n !== 1 ? n : "") + piece.sfen;
}
var Hand = class _Hand {
  pieces;
  constructor() {
    this.pieces = /* @__PURE__ */ new Map();
    this.pieces.set(PieceType.PAWN, 0);
    this.pieces.set(PieceType.LANCE, 0);
    this.pieces.set(PieceType.KNIGHT, 0);
    this.pieces.set(PieceType.SILVER, 0);
    this.pieces.set(PieceType.GOLD, 0);
    this.pieces.set(PieceType.BISHOP, 0);
    this.pieces.set(PieceType.ROOK, 0);
  }
  /**
   * 持ち駒の種類と枚数の一覧を取得します。
   */
  get counts() {
    return [
      { type: PieceType.ROOK, count: this.count(PieceType.ROOK) },
      { type: PieceType.BISHOP, count: this.count(PieceType.BISHOP) },
      { type: PieceType.GOLD, count: this.count(PieceType.GOLD) },
      { type: PieceType.SILVER, count: this.count(PieceType.SILVER) },
      { type: PieceType.KNIGHT, count: this.count(PieceType.KNIGHT) },
      { type: PieceType.LANCE, count: this.count(PieceType.LANCE) },
      { type: PieceType.PAWN, count: this.count(PieceType.PAWN) }
    ];
  }
  /**
   * 持ち駒の枚数を取得します。
   * @param pieceType
   */
  count(pieceType) {
    return Math.max(this.pieces.get(pieceType), 0);
  }
  /**
   * 持ち駒の枚数を設定します。
   * @param pieceType
   * @param count
   */
  set(pieceType, count) {
    this.pieces.set(pieceType, count);
  }
  /**
   * 持ち駒を追加します。
   * @param pieceType
   * @param n
   */
  add(pieceType, n) {
    let c = this.pieces.get(pieceType);
    c += n;
    this.pieces.set(pieceType, c);
    return c;
  }
  /**
   * 持ち駒を減らします。
   * @param pieceType
   * @param n
   */
  reduce(pieceType, n) {
    let c = this.pieces.get(pieceType);
    c -= n;
    this.pieces.set(pieceType, c);
    return c;
  }
  /**
   * 駒の種類ごとにハンドラーを呼び出します。
   * @param handler
   */
  forEach(handler) {
    handler(PieceType.PAWN, this.pieces.get(PieceType.PAWN));
    handler(PieceType.LANCE, this.pieces.get(PieceType.LANCE));
    handler(PieceType.KNIGHT, this.pieces.get(PieceType.KNIGHT));
    handler(PieceType.SILVER, this.pieces.get(PieceType.SILVER));
    handler(PieceType.GOLD, this.pieces.get(PieceType.GOLD));
    handler(PieceType.BISHOP, this.pieces.get(PieceType.BISHOP));
    handler(PieceType.ROOK, this.pieces.get(PieceType.ROOK));
  }
  /**
   * 先手の持ち駒に対してSFEN形式の文字列を取得します。
   */
  get sfenBlack() {
    return this.formatSFEN(Color.BLACK);
  }
  /**
   * 後手の持ち駒に対してSFEN形式の文字列を取得します。
   */
  get sfenWhite() {
    return this.formatSFEN(Color.WHITE);
  }
  /**
   * SFEN形式の文字列を取得します。
   * @param color
   */
  formatSFEN(color) {
    let ret = "";
    ret += buildSFEN(this.count(PieceType.ROOK), new Piece(color, PieceType.ROOK));
    ret += buildSFEN(this.count(PieceType.BISHOP), new Piece(color, PieceType.BISHOP));
    ret += buildSFEN(this.count(PieceType.GOLD), new Piece(color, PieceType.GOLD));
    ret += buildSFEN(this.count(PieceType.SILVER), new Piece(color, PieceType.SILVER));
    ret += buildSFEN(this.count(PieceType.KNIGHT), new Piece(color, PieceType.KNIGHT));
    ret += buildSFEN(this.count(PieceType.LANCE), new Piece(color, PieceType.LANCE));
    ret += buildSFEN(this.count(PieceType.PAWN), new Piece(color, PieceType.PAWN));
    if (ret === "") {
      return "-";
    }
    return ret;
  }
  /**
   * SFEN形式の文字列を取得します。
   * @param black
   * @param white
   */
  static formatSFEN(black, white) {
    const b = black.sfenBlack;
    const w = white.sfenWhite;
    if (b === "-" && w === "-") {
      return "-";
    }
    if (w === "-") {
      return b;
    }
    if (b === "-") {
      return w;
    }
    return b + w;
  }
  /**
   * 指定した文字列が正しい持ち駒のSFENであるかどうかを判定します。
   * @param sfen
   */
  static isValidSFEN(sfen) {
    if (sfen === "-") {
      return true;
    }
    return /^(?:[0-9]{0,2}[PLNSGBRplnsgbr])+$/.test(sfen);
  }
  /**
   * 持ち駒のSFENを解析します。
   * @param sfen
   */
  static parseSFEN(sfen) {
    if (sfen === "-") {
      return { black: new _Hand(), white: new _Hand() };
    }
    const sections = sfen.match(/([0-9]{0,2}[PLNSGBRplnsgbr])/g);
    if (!sections) {
      return null;
    }
    const black = new _Hand();
    const white = new _Hand();
    for (let i = 0; i < sections.length; i += 1) {
      const section = sections[i];
      let n = 1;
      if (section.length >= 2) {
        n = Number(section.substring(0, section.length - 1));
      }
      const piece = Piece.newBySFEN(section[section.length - 1]);
      if (piece.color === Color.BLACK) {
        black.add(piece.type, n);
      } else {
        white.add(piece.type, n);
      }
    }
    return { black, white };
  }
  /**
   * 別のオブジェクトからコピーします。
   * @param hand
   */
  copyFrom(hand) {
    hand.pieces.forEach((n, pieceType) => {
      this.pieces.set(pieceType, n);
    });
  }
};

// node_modules/tsshogi/dist/esm/position.mjs
var InitialPositionType;
(function(InitialPositionType2) {
  InitialPositionType2["STANDARD"] = "standard";
  InitialPositionType2["EMPTY"] = "empty";
  InitialPositionType2["HANDICAP_LANCE"] = "handicapLance";
  InitialPositionType2["HANDICAP_RIGHT_LANCE"] = "handicapRightLance";
  InitialPositionType2["HANDICAP_BISHOP"] = "handicapBishop";
  InitialPositionType2["HANDICAP_ROOK"] = "handicapRook";
  InitialPositionType2["HANDICAP_ROOK_LANCE"] = "handicapRookLance";
  InitialPositionType2["HANDICAP_2PIECES"] = "handicap2Pieces";
  InitialPositionType2["HANDICAP_4PIECES"] = "handicap4Pieces";
  InitialPositionType2["HANDICAP_6PIECES"] = "handicap6Pieces";
  InitialPositionType2["HANDICAP_8PIECES"] = "handicap8Pieces";
  InitialPositionType2["HANDICAP_10PIECES"] = "handicap10Pieces";
  InitialPositionType2["TSUME_SHOGI"] = "tsumeShogi";
  InitialPositionType2["TSUME_SHOGI_2KINGS"] = "tsumeShogi2Kings";
})(InitialPositionType || (InitialPositionType = {}));
var InitialPositionSFEN;
(function(InitialPositionSFEN2) {
  InitialPositionSFEN2["STANDARD"] = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";
  InitialPositionSFEN2["EMPTY"] = "9/9/9/9/9/9/9/9/9 b - 1";
  InitialPositionSFEN2["HANDICAP_LANCE"] = "lnsgkgsn1/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_RIGHT_LANCE"] = "1nsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_BISHOP"] = "lnsgkgsnl/1r7/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_ROOK"] = "lnsgkgsnl/7b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_ROOK_LANCE"] = "lnsgkgsn1/7b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_2PIECES"] = "lnsgkgsnl/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_4PIECES"] = "1nsgkgsn1/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_6PIECES"] = "2sgkgs2/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_8PIECES"] = "3gkg3/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["HANDICAP_10PIECES"] = "4k4/9/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL w - 1";
  InitialPositionSFEN2["TSUME_SHOGI"] = "4k4/9/9/9/9/9/9/9/9 b 2r2b4g4s4n4l18p 1";
  InitialPositionSFEN2["TSUME_SHOGI_2KINGS"] = "4k4/9/9/9/9/9/9/9/4K4 b 2r2b4g4s4n4l18p 1";
})(InitialPositionSFEN || (InitialPositionSFEN = {}));
function initialPositionTypeToSFEN(type) {
  return {
    [InitialPositionType.STANDARD]: InitialPositionSFEN.STANDARD,
    [InitialPositionType.EMPTY]: InitialPositionSFEN.EMPTY,
    [InitialPositionType.HANDICAP_LANCE]: InitialPositionSFEN.HANDICAP_LANCE,
    [InitialPositionType.HANDICAP_RIGHT_LANCE]: InitialPositionSFEN.HANDICAP_RIGHT_LANCE,
    [InitialPositionType.HANDICAP_BISHOP]: InitialPositionSFEN.HANDICAP_BISHOP,
    [InitialPositionType.HANDICAP_ROOK]: InitialPositionSFEN.HANDICAP_ROOK,
    [InitialPositionType.HANDICAP_ROOK_LANCE]: InitialPositionSFEN.HANDICAP_ROOK_LANCE,
    [InitialPositionType.HANDICAP_2PIECES]: InitialPositionSFEN.HANDICAP_2PIECES,
    [InitialPositionType.HANDICAP_4PIECES]: InitialPositionSFEN.HANDICAP_4PIECES,
    [InitialPositionType.HANDICAP_6PIECES]: InitialPositionSFEN.HANDICAP_6PIECES,
    [InitialPositionType.HANDICAP_8PIECES]: InitialPositionSFEN.HANDICAP_8PIECES,
    [InitialPositionType.HANDICAP_10PIECES]: InitialPositionSFEN.HANDICAP_10PIECES,
    [InitialPositionType.TSUME_SHOGI]: InitialPositionSFEN.TSUME_SHOGI,
    [InitialPositionType.TSUME_SHOGI_2KINGS]: InitialPositionSFEN.TSUME_SHOGI_2KINGS
  }[type];
}
var invalidRankMap = {
  black: {
    pawn: { 1: true },
    lance: { 1: true },
    knight: { 1: true, 2: true }
  },
  white: {
    pawn: { 9: true },
    lance: { 9: true },
    knight: { 9: true, 8: true }
  }
};
function isInvalidRank(color, type, rank) {
  const rule = invalidRankMap[color][type];
  return rule ? rule[rank] : false;
}
function isPromotableRank(color, rank) {
  if (color === Color.BLACK) {
    return rank <= 3;
  }
  return rank >= 7;
}
function pawnExists(color, board, file) {
  for (let rank = 1; rank <= 9; rank += 1) {
    const piece = board.at(new Square(file, rank));
    if (piece && piece.type === PieceType.PAWN && piece.color === color) {
      return true;
    }
  }
  return false;
}
var Position = class _Position {
  _board = new Board();
  _color = Color.BLACK;
  _blackHand = new Hand();
  _whiteHand = new Hand();
  /**
   * 盤面
   */
  get board() {
    return this._board;
  }
  /**
   * 手番
   */
  get color() {
    return this._color;
  }
  /**
   * 先手の持ち駒
   */
  get blackHand() {
    return this._blackHand;
  }
  /**
   * 後手の持ち駒
   */
  get whiteHand() {
    return this._whiteHand;
  }
  /**
   * 指定した手番の持ち駒を取得します。
   * @param color
   */
  hand(color) {
    if (color === Color.BLACK) {
      return this._blackHand;
    }
    return this._whiteHand;
  }
  /**
   * 王手がかかっているかどうかを判定します。
   */
  get checked() {
    return this._board.isChecked(this.color);
  }
  /**
   * 現在の局面における指し手を生成します。
   * @param from
   * @param to
   */
  createMove(from, to) {
    let pieceType;
    if (from instanceof Square) {
      const piece = this._board.at(from);
      if (!piece) {
        return null;
      }
      pieceType = piece.type;
    } else {
      pieceType = from;
    }
    const capturedPiece = this._board.at(to);
    return new Move(from, to, false, this.color, pieceType, capturedPiece ? capturedPiece.type : null);
  }
  /**
   * USI形式の指し手から Move オブジェクトを生成します。
   * @param usiMove
   */
  createMoveByUSI(usiMove) {
    const m = parseUSIMove(usiMove);
    if (!m) {
      return null;
    }
    let move = this.createMove(m.from, m.to);
    if (!move) {
      return null;
    }
    if (m.promote) {
      move = move.withPromote();
    }
    return move;
  }
  /**
   * 打ち歩詰めかどうかを判定します。
   * @param move
   */
  isPawnDropMate(move) {
    if (move.from instanceof Square) {
      return false;
    }
    if (move.pieceType !== PieceType.PAWN) {
      return false;
    }
    const kingSquare = move.to.neighbor(move.color === Color.BLACK ? Direction.UP : Direction.DOWN);
    const king = this.board.at(kingSquare);
    if (!king || king.type !== PieceType.KING || king.color === move.color) {
      return false;
    }
    const movable = movableDirections(king).find((dir) => {
      const to = kingSquare.neighbor(dir);
      if (!to.valid) {
        return false;
      }
      const piece = this.board.at(to);
      if (piece && piece.color == king.color) {
        return false;
      }
      return !this.board.hasPower(to, move.color, { filled: move.to });
    });
    if (movable) {
      return false;
    }
    return !this.board.listSquaresByColor(king.color).find((from) => {
      return !from.equals(kingSquare) && this.isMovable(from, move.to) && !this.board.isChecked(king.color, {
        filled: move.to,
        ignore: from
      });
    });
  }
  /**
   * 指定したマスに利いている駒のマス目を列挙します。
   * @param to
   * @param piece
   */
  listAttackers(to) {
    return this.board.listNonEmptySquares().filter((from) => {
      return this.isMovable(from, to);
    });
  }
  /**
   * 指定したマスに利いている指定した駒のマス目を列挙します。
   * @param to
   * @param piece
   */
  listAttackersByPiece(to, piece) {
    return this.board.listSquaresByPiece(piece).filter((from) => {
      return this.isMovable(from, to);
    });
  }
  /**
   * 合法手かどうかを判定します。
   * @param move
   */
  isValidMove(move) {
    if (move.from instanceof Square) {
      const target = this._board.at(move.from);
      if (!target || target.color !== this.color || target.type !== move.pieceType) {
        return false;
      }
      if (!this.isMovable(move.from, move.to)) {
        return false;
      }
      const captured = this._board.at(move.to);
      if (captured && captured.color === this.color) {
        return false;
      }
      if (captured === null !== (move.capturedPieceType === null)) {
        return false;
      }
      if (captured && move.capturedPieceType && captured.type !== move.capturedPieceType) {
        return false;
      }
      if (move.promote) {
        if (!target.isPromotable()) {
          return false;
        }
        if (!isPromotableRank(this.color, move.from.rank) && !isPromotableRank(this.color, move.to.rank)) {
          return false;
        }
      } else if (isInvalidRank(this.color, target.type, move.to.rank)) {
        return false;
      }
      if (move.pieceType !== PieceType.KING ? this._board.isChecked(this.color, {
        filled: move.to,
        ignore: move.from
      }) : this._board.hasPower(move.to, reverseColor(this.color), {
        ignore: move.from
      })) {
        return false;
      }
    } else {
      if (move.promote) {
        return false;
      }
      if (move.color !== this.color) {
        return false;
      }
      if (this.hand(this.color).count(move.from) === 0) {
        return false;
      }
      if (this._board.at(move.to)) {
        return false;
      }
      if (isInvalidRank(this.color, move.from, move.to.rank)) {
        return false;
      }
      if (move.from === PieceType.PAWN && pawnExists(this.color, this._board, move.to.file)) {
        return false;
      }
      if (this._board.isChecked(this.color, { filled: move.to })) {
        return false;
      }
      if (this.isPawnDropMate(move)) {
        return false;
      }
    }
    return true;
  }
  /**
   * 指定した指し手で駒を動かします。
   * @param move
   * @param opt
   */
  doMove(move, opt) {
    if (!(opt && opt.ignoreValidation) && !this.isValidMove(move)) {
      return false;
    }
    if (move.from instanceof Square) {
      const target = this._board.at(move.from);
      if (!target) {
        return false;
      }
      const captured = this._board.at(move.to);
      this._board.remove(move.from);
      this._board.set(move.to, move.promote ? target.promoted() : target);
      if (captured && captured.type !== PieceType.KING) {
        this.hand(this.color).add(captured.unpromoted().type, 1);
      }
    } else {
      this.hand(this.color).reduce(move.from, 1);
      this._board.set(move.to, new Piece(this.color, move.from));
    }
    this._color = reverseColor(this.color);
    return true;
  }
  /**
   * 指定した指し手を元に戻します。
   * @param move
   * @param opt
   */
  undoMove(move) {
    this._color = reverseColor(this.color);
    if (move.from instanceof Square) {
      this._board.set(move.from, new Piece(this.color, move.pieceType));
      if (move.capturedPieceType) {
        const capturedPiece = new Piece(reverseColor(this.color), move.capturedPieceType);
        this._board.set(move.to, capturedPiece);
        if (capturedPiece.type !== PieceType.KING) {
          this.hand(this.color).reduce(capturedPiece.unpromoted().type, 1);
        }
      } else {
        this._board.remove(move.to);
      }
    } else {
      this.hand(this.color).add(move.from, 1);
      this._board.remove(move.to);
    }
  }
  /**
   * 有効な編集作業かどうかを判定します。
   * @param from
   * @param to
   */
  isValidEditing(from, to) {
    if (from instanceof Square) {
      const piece = this._board.at(from);
      if (!piece) {
        return false;
      }
      if (to instanceof Square) {
        if (from.equals(to)) {
          return false;
        }
      } else if (piece.type === PieceType.KING) {
        return false;
      }
    } else {
      if (!from.color) {
        return false;
      }
      if (this.hand(from.color).count(from.type) === 0) {
        return false;
      }
      if (to instanceof Square) {
        if (this._board.at(to)) {
          return false;
        }
      } else if (from.color === to) {
        return false;
      }
    }
    return true;
  }
  /**
   * 盤面を編集します。
   * @param change
   */
  edit(change2) {
    if (change2.move) {
      if (!this.isValidEditing(change2.move.from, change2.move.to)) {
        return false;
      }
      if (!(change2.move.from instanceof Square)) {
        this.hand(change2.move.from.color).reduce(change2.move.from.type, 1);
        if (change2.move.to instanceof Square) {
          this._board.set(change2.move.to, change2.move.from);
        } else {
          this.hand(change2.move.to).add(change2.move.from.type, 1);
        }
      } else if (!(change2.move.to instanceof Square)) {
        const piece = this._board.remove(change2.move.from);
        this.hand(change2.move.to).add(piece.unpromoted().type, 1);
      } else {
        this._board.swap(change2.move.from, change2.move.to);
      }
    }
    if (change2.rotate) {
      const piece = this._board.at(change2.rotate);
      if (piece) {
        this._board.set(change2.rotate, piece.rotate());
      }
    }
    return true;
  }
  // Deprecated: Use resetBySFEN() instead.
  reset(type) {
    this.resetBySFEN(initialPositionTypeToSFEN(type));
  }
  /**
   * SFEN形式の文字列を返します。
   */
  get sfen() {
    return this.getSFEN(1);
  }
  /**
   * 手数を指定してSFEN形式の文字列を取得します。
   * @param nextPly
   */
  getSFEN(nextPly) {
    let ret = `${this._board.sfen} ${colorToSFEN(this.color)} `;
    ret += Hand.formatSFEN(this._blackHand, this._whiteHand);
    ret += " " + Math.max(nextPly, 1);
    return ret;
  }
  /**
   * SFENで盤面を初期化します。
   * @param sfen
   */
  resetBySFEN(sfen) {
    if (!_Position.isValidSFEN(sfen)) {
      return false;
    }
    const sections = sfen.split(" ");
    if (sections[0] === "sfen") {
      sections.shift();
    }
    this._board.resetBySFEN(sections[0]);
    this._color = parseSFENColor(sections[1]);
    const hands = Hand.parseSFEN(sections[2]);
    this._blackHand = hands.black;
    this._whiteHand = hands.white;
    return true;
  }
  /**
   * 手番を設定します。
   * @param color
   */
  setColor(color) {
    this._color = color;
  }
  /**
   * 正しいSFEN形式の文字列かどうかを判定します。
   * @param sfen
   */
  static isValidSFEN(sfen) {
    const sections = sfen.split(" ");
    if ((sections.length === 5 || sections.length === 4) && sections[0] === "sfen") {
      sections.shift();
    }
    if (sections.length !== 4 && sections.length !== 3) {
      return false;
    }
    if (!Board.isValidSFEN(sections[0])) {
      return false;
    }
    if (!isValidSFENColor(sections[1])) {
      return false;
    }
    if (!Hand.isValidSFEN(sections[2])) {
      return false;
    }
    if (sections.length === 4 && !/[0-9]+/.test(sections[3])) {
      return false;
    }
    return true;
  }
  /**
   * SFEN形式の文字列から局面を生成します。
   */
  static newBySFEN(sfen) {
    const position2 = new _Position();
    return position2.resetBySFEN(sfen) ? position2 : null;
  }
  isMovable(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const { direction, distance, ok } = vectorToDirectionAndDistance(dx, dy);
    if (!ok) {
      return false;
    }
    const piece = this._board.at(from);
    if (!piece) {
      return false;
    }
    switch (resolveMoveType(piece, direction)) {
      default:
        return false;
      case MoveType.SHORT:
        return distance === 1;
      case MoveType.LONG: {
        const d = directionToDeltaMap[direction];
        for (let square2 = from.neighbor(d.x, d.y); square2.valid; square2 = square2.neighbor(d.x, d.y)) {
          if (square2.equals(to)) {
            return true;
          }
          if (this._board.at(square2)) {
            return false;
          }
        }
        return false;
      }
    }
  }
  /**
   * 別のオブジェクトからコピーします。
   * @param position
   */
  copyFrom(position2) {
    this._board.copyFrom(position2._board);
    this._color = position2.color;
    this._blackHand.copyFrom(position2._blackHand);
    this._whiteHand.copyFrom(position2._whiteHand);
  }
  /**
   * クローンを生成します。
   */
  clone() {
    const position2 = new _Position();
    position2.copyFrom(this);
    return position2;
  }
};
function countExistingPieces(position2) {
  const result = {
    pawn: 0,
    lance: 0,
    knight: 0,
    silver: 0,
    gold: 0,
    bishop: 0,
    rook: 0,
    king: 0,
    promPawn: 0,
    promLance: 0,
    promKnight: 0,
    promSilver: 0,
    horse: 0,
    dragon: 0
  };
  Square.all.forEach((square2) => {
    const piece = position2.board.at(square2);
    if (piece) {
      result[piece.type] += 1;
    }
  });
  position2.blackHand.forEach((pieceType, n) => {
    result[pieceType] += n;
  });
  position2.whiteHand.forEach((pieceType, n) => {
    result[pieceType] += n;
  });
  return result;
}
function countNotExistingPieces(position2) {
  const existed = countExistingPieces(position2);
  return {
    pawn: 18 - existed.pawn - existed.promPawn,
    lance: 4 - existed.lance - existed.promLance,
    knight: 4 - existed.knight - existed.promKnight,
    silver: 4 - existed.silver - existed.promSilver,
    gold: 4 - existed.gold,
    bishop: 2 - existed.bishop - existed.horse,
    rook: 2 - existed.rook - existed.dragon,
    king: 2 - existed.king,
    promPawn: 0,
    promLance: 0,
    promKnight: 0,
    promSilver: 0,
    horse: 0,
    dragon: 0
  };
}
var JishogiDeclarationRule;
(function(JishogiDeclarationRule2) {
  JishogiDeclarationRule2["GENERAL24"] = "general24";
  JishogiDeclarationRule2["GENERAL27"] = "general27";
})(JishogiDeclarationRule || (JishogiDeclarationRule = {}));
var JishogiDeclarationResult;
(function(JishogiDeclarationResult2) {
  JishogiDeclarationResult2["WIN"] = "win";
  JishogiDeclarationResult2["LOSE"] = "lose";
  JishogiDeclarationResult2["DRAW"] = "draw";
})(JishogiDeclarationResult || (JishogiDeclarationResult = {}));
function invadingPieces(board, color) {
  return board.listNonEmptySquares().filter((square2) => {
    if (!isPromotableRank(color, square2.rank)) {
      return false;
    }
    const piece = board.at(square2);
    return piece?.color === color && piece?.type !== PieceType.KING;
  }).map((square2) => board.at(square2));
}
function countJishogiDeclarationPoint(position2, color) {
  let point = 0;
  for (const piece of invadingPieces(position2.board, color)) {
    const type = piece.unpromoted().type;
    point += type === PieceType.BISHOP || type === PieceType.ROOK ? 5 : 1;
  }
  const hand = position2.hand(color);
  point += hand.count(PieceType.PAWN) + hand.count(PieceType.LANCE) + hand.count(PieceType.KNIGHT) + hand.count(PieceType.SILVER) + hand.count(PieceType.GOLD) + hand.count(PieceType.BISHOP) * 5 + hand.count(PieceType.ROOK) * 5;
  if (color === Color.WHITE) {
    const notExisting = countNotExistingPieces(position2);
    point += notExisting.pawn + notExisting.lance + notExisting.knight + notExisting.silver + notExisting.gold + notExisting.bishop * 5 + notExisting.rook * 5;
  }
  return point;
}
function judgeJishogiDeclaration(rule, position2, color) {
  if (position2.color !== color) {
    return JishogiDeclarationResult.LOSE;
  }
  const king = position2.board.findKing(color);
  if (!king || !isPromotableRank(color, king.rank)) {
    return JishogiDeclarationResult.LOSE;
  }
  if (position2.board.isChecked(color)) {
    return JishogiDeclarationResult.LOSE;
  }
  if (invadingPieces(position2.board, color).length < 10) {
    return JishogiDeclarationResult.LOSE;
  }
  const point = countJishogiDeclarationPoint(position2, color);
  if (rule === JishogiDeclarationRule.GENERAL24) {
    return point >= 31 ? JishogiDeclarationResult.WIN : point >= 24 ? JishogiDeclarationResult.DRAW : JishogiDeclarationResult.LOSE;
  }
  if (color === Color.BLACK) {
    return point >= 28 ? JishogiDeclarationResult.WIN : JishogiDeclarationResult.LOSE;
  } else {
    return point >= 27 ? JishogiDeclarationResult.WIN : JishogiDeclarationResult.LOSE;
  }
}

// node_modules/tsshogi/dist/esm/text.mjs
var stringToPieceTypeMap = {
  \u738B: PieceType.KING,
  \u7389: PieceType.KING,
  \u98DB: PieceType.ROOK,
  \u9F8D: PieceType.DRAGON,
  \u7ADC: PieceType.DRAGON,
  \u89D2: PieceType.BISHOP,
  \u99AC: PieceType.HORSE,
  \u91D1: PieceType.GOLD,
  \u9280: PieceType.SILVER,
  \u6210\u9280: PieceType.PROM_SILVER,
  \u5168: PieceType.PROM_SILVER,
  \u6842: PieceType.KNIGHT,
  \u6210\u6842: PieceType.PROM_KNIGHT,
  \u572D: PieceType.PROM_KNIGHT,
  \u9999: PieceType.LANCE,
  \u6210\u9999: PieceType.PROM_LANCE,
  \u674F: PieceType.PROM_LANCE,
  \u6B69: PieceType.PAWN,
  \u3068: PieceType.PROM_PAWN
};
var kanjiNumberStrings = [
  "\u4E00",
  "\u4E8C",
  "\u4E09",
  "\u56DB",
  "\u4E94",
  "\u516D",
  "\u4E03",
  "\u516B",
  "\u4E5D",
  "\u5341",
  "\u5341\u4E00",
  "\u5341\u4E8C",
  "\u5341\u4E09",
  "\u5341\u56DB",
  "\u5341\u4E94",
  "\u5341\u516D",
  "\u5341\u4E03",
  "\u5341\u516B"
];
var fileStrings = ["\uFF11", "\uFF12", "\uFF13", "\uFF14", "\uFF15", "\uFF16", "\uFF17", "\uFF18", "\uFF19"];
function fileToMultiByteChar(file) {
  return fileStrings[file - 1];
}
function rankToKanji(rank) {
  return kanjiNumberStrings[rank - 1];
}
var pieceTypeToStringForMoveMap = {
  king: "\u7389",
  rook: "\u98DB",
  dragon: "\u9F8D",
  bishop: "\u89D2",
  horse: "\u99AC",
  gold: "\u91D1",
  silver: "\u9280",
  promSilver: "\u6210\u9280",
  knight: "\u6842",
  promKnight: "\u6210\u6842",
  lance: "\u9999",
  promLance: "\u6210\u9999",
  pawn: "\u6B69",
  promPawn: "\u3068"
};
function pieceTypeToStringForMove(pieceType) {
  return pieceTypeToStringForMoveMap[pieceType];
}
var pieceTypeToStringForBoardMap = {
  king: "\u7389",
  rook: "\u98DB",
  dragon: "\u9F8D",
  bishop: "\u89D2",
  horse: "\u99AC",
  gold: "\u91D1",
  silver: "\u9280",
  promSilver: "\u5168",
  knight: "\u6842",
  promKnight: "\u572D",
  lance: "\u9999",
  promLance: "\u674F",
  pawn: "\u6B69",
  promPawn: "\u3068"
};
function pieceTypeToStringForBoard(pieceType) {
  return pieceTypeToStringForBoardMap[pieceType];
}
var specialMoveToDisplayStringMap = {
  [SpecialMoveType.START]: "\u958B\u59CB\u5C40\u9762",
  [SpecialMoveType.RESIGN]: "\u6295\u4E86",
  [SpecialMoveType.INTERRUPT]: "\u4E2D\u65AD",
  [SpecialMoveType.MAX_MOVES]: "\u6700\u5927\u624B\u6570",
  [SpecialMoveType.IMPASS]: "\u6301\u5C06\u68CB",
  [SpecialMoveType.DRAW]: "\u5F15\u304D\u5206\u3051",
  [SpecialMoveType.REPETITION_DRAW]: "\u5343\u65E5\u624B",
  [SpecialMoveType.MATE]: "\u8A70\u307F",
  [SpecialMoveType.NO_MATE]: "\u4E0D\u8A70",
  [SpecialMoveType.TIMEOUT]: "\u5207\u308C\u8CA0\u3051",
  [SpecialMoveType.FOUL_WIN]: "\u53CD\u5247\u52DD\u3061",
  [SpecialMoveType.FOUL_LOSE]: "\u53CD\u5247\u8CA0\u3051",
  [SpecialMoveType.ENTERING_OF_KING]: "\u5165\u7389",
  [SpecialMoveType.WIN_BY_DEFAULT]: "\u4E0D\u6226\u52DD",
  [SpecialMoveType.LOSE_BY_DEFAULT]: "\u4E0D\u6226\u6557",
  [SpecialMoveType.TRY]: "\u30C8\u30E9\u30A4"
};
function formatSpecialMove(move, color) {
  if (typeof move !== "string" && !isKnownSpecialMove(move)) {
    return move.name;
  }
  const moveType = typeof move === "string" ? move : move.type;
  if (color !== void 0) {
    if (moveType === SpecialMoveType.FOUL_LOSE) {
      return color === Color.BLACK ? "\u5148\u624B\u306E\u53CD\u5247\u8CA0\u3051" : "\u5F8C\u624B\u306E\u53CD\u5247\u8CA0\u3051";
    } else if (moveType === SpecialMoveType.FOUL_WIN) {
      return color === Color.BLACK ? "\u5F8C\u624B\u306E\u53CD\u5247\u8CA0\u3051" : "\u5148\u624B\u306E\u53CD\u5247\u8CA0\u3051";
    }
  }
  return specialMoveToDisplayStringMap[moveType];
}
function getDirectionModifier(move, position2) {
  const piece = new Piece(move.color, move.pieceType);
  const others = position2.listAttackersByPiece(move.to, piece).filter((square2) => {
    return !(move.from instanceof Square) || !square2.equals(move.from);
  });
  if (move.from instanceof Square) {
    let ret = "";
    let myDir = move.from.directionTo(move.to);
    myDir = move.color === Color.BLACK ? myDir : reverseDirection(myDir);
    const myVDir = directionToVDirection(myDir);
    const myHDir = directionToHDirection(myDir);
    const otherDirs = others.map((square2) => {
      const dir = square2.directionTo(move.to);
      return move.color === Color.BLACK ? dir : reverseDirection(dir);
    });
    const vDirections = otherDirs.filter((dir) => directionToHDirection(dir) == myHDir).map((dir) => directionToVDirection(dir));
    const hDirections = otherDirs.filter((dir) => directionToVDirection(dir) == myVDir).map((dir) => directionToHDirection(dir));
    let noVertical = false;
    if (hDirections.length) {
      if (move.pieceType === PieceType.HORSE || move.pieceType === PieceType.DRAGON) {
        if (myHDir === HDirection.LEFT || myHDir === HDirection.NONE && hDirections[0] === HDirection.RIGHT) {
          ret += "\u53F3";
        } else if (myHDir === HDirection.RIGHT || myHDir === HDirection.NONE && hDirections[0] === HDirection.LEFT) {
          ret += "\u5DE6";
        }
      } else {
        switch (myHDir) {
          case HDirection.LEFT:
            ret += "\u53F3";
            break;
          case HDirection.NONE:
            ret += "\u76F4";
            noVertical = true;
            break;
          case HDirection.RIGHT:
            ret += "\u5DE6";
            break;
        }
      }
    }
    if (!noVertical && (vDirections.length || !hDirections.length && others.length)) {
      switch (myVDir) {
        case VDirection.DOWN:
          ret += "\u5F15";
          break;
        case VDirection.NONE:
          ret += "\u5BC4";
          break;
        case VDirection.UP:
          ret += "\u4E0A";
          break;
      }
    }
    return ret;
  } else if (others.length) {
    return "\u6253";
  }
  return "";
}
function formatMove(position2, move, opt) {
  let ret = "";
  switch (move.color) {
    case Color.BLACK:
      ret += opt?.compatible ? "\u25B2" : "\u2617";
      break;
    case Color.WHITE:
      ret += opt?.compatible ? "\u25B3" : "\u2616";
      break;
  }
  if (opt?.lastMove && opt.lastMove.to.equals(move.to)) {
    ret += "\u540C\u3000";
  } else {
    ret += fileToMultiByteChar(move.to.file);
    ret += rankToKanji(move.to.rank);
  }
  ret += pieceTypeToStringForMove(move.pieceType);
  ret += getDirectionModifier(move, position2);
  if (move.from instanceof Square) {
    if (move.promote) {
      ret += "\u6210";
    } else if (move.from instanceof Square && isPromotable(move.pieceType) && (isPromotableRank(move.color, move.from.rank) || isPromotableRank(move.color, move.to.rank))) {
      ret += "\u4E0D\u6210";
    }
  }
  return ret;
}

// node_modules/tsshogi/dist/esm/record.mjs
var usenHandTable = {
  [PieceType.PAWN]: 81 + 10,
  [PieceType.LANCE]: 81 + 11,
  [PieceType.KNIGHT]: 81 + 12,
  [PieceType.SILVER]: 81 + 13,
  [PieceType.GOLD]: 81 + 9,
  [PieceType.BISHOP]: 81 + 14,
  [PieceType.ROOK]: 81 + 15,
  [PieceType.KING]: 81 + 8,
  [PieceType.PROM_PAWN]: 81 + 2,
  [PieceType.PROM_LANCE]: 81 + 3,
  [PieceType.PROM_KNIGHT]: 81 + 4,
  [PieceType.PROM_SILVER]: 81 + 5,
  [PieceType.HORSE]: 81 + 6,
  [PieceType.DRAGON]: 81 + 7
};
var usenHandReverseTable = {
  [81 + 10]: PieceType.PAWN,
  [81 + 11]: PieceType.LANCE,
  [81 + 12]: PieceType.KNIGHT,
  [81 + 13]: PieceType.SILVER,
  [81 + 9]: PieceType.GOLD,
  [81 + 14]: PieceType.BISHOP,
  [81 + 15]: PieceType.ROOK,
  [81 + 8]: PieceType.KING,
  [81 + 2]: PieceType.PROM_PAWN,
  [81 + 3]: PieceType.PROM_LANCE,
  [81 + 4]: PieceType.PROM_KNIGHT,
  [81 + 5]: PieceType.PROM_SILVER,
  [81 + 6]: PieceType.HORSE,
  [81 + 7]: PieceType.DRAGON
};
var RecordMetadataKey;
(function(RecordMetadataKey2) {
  RecordMetadataKey2["TITLE"] = "title";
  RecordMetadataKey2["BLACK_NAME"] = "blackName";
  RecordMetadataKey2["WHITE_NAME"] = "whiteName";
  RecordMetadataKey2["SHITATE_NAME"] = "shitateName";
  RecordMetadataKey2["UWATE_NAME"] = "uwateName";
  RecordMetadataKey2["BLACK_SHORT_NAME"] = "blackShortName";
  RecordMetadataKey2["WHITE_SHORT_NAME"] = "whiteShortName";
  RecordMetadataKey2["START_DATETIME"] = "startDatetime";
  RecordMetadataKey2["END_DATETIME"] = "endDatetime";
  RecordMetadataKey2["DATE"] = "date";
  RecordMetadataKey2["TOURNAMENT"] = "tournament";
  RecordMetadataKey2["STRATEGY"] = "strategy";
  RecordMetadataKey2["TIME_LIMIT"] = "timeLimit";
  RecordMetadataKey2["BLACK_TIME_LIMIT"] = "blackTimeLimit";
  RecordMetadataKey2["WHITE_TIME_LIMIT"] = "whiteTimeLimit";
  RecordMetadataKey2["BYOYOMI"] = "byoyomi";
  RecordMetadataKey2["TIME_SPENT"] = "timeSpent";
  RecordMetadataKey2["MAX_MOVES"] = "maxMoves";
  RecordMetadataKey2["JISHOGI"] = "jishogi";
  RecordMetadataKey2["PLACE"] = "place";
  RecordMetadataKey2["POSTED_ON"] = "postedOn";
  RecordMetadataKey2["NOTE"] = "note";
  RecordMetadataKey2["SCOREKEEPER"] = "scorekeeper";
  RecordMetadataKey2["OPUS_NO"] = "opusNo";
  RecordMetadataKey2["OPUS_NAME"] = "opusName";
  RecordMetadataKey2["AUTHOR"] = "author";
  RecordMetadataKey2["PUBLISHED_BY"] = "publishedBy";
  RecordMetadataKey2["PUBLISHED_AT"] = "publishedAt";
  RecordMetadataKey2["SOURCE"] = "source";
  RecordMetadataKey2["LENGTH"] = "length";
  RecordMetadataKey2["INTEGRITY"] = "integrity";
  RecordMetadataKey2["CATEGORY"] = "category";
  RecordMetadataKey2["AWARD"] = "award";
})(RecordMetadataKey || (RecordMetadataKey = {}));
var RecordMetadata = class {
  standard = /* @__PURE__ */ new Map();
  custom = /* @__PURE__ */ new Map();
  /**
   * 定義済みのメタデータのキーの一覧を取得します。
   */
  get standardMetadataKeys() {
    return this.standard.keys();
  }
  /**
   * 定義済みのメタデータを取得します。
   * @param key
   */
  getStandardMetadata(key3) {
    return this.standard.get(key3);
  }
  /**
   * 定義済みのメタデータを設定します。
   * @param key
   * @param value
   */
  setStandardMetadata(key3, value2) {
    if (value2) {
      this.standard.set(key3, value2);
    } else {
      this.standard.delete(key3);
    }
  }
  /**
   * カスタムメタデータのキーの一覧を取得します。
   */
  get customMetadataKeys() {
    return this.custom.keys();
  }
  /**
   * カスタムメタデータを取得します。
   * @param key
   */
  getCustomMetadata(key3) {
    return this.custom.get(key3);
  }
  /**
   * カスタムメタデータを設定します。
   * @param key
   * @param value
   */
  setCustomMetadata(key3, value2) {
    if (value2) {
      this.custom.set(key3, value2);
    } else {
      this.custom.delete(key3);
    }
  }
};
function copyNodeMetadata(source, target) {
  target.comment = source.comment;
  target.bookmark = source.bookmark;
  target.customData = source.customData;
  target.setElapsedMs(source.elapsedMs);
}
var NodeImpl = class _NodeImpl {
  ply;
  prev;
  branchIndex;
  activeBranch;
  nextColor;
  move;
  isCheck;
  displayText;
  sfen;
  next = null;
  branch = null;
  comment = "";
  customData;
  elapsedMs = 0;
  totalElapsedMs = 0;
  bookmark = "";
  constructor(ply, prev, branchIndex, activeBranch, nextColor, move, isCheck, displayText, sfen) {
    this.ply = ply;
    this.prev = prev;
    this.branchIndex = branchIndex;
    this.activeBranch = activeBranch;
    this.nextColor = nextColor;
    this.move = move;
    this.isCheck = isCheck;
    this.displayText = displayText;
    this.sfen = sfen;
  }
  get timeText() {
    const elapsed = millisecondsToMSS(this.elapsedMs);
    const totalElapsed = millisecondsToHHMMSS(this.totalElapsedMs);
    return `${elapsed} / ${totalElapsed}`;
  }
  get hasBranch() {
    return !!this.prev && !!this.prev.next && !!this.prev.next.branch;
  }
  get isFirstBranch() {
    return !this.prev || this.prev.next === this;
  }
  get isLastMove() {
    if (!this.next) {
      return true;
    }
    for (let p = this.next; p; p = p.branch) {
      if (p.move instanceof Move) {
        return false;
      }
    }
    return true;
  }
  updateTotalElapsedMs() {
    this.totalElapsedMs = this.elapsedMs;
    if (this.prev && this.prev.prev) {
      this.totalElapsedMs += this.prev.prev.totalElapsedMs;
    }
  }
  setElapsedMs(elapsedMs) {
    this.elapsedMs = elapsedMs;
    this.updateTotalElapsedMs();
    let p = this.next;
    const stack = [];
    while (p) {
      p.updateTotalElapsedMs();
      if (p.branch) {
        stack.push(p.branch);
      }
      if (p.next) {
        p = p.next;
      } else {
        p = stack.pop() || null;
      }
    }
  }
  static newRootEntry(position2) {
    return new _NodeImpl(
      0,
      // ply
      null,
      // prev
      0,
      // branchIndex
      true,
      // activeBranch
      position2.color,
      // color
      specialMove(SpecialMoveType.START),
      // move
      false,
      // isCheck
      "\u958B\u59CB\u5C40\u9762",
      // displayText
      position2.sfen
    );
  }
};
var Record = class _Record {
  metadata;
  _initialPosition;
  _position;
  _first;
  _current;
  repetitionCounts = {};
  repetitionStart = {};
  onChangePosition = () => {
  };
  onClear = () => {
  };
  onAddNode = () => {
  };
  onRemoveNode = () => {
  };
  constructor(position2) {
    this.metadata = new RecordMetadata();
    this._initialPosition = position2 ? position2.clone() : new Position();
    this._position = this.initialPosition.clone();
    this._first = NodeImpl.newRootEntry(this._initialPosition);
    this._current = this._first;
    this.incrementRepetition();
  }
  /**
   * 初期局面を返します。
   */
  get initialPosition() {
    return this._initialPosition;
  }
  /**
   * 現在の局面を返します。
   */
  get position() {
    return this._position;
  }
  /**
   * 初期局面のノードを返します。
   * このノードには必ず SpecialMoveType.START が設定されます。
   * first.next が1手目に該当します。
   */
  get first() {
    return this._first;
  }
  /**
   * 現在の局面のノードを返します。
   */
  get current() {
    return this._current;
  }
  /**
   * アクティブな経路の指し手の一覧を返します。
   */
  get moves() {
    const moves = this.movesBefore;
    for (let p = this._current.next; p; p = p.next) {
      while (!p.activeBranch) {
        p = p.branch;
      }
      moves.push(p);
    }
    return moves;
  }
  /**
   * 現在の局面までの指し手の一覧を返します。
   */
  get movesBefore() {
    return this._movesBefore;
  }
  get _movesBefore() {
    const moves = new Array();
    moves.unshift(this._current);
    for (let p = this._current.prev; p; p = p.prev) {
      moves.unshift(p);
    }
    return moves;
  }
  /**
   * アクティブな経路の総手数を返します。
   */
  get length() {
    let len = this._current.ply;
    for (let p = this._current.next; p; p = p.next) {
      while (!p.activeBranch) {
        p = p.branch;
      }
      len = p.ply;
    }
    return len;
  }
  /**
   * 最初の兄弟ノードを返します。
   */
  get branchBegin() {
    return this._current.prev ? this._current.prev.next : this._current;
  }
  /**
   * 指定した局面で棋譜を初期化します。
   * @param position
   */
  clear(position2) {
    this.metadata = new RecordMetadata();
    if (position2) {
      this._initialPosition = position2.clone();
    }
    this._position = this.initialPosition.clone();
    this._first = NodeImpl.newRootEntry(this._initialPosition);
    this._current = this._first;
    this.repetitionCounts = {};
    this.repetitionStart = {};
    this.incrementRepetition();
    this.onClear(this._initialPosition);
    this.onChangePosition();
  }
  /**
   * 1手前に戻ります。
   */
  goBack() {
    if (this._goBack()) {
      this.onChangePosition();
      return true;
    }
    return false;
  }
  _goBack() {
    if (this._current.prev) {
      if (this._current.move instanceof Move) {
        this.decrementRepetition();
        this._position.undoMove(this._current.move);
      }
      this._current = this._current.prev;
      return true;
    }
    return false;
  }
  /**
   * 1手先に進みます。
   */
  goForward() {
    if (this._goForward()) {
      this.onChangePosition();
      return true;
    }
    return false;
  }
  _goForward() {
    if (this._current.next) {
      this._current = this._current.next;
      while (!this._current.activeBranch) {
        this._current = this._current.branch;
      }
      if (this._current.move instanceof Move) {
        this._position.doMove(this._current.move, {
          ignoreValidation: true
        });
        this.incrementRepetition();
      }
      return true;
    }
    return false;
  }
  /**
   * アクティブな経路上で指定した手数まで移動します。
   * @param ply
   */
  goto(ply) {
    const orgPly = this._current.ply;
    this._goto(ply);
    if (orgPly !== this._current.ply) {
      this.onChangePosition();
    }
  }
  gotoNode(node2) {
    const variation2 = [];
    let first = node2;
    for (let p = node2; p.prev; p = p.prev) {
      variation2.unshift(p);
      first = p.prev;
    }
    if (this.first !== first) {
      return false;
    }
    const orgNode = this._current;
    this._goto(0);
    for (const p of variation2) {
      this._goForward();
      this._switchBranchByIndex(p.branchIndex);
    }
    if (orgNode !== this._current) {
      this.onChangePosition();
    }
    return true;
  }
  _goto(ply) {
    while (ply < this._current.ply) {
      if (!this._goBack()) {
        break;
      }
    }
    while (ply > this._current.ply) {
      if (!this._goForward()) {
        break;
      }
    }
  }
  /**
   * 全ての分岐選択を初期化して最初のノードをアクティブにします。
   */
  resetAllBranchSelection() {
    let confluence = this._current;
    for (let node2 = this._current; node2.prev; node2 = node2.prev) {
      if (!node2.isFirstBranch) {
        confluence = node2.prev;
      }
    }
    this._forEach((node2) => {
      node2.activeBranch = node2.isFirstBranch;
    });
    if (this._current !== confluence) {
      while (this._current !== confluence) {
        this._goBack();
      }
      this.onChangePosition();
    }
  }
  /**
   * インデクスを指定して兄弟ノードを選択します。
   * @param index
   */
  switchBranchByIndex(index2) {
    if (this.current.branchIndex === index2) {
      return true;
    }
    if (!this._switchBranchByIndex(index2)) {
      return false;
    }
    this.onChangePosition();
    return true;
  }
  _switchBranchByIndex(index2) {
    if (this.current.branchIndex === index2) {
      return true;
    }
    if (!this._current.prev) {
      return false;
    }
    let ok = false;
    for (let p = this._current.prev.next; p; p = p.branch) {
      if (p.branchIndex === index2) {
        p.activeBranch = true;
        if (this._current.move instanceof Move) {
          this.decrementRepetition();
          this._position.undoMove(this._current.move);
        }
        this._current = p;
        if (this._current.move instanceof Move) {
          this._position.doMove(this._current.move, {
            ignoreValidation: true
          });
          this.incrementRepetition();
        }
        ok = true;
      } else {
        p.activeBranch = false;
      }
    }
    if (!ok) {
      this._current.activeBranch = true;
    }
    return ok;
  }
  /**
   * 指し手を追加して1手先に進みます。
   * 現在のノードが特殊な指し手(ex. 投了)の場合は前のノードに戻ってから追加します。
   * 既に同じ指し手が存在する場合はそのノードへ移動します。
   */
  append(move, opt) {
    if (this._append(move, opt)) {
      this.onChangePosition();
      return true;
    }
    return false;
  }
  _append(move, opt) {
    if (typeof move === "string") {
      move = specialMove(move);
    }
    const lastMove = this.current.move instanceof Move ? this.current.move : void 0;
    const displayText = move instanceof Move ? formatMove(this.position, move, { lastMove }) : formatSpecialMove(move, this.current.nextColor);
    let isCheck = false;
    if (move instanceof Move) {
      if (!this._position.doMove(move, opt)) {
        return false;
      }
      isCheck = this.position.checked;
    }
    if (this._current !== this.first && !(this._current.move instanceof Move)) {
      this._goBack();
    }
    if (move instanceof Move) {
      this.incrementRepetition(this._current.ply + 1);
    }
    if (!this._current.next) {
      this._current.next = new NodeImpl(
        this._current.ply + 1,
        // number
        this._current,
        // prev
        0,
        // branchIndex
        true,
        // activeBranch
        this.position.color,
        // nextColor
        move,
        isCheck,
        displayText,
        this.position.sfen
      );
      this._current = this._current.next;
      this._current.setElapsedMs(0);
      this.onAddNode(this._current);
      return true;
    }
    let p;
    for (p = this._current.next; p; p = p.branch) {
      p.activeBranch = false;
    }
    let lastBranch = this._current.next;
    for (p = this._current.next; p; p = p.branch) {
      if (areSameMoves(move, p.move)) {
        this._current = p;
        this._current.activeBranch = true;
        return true;
      }
      lastBranch = p;
    }
    this._current = new NodeImpl(
      this._current.ply + 1,
      // number
      this._current,
      // prev
      lastBranch.branchIndex + 1,
      // branchIndex
      true,
      // activeBranch
      this.position.color,
      // nextColor
      move,
      isCheck,
      displayText,
      this.position.sfen
    );
    this._current.setElapsedMs(0);
    lastBranch.branch = this._current;
    this.onAddNode(this._current);
    return true;
  }
  /**
   * 次の兄弟ノードと順序を入れ替えます。
   */
  swapWithNextBranch() {
    if (!this._current.branch) {
      return false;
    }
    return _Record.swapWithPreviousBranch(this._current.branch);
  }
  /**
   * 前の兄弟ノードと順序を入れ替えます。
   */
  swapWithPreviousBranch() {
    return _Record.swapWithPreviousBranch(this._current);
  }
  static swapWithPreviousBranch(target) {
    const prev = target.prev;
    if (!prev || !prev.next || prev.next == target) {
      return false;
    }
    if (prev.next.branch === target) {
      const pair = prev.next;
      pair.branch = target.branch;
      target.branch = pair;
      prev.next = target;
      [target.branchIndex, pair.branchIndex] = [pair.branchIndex, target.branchIndex];
      return true;
    }
    for (let p = prev.next; p.branch; p = p.branch) {
      if (p.branch.branch === target) {
        const pair = p.branch;
        pair.branch = target.branch;
        target.branch = pair;
        p.branch = target;
        [target.branchIndex, pair.branchIndex] = [pair.branchIndex, target.branchIndex];
        return true;
      }
    }
    return false;
  }
  /**
   * 現在の指し手を削除します。
   */
  removeCurrentMove() {
    const target = this._current;
    if (!this.goBack()) {
      return this.removeNextMove();
    }
    this.onRemoveSubTree(target);
    if (this._current.next === target) {
      this._current.next = target.branch;
    } else {
      for (let p = this._current.next; p; p = p.branch) {
        if (p.branch === target) {
          p.branch = target.branch;
          break;
        }
      }
    }
    let branchIndex = 0;
    for (let p = this._current.next; p; p = p.branch) {
      p.branchIndex = branchIndex;
      branchIndex += 1;
    }
    if (this._current.next) {
      this._current.next.activeBranch = true;
    }
    this.onChangePosition();
    return true;
  }
  /**
   * 後続の手を全て削除します。
   */
  removeNextMove() {
    if (this._current.next) {
      for (let p = this.current.next; p; p = p.branch) {
        this.onRemoveSubTree(p);
      }
      this._current.next = null;
      return true;
    }
    return false;
  }
  onRemoveSubTree(root) {
    let p = root;
    while (p) {
      if (p.next) {
        p = p.next;
        continue;
      }
      this.onRemoveNode(p);
      if (p === root) {
        return;
      }
      while (!p.branch) {
        if (!p.prev) {
          return;
        }
        p = p.prev;
        this.onRemoveNode(p);
        if (p === root) {
          return;
        }
      }
      p = p.branch;
    }
  }
  /**
   * 棋譜をマージします。
   * 経過時間やコメント、しおりが両方にある場合は自分の側を優先します。
   * 初期局面が異なる場合はマージできません。
   * @param record
   */
  merge(record2) {
    if (this.initialPosition.sfen !== record2.initialPosition.sfen) {
      return false;
    }
    const path2 = this.movesBefore;
    this._goto(0);
    this.mergeIntoCurrentPosition(record2);
    for (let i = 1; i < path2.length; i++) {
      this._append(path2[i].move, { ignoreValidation: true });
    }
    return true;
  }
  /**
   * 棋譜を現在の局面からのサブツリーとしてマージします。
   * 経過時間やコメント、しおりが両方にある場合は自分の側を優先します。
   * 開始局面が一致していなくてもマージできますが、指し手が挿入不能な場合その子ノードは無視されます。
   * @param record
   */
  mergeIntoCurrentPosition(record2, option) {
    const begin = this._current.ply;
    let errorPly = null;
    let successCount = 0;
    let skipCount = 0;
    record2.forEach((node2) => {
      if (node2.ply === 0) {
        return;
      }
      const ply = begin + node2.ply - 1;
      if (errorPly !== null && ply > errorPly) {
        skipCount++;
        return;
      }
      this._goto(ply);
      if (!this._append(node2.move, option)) {
        errorPly = ply;
        skipCount++;
        return;
      }
      errorPly = null;
      successCount++;
      if (node2.elapsedMs && !this.current.elapsedMs) {
        this.current.setElapsedMs(node2.elapsedMs);
      }
      if (node2.comment && !this.current.comment) {
        this.current.comment = node2.comment;
      }
      if (node2.bookmark && !this.current.bookmark) {
        this.current.bookmark = node2.bookmark;
      }
      if (node2.customData && !this.current.customData) {
        this.current.customData = node2.customData;
      }
    });
    this._goto(begin);
    return { successCount, skipCount };
  }
  /**
   * 指定したしおりがある局面まで移動します。
   * @param bookmark
   */
  jumpToBookmark(bookmark) {
    if (this._current.bookmark === bookmark) {
      return true;
    }
    const node2 = this.find((node3) => node3.bookmark === bookmark);
    if (!node2) {
      return false;
    }
    const route2 = [];
    for (let p = node2; p; p = p.prev) {
      route2[p.ply] = p;
    }
    while (this._current !== route2[this._current.ply]) {
      this.goBack();
    }
    while (route2.length > this._current.ply + 1) {
      this.append(route2[this._current.ply + 1].move);
    }
    this.onChangePosition();
    return true;
  }
  incrementRepetition(ply) {
    const sfen = this.position.sfen;
    if (this.repetitionCounts[sfen]) {
      this.repetitionCounts[sfen] += 1;
    } else {
      this.repetitionCounts[sfen] = 1;
      this.repetitionStart[sfen] = ply ?? this.current.ply;
    }
  }
  decrementRepetition() {
    const sfen = this.position.sfen;
    this.repetitionCounts[sfen] -= 1;
    if (this.repetitionCounts[sfen] === 0) {
      delete this.repetitionCounts[sfen];
      delete this.repetitionStart[sfen];
    }
  }
  /**
   * 千日手かどうかを判定します。
   * 現在の局面が4回目以上の同一局面である場合に true を返します。
   */
  get repetition() {
    return this.repetitionCounts[this.position.sfen] >= 4;
  }
  /**
   * 現在の局面まで(Record.current着手後を含む)に指定された局面が何回現れたかを返します。
   * @param position
   */
  getRepetitionCount(position2) {
    return this.repetitionCounts[position2.sfen] || 0;
  }
  /**
   * 連続王手の千日手かどうかを判定します。
   * 現在の局面が4回目以上の同一局面であり、かつ同一局面が最初に出現したときから一方の王手が連続している場合に true を返します。
   */
  get perpetualCheck() {
    if (!this.repetition) {
      return null;
    }
    const sfen = this.position.sfen;
    const since = this.repetitionStart[sfen];
    let black = true;
    let white = true;
    let color = this.position.color;
    for (let p = this.current; p && p.ply >= since; p = p.prev) {
      color = reverseColor(color);
      if (p.isCheck) {
        continue;
      }
      if (color === Color.BLACK) {
        black = false;
      } else {
        white = false;
      }
    }
    return black ? Color.BLACK : white ? Color.WHITE : null;
  }
  /**
   * getUSI をオプション無しで呼び出した場合と同じ値を返します。
   */
  get usi() {
    return this.getUSI();
  }
  /**
   * USI形式の文字列を返します。
   * @param opts
   */
  getUSI(opts) {
    const sfen = this.initialPosition.sfen;
    const useStartpos = opts?.startpos !== false && sfen === InitialPositionSFEN.STANDARD;
    const position2 = "position " + (useStartpos ? "startpos" : "sfen " + this.initialPosition.sfen);
    const moves = [];
    for (let p = this.first; ; p = p.next) {
      while (!p.activeBranch) {
        p = p.branch;
      }
      if (p.move instanceof Move) {
        moves.push(p.move.usi);
      } else if (opts?.resign && p.move.type === SpecialMoveType.RESIGN) {
        moves.push("resign");
      } else if (opts?.repDraw && p.move.type === SpecialMoveType.REPETITION_DRAW) {
        moves.push("rep_draw");
      } else if (opts?.draw && p.move.type === SpecialMoveType.DRAW) {
        moves.push("draw");
      } else if (opts?.timeout && p.move.type === SpecialMoveType.TIMEOUT) {
        moves.push("timeout");
      } else if (opts?.break && p.move.type === SpecialMoveType.INTERRUPT) {
        moves.push("break");
      } else if (opts?.win && p.move.type === SpecialMoveType.ENTERING_OF_KING) {
        moves.push("win");
      }
      if (!p.next || !opts?.allMoves && p === this.current) {
        break;
      }
    }
    if (moves.length === 0) {
      return position2;
    }
    return [position2, "moves"].concat(moves).join(" ");
  }
  /**
   * 現在の局面のSFEN形式の文字列を返します。
   */
  get sfen() {
    return this.position.getSFEN(this._current.ply + 1);
  }
  /**
   * USEN (Url Safe sfen-Extended Notation) 形式の文字列を返します。
   * https://www.slideshare.net/slideshow/scalajs-web/92707205#15
   * @returns [usen, branchIndex]
   */
  get usen() {
    const sfen = this.initialPosition.sfen;
    let usen = sfen === InitialPositionSFEN.STANDARD ? "" : sfen.replace(/ 1$/, "").replace(/\//g, "_").replace(/ /g, ".").replace(/\+/g, "z");
    let moves = "0.";
    let special = "";
    let lastPly = 0;
    let bi = 0;
    let branchIndex = 0;
    this.forEach((node2) => {
      if (node2.ply === 0) {
        return;
      }
      const move = node2.move;
      if (lastPly + 1 !== node2.ply) {
        usen += `~${moves}.${special}`;
        moves = `${node2.ply - 1}.`;
        bi++;
      }
      if (this.current === node2) {
        branchIndex = bi;
      }
      if (!(move instanceof Move)) {
        switch (move.type) {
          case SpecialMoveType.RESIGN:
            special = "r";
            break;
          case SpecialMoveType.TIMEOUT:
            special = "t";
            break;
          case SpecialMoveType.MAX_MOVES:
          case SpecialMoveType.IMPASS:
          case SpecialMoveType.DRAW:
            special = "j";
            break;
          default:
            special = "p";
            break;
        }
        return;
      }
      const from = move.from instanceof Square ? (move.from.rank - 1) * 9 + (move.from.file - 1) : usenHandTable[move.from];
      const to = (move.to.rank - 1) * 9 + (move.to.file - 1);
      const m = (from * 81 + to) * 2 + (move.promote ? 1 : 0);
      moves += m.toString(36).padStart(3, "0");
      lastPly = node2.ply;
    });
    usen += `~${moves}.${special}`;
    return [usen, branchIndex];
  }
  /**
   * しおりの一覧を返します。
   */
  get bookmarks() {
    const bookmarks = [];
    const existed = {};
    this.forEach((node2) => {
      if (node2.bookmark && !existed[node2.bookmark]) {
        bookmarks.push(node2.bookmark);
        existed[node2.bookmark] = true;
      }
    });
    return bookmarks;
  }
  // 深さ優先で全てのノードを訪問します。
  forEach(handler) {
    this._forEach(handler);
  }
  _forEach(handler) {
    this.find((node2) => {
      handler(node2);
      return false;
    });
  }
  find(handler) {
    let p = this._first;
    while (true) {
      if (handler(p)) {
        return p;
      }
      if (p.next) {
        p = p.next;
        continue;
      }
      while (!p.branch) {
        if (!p.prev) {
          return null;
        }
        p = p.prev;
      }
      p = p.branch;
    }
  }
  getSubtree() {
    const subtree = new _Record(this.position);
    for (const key3 of Object.values(RecordMetadataKey)) {
      const value2 = this.metadata.getStandardMetadata(key3);
      if (value2) {
        subtree.metadata.setStandardMetadata(key3, value2);
      }
    }
    for (const key3 of this.metadata.customMetadataKeys) {
      const value2 = this.metadata.getCustomMetadata(key3);
      if (value2) {
        subtree.metadata.setCustomMetadata(key3, value2);
      }
    }
    let p = this.current;
    copyNodeMetadata(p, subtree.current);
    if (!p.next) {
      return subtree;
    }
    p = p.next;
    while (true) {
      subtree.append(p.move, { ignoreValidation: true });
      copyNodeMetadata(p, subtree.current);
      if (p.next) {
        p = p.next;
        continue;
      }
      while (!p.branch) {
        if (!p.prev || p.prev === this.current) {
          subtree.goto(0);
          return subtree;
        }
        subtree.goBack();
        p = p.prev;
      }
      subtree.goBack();
      p = p.branch;
    }
  }
  on(event, handler) {
    switch (event) {
      case "changePosition":
        this.onChangePosition = handler;
        break;
      case "clear":
        this.onClear = handler;
        break;
      case "addNode":
        this.onAddNode = handler;
        break;
      case "removeNode":
        this.onRemoveNode = handler;
        break;
    }
  }
  /**
   * USI形式の文字列から棋譜を読み込みます。
   * @param data
   */
  static newByUSI(data) {
    const positionStartpos = "position startpos";
    const startpos = "startpos";
    const prefixPositionStartpos = "position startpos ";
    const prefixPositionSFEN = "position sfen ";
    const prefixStartpos = "startpos ";
    const prefixSFEN = "sfen ";
    const prefixMoves = "moves ";
    if (data === positionStartpos || data === startpos) {
      return new _Record();
    } else if (data.startsWith(prefixPositionStartpos)) {
      return _Record.newByUSIFromMoves(data.slice(prefixPositionStartpos.length));
    } else if (data.startsWith(prefixPositionSFEN)) {
      return _Record.newByUSIFromSFEN(data.slice(prefixPositionSFEN.length));
    } else if (data.startsWith(prefixStartpos)) {
      return _Record.newByUSIFromMoves(data.slice(prefixStartpos.length));
    } else if (data.startsWith(prefixSFEN)) {
      return _Record.newByUSIFromSFEN(data.slice(prefixSFEN.length));
    } else if (data.startsWith(prefixMoves)) {
      return _Record.newByUSIFromMoves(data);
    } else {
      return new InvalidUSIError(data);
    }
  }
  static newByUSIFromSFEN(data) {
    const sections = data.split(" ");
    if (sections.length < 3) {
      return new InvalidUSIError(data);
    }
    const movesIndex = sections.length === 3 || sections[3] === "moves" ? 3 : 4;
    const position2 = Position.newBySFEN(sections.slice(0, movesIndex).join(" "));
    if (!position2) {
      return new InvalidUSIError(data);
    }
    return _Record.newByUSIFromMoves(sections.slice(movesIndex).join(" "), position2);
  }
  static newByUSIFromMoves(data, position2) {
    const record2 = new _Record(position2);
    if (data.length === 0) {
      return record2;
    }
    const sections = data.split(" ");
    if (sections[0] !== "moves") {
      return new InvalidUSIError(data);
    }
    for (let i = 1; i < sections.length; i++) {
      if (sections[i] === "resign") {
        record2.append(SpecialMoveType.RESIGN);
        break;
      } else if (sections[i] === "rep_draw") {
        record2.append(SpecialMoveType.REPETITION_DRAW);
        break;
      } else if (sections[i] === "draw") {
        record2.append(SpecialMoveType.DRAW);
        break;
      } else if (sections[i] === "timeout") {
        record2.append(SpecialMoveType.TIMEOUT);
        break;
      } else if (sections[i] === "break") {
        record2.append(SpecialMoveType.INTERRUPT);
        break;
      } else if (sections[i] === "win") {
        record2.append(SpecialMoveType.ENTERING_OF_KING);
        break;
      }
      const parsed = parseUSIMove(sections[i]);
      if (!parsed) {
        break;
      }
      let move = record2.position.createMove(parsed.from, parsed.to);
      if (!move) {
        return new InvalidMoveError(sections[i]);
      }
      if (parsed.promote) {
        move = move.withPromote();
      }
      record2.append(move, { ignoreValidation: true });
    }
    return record2;
  }
  /**
   * USEN (Url Safe sfen-Extended Notation) 形式の文字列から棋譜を読み込みます。
   * https://www.slideshare.net/slideshow/scalajs-web/92707205#15
   */
  static newByUSEN(usen, branchIndex, ply) {
    const sections = usen.split("~");
    if (sections.length < 2) {
      return new Error("USEN must have at least 2 sections.");
    }
    const sfen = sections[0].replace(/_/g, "/").replace(/\./g, " ").replace(/z/g, "+");
    const position2 = sfen === "" ? new Position() : Position.newBySFEN(sfen + " 1");
    if (!position2) {
      return new Error("Invalid SFEN in USEN.");
    }
    const record2 = new _Record(position2);
    let activeNode = record2.first;
    for (let si = 1; si < sections.length; si++) {
      const [n, moves, special] = sections[si].split(".");
      if (!/[0-9]+/.test(n)) {
        return new Error("Invalid USEN ply format.");
      }
      record2.goto(parseInt(n));
      for (let i = 0; i < moves.length; i += 3) {
        const m = parseInt(moves.slice(i, i + 3), 36);
        const f = Math.floor(m / 162);
        const from = f < 81 ? new Square(f % 9 + 1, Math.floor(f / 9) + 1) : usenHandReverseTable[f];
        const t = Math.floor(m % 162 / 2);
        const to = new Square(t % 9 + 1, Math.floor(t / 9) + 1);
        const promote = m % 2 === 1;
        const move = record2.position.createMove(from, to);
        if (!move) {
          return new Error("Invalid move in USEN.");
        }
        record2.append(promote ? move.withPromote() : move, { ignoreValidation: true });
        if (si - 1 === branchIndex && record2.current.ply === ply) {
          activeNode = record2.current;
        }
      }
      if (special === "r") {
        record2.append(specialMove(SpecialMoveType.RESIGN));
      } else if (special === "t") {
        record2.append(specialMove(SpecialMoveType.TIMEOUT));
      } else if (special === "j") {
        record2.append(specialMove(SpecialMoveType.IMPASS));
      } else if (special === "p") {
        record2.append(specialMove(SpecialMoveType.INTERRUPT));
      }
      if (si - 1 === branchIndex && record2.current.ply === ply) {
        activeNode = record2.current;
      }
    }
    if (activeNode === record2.first) {
      record2.goto(0);
    } else {
      const route2 = [];
      for (let p = activeNode; p; p = p.prev) {
        route2[p.ply] = p;
      }
      while (record2._current !== route2[record2._current.ply]) {
        record2.goBack();
      }
      while (route2.length > record2._current.ply + 1) {
        record2.append(route2[record2._current.ply + 1].move);
      }
    }
    return record2;
  }
};

// node_modules/tsshogi/dist/esm/kakinoki.mjs
var KakinokiFormatType;
(function(KakinokiFormatType2) {
  KakinokiFormatType2["KIF"] = "KIF";
  KakinokiFormatType2["KI2"] = "KI2";
})(KakinokiFormatType || (KakinokiFormatType = {}));
var metadataKeyMap = {
  \u5148\u624B: RecordMetadataKey.BLACK_NAME,
  \u5F8C\u624B: RecordMetadataKey.WHITE_NAME,
  \u4E0B\u624B: RecordMetadataKey.SHITATE_NAME,
  \u4E0A\u624B: RecordMetadataKey.UWATE_NAME,
  \u958B\u59CB\u65E5\u6642: RecordMetadataKey.START_DATETIME,
  \u7D42\u4E86\u65E5\u6642: RecordMetadataKey.END_DATETIME,
  \u5BFE\u5C40\u65E5: RecordMetadataKey.DATE,
  \u68CB\u6226: RecordMetadataKey.TOURNAMENT,
  \u6226\u578B: RecordMetadataKey.STRATEGY,
  \u8868\u984C: RecordMetadataKey.TITLE,
  \u6301\u3061\u6642\u9593: RecordMetadataKey.TIME_LIMIT,
  \u79D2\u8AAD\u307F: RecordMetadataKey.BYOYOMI,
  \u6D88\u8CBB\u6642\u9593: RecordMetadataKey.TIME_SPENT,
  \u5834\u6240: RecordMetadataKey.PLACE,
  \u63B2\u8F09: RecordMetadataKey.POSTED_ON,
  \u5099\u8003: RecordMetadataKey.NOTE,
  \u5148\u624B\u7701\u7565\u540D: RecordMetadataKey.BLACK_SHORT_NAME,
  \u5F8C\u624B\u7701\u7565\u540D: RecordMetadataKey.WHITE_SHORT_NAME,
  \u8A18\u9332\u4FC2: RecordMetadataKey.SCOREKEEPER,
  \u4F5C\u54C1\u756A\u53F7: RecordMetadataKey.OPUS_NO,
  \u4F5C\u54C1\u540D: RecordMetadataKey.OPUS_NAME,
  \u4F5C\u8005: RecordMetadataKey.AUTHOR,
  \u767A\u8868\u8A8C: RecordMetadataKey.PUBLISHED_BY,
  \u767A\u8868\u5E74\u6708: RecordMetadataKey.PUBLISHED_AT,
  \u51FA\u5178: RecordMetadataKey.SOURCE,
  \u624B\u6570: RecordMetadataKey.LENGTH,
  \u5B8C\u5168\u6027: RecordMetadataKey.INTEGRITY,
  \u5206\u985E: RecordMetadataKey.CATEGORY,
  \u53D7\u8CDE: RecordMetadataKey.AWARD,
  // CSA 形式で規定されている項目
  \u5148\u624B\u6301\u3061\u6642\u9593: RecordMetadataKey.BLACK_TIME_LIMIT,
  \u5F8C\u624B\u6301\u3061\u6642\u9593: RecordMetadataKey.WHITE_TIME_LIMIT,
  \u6700\u5927\u624B\u6570: RecordMetadataKey.MAX_MOVES,
  \u6301\u5C06\u68CB: RecordMetadataKey.JISHOGI
};
var metadataNameMap = {
  [RecordMetadataKey.BLACK_NAME]: "\u5148\u624B",
  [RecordMetadataKey.WHITE_NAME]: "\u5F8C\u624B",
  [RecordMetadataKey.SHITATE_NAME]: "\u4E0B\u624B",
  [RecordMetadataKey.UWATE_NAME]: "\u4E0A\u624B",
  [RecordMetadataKey.START_DATETIME]: "\u958B\u59CB\u65E5\u6642",
  [RecordMetadataKey.END_DATETIME]: "\u7D42\u4E86\u65E5\u6642",
  [RecordMetadataKey.DATE]: "\u5BFE\u5C40\u65E5",
  [RecordMetadataKey.TOURNAMENT]: "\u68CB\u6226",
  [RecordMetadataKey.STRATEGY]: "\u6226\u578B",
  [RecordMetadataKey.TITLE]: "\u8868\u984C",
  [RecordMetadataKey.TIME_LIMIT]: "\u6301\u3061\u6642\u9593",
  [RecordMetadataKey.BYOYOMI]: "\u79D2\u8AAD\u307F",
  [RecordMetadataKey.TIME_SPENT]: "\u6D88\u8CBB\u6642\u9593",
  [RecordMetadataKey.PLACE]: "\u5834\u6240",
  [RecordMetadataKey.POSTED_ON]: "\u63B2\u8F09",
  [RecordMetadataKey.NOTE]: "\u5099\u8003",
  [RecordMetadataKey.BLACK_SHORT_NAME]: "\u5148\u624B\u7701\u7565\u540D",
  [RecordMetadataKey.WHITE_SHORT_NAME]: "\u5F8C\u624B\u7701\u7565\u540D",
  [RecordMetadataKey.SCOREKEEPER]: "\u8A18\u9332\u4FC2",
  [RecordMetadataKey.OPUS_NO]: "\u4F5C\u54C1\u756A\u53F7",
  [RecordMetadataKey.OPUS_NAME]: "\u4F5C\u54C1\u540D",
  [RecordMetadataKey.AUTHOR]: "\u4F5C\u8005",
  [RecordMetadataKey.PUBLISHED_BY]: "\u767A\u8868\u8A8C",
  [RecordMetadataKey.PUBLISHED_AT]: "\u767A\u8868\u5E74\u6708",
  [RecordMetadataKey.SOURCE]: "\u51FA\u5178",
  [RecordMetadataKey.LENGTH]: "\u624B\u6570",
  [RecordMetadataKey.INTEGRITY]: "\u5B8C\u5168\u6027",
  [RecordMetadataKey.CATEGORY]: "\u5206\u985E",
  [RecordMetadataKey.AWARD]: "\u53D7\u8CDE",
  // CSA 形式で規定されている項目
  [RecordMetadataKey.BLACK_TIME_LIMIT]: "\u5148\u624B\u6301\u3061\u6642\u9593",
  [RecordMetadataKey.WHITE_TIME_LIMIT]: "\u5F8C\u624B\u6301\u3061\u6642\u9593",
  [RecordMetadataKey.MAX_MOVES]: "\u6700\u5927\u624B\u6570",
  [RecordMetadataKey.JISHOGI]: "\u6301\u5C06\u68CB"
};
var LineType;
(function(LineType3) {
  LineType3[LineType3["PROGRAM_COMMENT"] = 0] = "PROGRAM_COMMENT";
  LineType3[LineType3["METADATA"] = 1] = "METADATA";
  LineType3[LineType3["HANDICAP"] = 2] = "HANDICAP";
  LineType3[LineType3["BLACK_HAND"] = 3] = "BLACK_HAND";
  LineType3[LineType3["WHITE_HAND"] = 4] = "WHITE_HAND";
  LineType3[LineType3["BOARD"] = 5] = "BOARD";
  LineType3[LineType3["BLACK_TURN"] = 6] = "BLACK_TURN";
  LineType3[LineType3["WHITE_TURN"] = 7] = "WHITE_TURN";
  LineType3[LineType3["MOVE"] = 8] = "MOVE";
  LineType3[LineType3["MOVE2"] = 9] = "MOVE2";
  LineType3[LineType3["BRANCH"] = 10] = "BRANCH";
  LineType3[LineType3["COMMENT"] = 11] = "COMMENT";
  LineType3[LineType3["BOOKMARK"] = 12] = "BOOKMARK";
  LineType3[LineType3["END_OF_GAME"] = 13] = "END_OF_GAME";
  LineType3[LineType3["UNKNOWN"] = 14] = "UNKNOWN";
})(LineType || (LineType = {}));
var linePatterns = [
  {
    prefix: /^#/,
    type: LineType.PROGRAM_COMMENT,
    removePrefix: false,
    isPosition: false
  },
  {
    prefix: /^手合割[：:]/,
    type: LineType.HANDICAP,
    removePrefix: true,
    isPosition: true
  },
  {
    prefix: /^(先|下)手の持駒[：:]/,
    type: LineType.BLACK_HAND,
    removePrefix: true,
    isPosition: true
  },
  {
    prefix: /^(後|上)手の持駒[：:]/,
    type: LineType.WHITE_HAND,
    removePrefix: true,
    isPosition: true
  },
  {
    prefix: /^\|/,
    type: LineType.BOARD,
    removePrefix: false,
    isPosition: true
  },
  {
    prefix: /^(先|下)手番/,
    type: LineType.BLACK_TURN,
    removePrefix: false,
    isPosition: true
  },
  {
    prefix: /^(後|上)手番/,
    type: LineType.WHITE_TURN,
    removePrefix: false,
    isPosition: true
  },
  {
    prefix: /^ *[0-9]+ +/,
    type: LineType.MOVE,
    removePrefix: false,
    isPosition: false
  },
  {
    prefix: /^[ \u3000]*[▲△▼▽☗☖]/,
    type: LineType.MOVE2,
    removePrefix: false,
    isPosition: false
  },
  {
    prefix: /^[ \u3000]*変化[：:][ \u3000]*/,
    type: LineType.BRANCH,
    removePrefix: true,
    isPosition: false
  },
  {
    prefix: /^\*/,
    type: LineType.COMMENT,
    removePrefix: true,
    isPosition: false
  },
  {
    prefix: /^&/,
    type: LineType.BOOKMARK,
    removePrefix: true,
    isPosition: false
  },
  {
    prefix: /^まで、?([0-9]+手で)?/,
    type: LineType.END_OF_GAME,
    removePrefix: true,
    isPosition: false
  }
];
var stringToSpecialMoveType = {
  \u4E2D\u65AD: SpecialMoveType.INTERRUPT,
  \u6295\u4E86: SpecialMoveType.RESIGN,
  \u6301\u5C06\u68CB: SpecialMoveType.IMPASS,
  \u5343\u65E5\u624B: SpecialMoveType.REPETITION_DRAW,
  \u8A70\u307F: SpecialMoveType.MATE,
  \u8A70: SpecialMoveType.MATE,
  \u4E0D\u8A70: SpecialMoveType.NO_MATE,
  \u5207\u308C\u8CA0\u3051: SpecialMoveType.TIMEOUT,
  \u53CD\u5247\u52DD\u3061: SpecialMoveType.FOUL_WIN,
  \u53CD\u5247\u8CA0\u3051: SpecialMoveType.FOUL_LOSE,
  \u5165\u7389\u52DD\u3061: SpecialMoveType.ENTERING_OF_KING,
  \u4E0D\u6226\u52DD: SpecialMoveType.WIN_BY_DEFAULT,
  \u4E0D\u6226\u6557: SpecialMoveType.LOSE_BY_DEFAULT
};
var specialMoveToString = {
  [SpecialMoveType.START]: "",
  [SpecialMoveType.RESIGN]: "\u6295\u4E86",
  [SpecialMoveType.INTERRUPT]: "\u4E2D\u65AD",
  [SpecialMoveType.MAX_MOVES]: "\u6301\u5C06\u68CB",
  [SpecialMoveType.IMPASS]: "\u6301\u5C06\u68CB",
  [SpecialMoveType.DRAW]: "\u6301\u5C06\u68CB",
  [SpecialMoveType.REPETITION_DRAW]: "\u5343\u65E5\u624B",
  [SpecialMoveType.MATE]: "\u8A70\u307F",
  [SpecialMoveType.NO_MATE]: "\u4E0D\u8A70",
  [SpecialMoveType.TIMEOUT]: "\u5207\u308C\u8CA0\u3051",
  [SpecialMoveType.FOUL_WIN]: "\u53CD\u5247\u52DD\u3061",
  [SpecialMoveType.FOUL_LOSE]: "\u53CD\u5247\u8CA0\u3051",
  [SpecialMoveType.ENTERING_OF_KING]: "\u5165\u7389\u52DD\u3061",
  [SpecialMoveType.WIN_BY_DEFAULT]: "\u4E0D\u6226\u52DD",
  [SpecialMoveType.LOSE_BY_DEFAULT]: "\u4E0D\u6226\u6557",
  [SpecialMoveType.TRY]: "\u30C8\u30E9\u30A4"
};

// node_modules/tsshogi/dist/esm/csa.mjs
var LineType2;
(function(LineType3) {
  LineType3[LineType3["VERSION"] = 0] = "VERSION";
  LineType3[LineType3["EXTENDED_COMMENT"] = 1] = "EXTENDED_COMMENT";
  LineType3[LineType3["COMMENT"] = 2] = "COMMENT";
  LineType3[LineType3["BLACK_NAME"] = 3] = "BLACK_NAME";
  LineType3[LineType3["WHITE_NAME"] = 4] = "WHITE_NAME";
  LineType3[LineType3["METADATA"] = 5] = "METADATA";
  LineType3[LineType3["POSITION"] = 6] = "POSITION";
  LineType3[LineType3["RANK"] = 7] = "RANK";
  LineType3[LineType3["PIECES"] = 8] = "PIECES";
  LineType3[LineType3["FIRST_TURN"] = 9] = "FIRST_TURN";
  LineType3[LineType3["MOVE"] = 10] = "MOVE";
  LineType3[LineType3["SPECIAL_MOVE"] = 11] = "SPECIAL_MOVE";
  LineType3[LineType3["ELAPSED"] = 12] = "ELAPSED";
})(LineType2 || (LineType2 = {}));
var SectionType;
(function(SectionType2) {
  SectionType2[SectionType2["HEADER"] = 0] = "HEADER";
  SectionType2[SectionType2["MOVE"] = 1] = "MOVE";
  SectionType2[SectionType2["NEUTRAL"] = 2] = "NEUTRAL";
})(SectionType || (SectionType = {}));
var linePatterns2 = [
  {
    pattern: /^V/,
    type: LineType2.VERSION,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^'\*(.+)$/,
    type: LineType2.EXTENDED_COMMENT,
    sectionType: SectionType.NEUTRAL
  },
  {
    pattern: /^'(.+)$/,
    type: LineType2.COMMENT,
    sectionType: SectionType.NEUTRAL
  },
  {
    pattern: /^N\+(.+)$/,
    type: LineType2.BLACK_NAME,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^N-(.+)$/,
    type: LineType2.WHITE_NAME,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^\$([^:]+):(.+)$/,
    type: LineType2.METADATA,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^PI([1-9]{2}[A-Z]{2})*$/,
    type: LineType2.POSITION,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^P[1-9]( \* ?|[-+][A-Z][A-Z]){9}$/,
    type: LineType2.RANK,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^P[-+]([0-9]{2}[A-Z]{2})*/,
    type: LineType2.PIECES,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^[-+]$/,
    type: LineType2.FIRST_TURN,
    sectionType: SectionType.HEADER
  },
  {
    pattern: /^[-+][0-9]{4}[A-Z]{2}/,
    type: LineType2.MOVE,
    sectionType: SectionType.MOVE
  },
  {
    pattern: /^%[-+A-Z_]+/,
    type: LineType2.SPECIAL_MOVE,
    sectionType: SectionType.MOVE
  },
  {
    pattern: /^T([0-9]+(?:\.[0-9]*)?)/,
    type: LineType2.ELAPSED,
    sectionType: SectionType.MOVE
  }
];
var csaNameToRecordMetadataKey = {
  EVENT: RecordMetadataKey.TITLE,
  SITE: RecordMetadataKey.PLACE,
  START_TIME: RecordMetadataKey.START_DATETIME,
  END_TIME: RecordMetadataKey.END_DATETIME,
  TIME_LIMIT: RecordMetadataKey.TIME_LIMIT,
  TIME: RecordMetadataKey.TIME_LIMIT,
  "TIME+": RecordMetadataKey.BLACK_TIME_LIMIT,
  "TIME-": RecordMetadataKey.WHITE_TIME_LIMIT,
  OPENING: RecordMetadataKey.STRATEGY,
  MAX_MOVES: RecordMetadataKey.MAX_MOVES,
  JISHOGI: RecordMetadataKey.JISHOGI,
  NOTE: RecordMetadataKey.NOTE
};
var csaNameToPieceType = {
  FU: PieceType.PAWN,
  KY: PieceType.LANCE,
  KE: PieceType.KNIGHT,
  GI: PieceType.SILVER,
  KI: PieceType.GOLD,
  KA: PieceType.BISHOP,
  HI: PieceType.ROOK,
  OU: PieceType.KING,
  TO: PieceType.PROM_PAWN,
  NY: PieceType.PROM_LANCE,
  NK: PieceType.PROM_KNIGHT,
  NG: PieceType.PROM_SILVER,
  UM: PieceType.HORSE,
  RY: PieceType.DRAGON
};
var sfenToPCommand = {
  [InitialPositionSFEN.STANDARD]: ["PI", "+"],
  [InitialPositionSFEN.HANDICAP_LANCE]: ["PI11KY", "-"],
  [InitialPositionSFEN.HANDICAP_RIGHT_LANCE]: ["PI91KY", "-"],
  [InitialPositionSFEN.HANDICAP_BISHOP]: ["PI22KA", "-"],
  [InitialPositionSFEN.HANDICAP_ROOK]: ["PI82HI", "-"],
  [InitialPositionSFEN.HANDICAP_ROOK_LANCE]: ["PI82HI11KY", "-"],
  [InitialPositionSFEN.HANDICAP_2PIECES]: ["PI82HI22KA", "-"],
  [InitialPositionSFEN.HANDICAP_4PIECES]: ["PI82HI22KA11KY91KY", "-"],
  [InitialPositionSFEN.HANDICAP_6PIECES]: ["PI82HI22KA21KE81KE11KY91KY", "-"],
  [InitialPositionSFEN.HANDICAP_8PIECES]: ["PI82HI22KA31GI71GI21KE81KE11KY91KY", "-"],
  [InitialPositionSFEN.HANDICAP_10PIECES]: ["PI82HI22KA41KI61KI31GI71GI21KE81KE11KY91KY", "-"]
};

// node_modules/tsshogi/dist/esm/jkf.mjs
var JKFColor;
(function(JKFColor2) {
  JKFColor2[JKFColor2["BLACK"] = 0] = "BLACK";
  JKFColor2[JKFColor2["WHITE"] = 1] = "WHITE";
})(JKFColor || (JKFColor = {}));
var JKFSpecial;
(function(JKFSpecial2) {
  JKFSpecial2["TORYO"] = "TORYO";
  JKFSpecial2["CHUDAN"] = "CHUDAN";
  JKFSpecial2["SENNICHITE"] = "SENNICHITE";
  JKFSpecial2["TIME_UP"] = "TIME_UP";
  JKFSpecial2["ILLEGAL_MOVE"] = "ILLEGAL_MOVE";
  JKFSpecial2["BLACK_ILLEGAL_ACTION"] = "+ILLEGAL_ACTION";
  JKFSpecial2["WHITE_ILLEGAL_ACTION"] = "-ILLEGAL_ACTION";
  JKFSpecial2["JISHOGI"] = "JISHOGI";
  JKFSpecial2["KACHI"] = "KACHI";
  JKFSpecial2["HIKIWAKE"] = "HIKIWAKE";
  JKFSpecial2["MAX_MOVES"] = "MAX_MOVES";
  JKFSpecial2["MATTA"] = "MATTA";
  JKFSpecial2["TSUMI"] = "TSUMI";
  JKFSpecial2["FUZUMI"] = "FUZUMI";
  JKFSpecial2["ERROR"] = "ERROR";
})(JKFSpecial || (JKFSpecial = {}));
var JKFKind;
(function(JKFKind2) {
  JKFKind2["FU"] = "FU";
  JKFKind2["KY"] = "KY";
  JKFKind2["KE"] = "KE";
  JKFKind2["GI"] = "GI";
  JKFKind2["KI"] = "KI";
  JKFKind2["KA"] = "KA";
  JKFKind2["HI"] = "HI";
  JKFKind2["OU"] = "OU";
  JKFKind2["TO"] = "TO";
  JKFKind2["NY"] = "NY";
  JKFKind2["NK"] = "NK";
  JKFKind2["NG"] = "NG";
  JKFKind2["UM"] = "UM";
  JKFKind2["RY"] = "RY";
})(JKFKind || (JKFKind = {}));

// node_modules/tsshogi/dist/esm/detect.mjs
var RecordFormatType;
(function(RecordFormatType2) {
  RecordFormatType2[RecordFormatType2["USI"] = 0] = "USI";
  RecordFormatType2[RecordFormatType2["SFEN"] = 1] = "SFEN";
  RecordFormatType2[RecordFormatType2["KIF"] = 2] = "KIF";
  RecordFormatType2[RecordFormatType2["KI2"] = 3] = "KI2";
  RecordFormatType2[RecordFormatType2["CSA"] = 4] = "CSA";
  RecordFormatType2[RecordFormatType2["JKF"] = 5] = "JKF";
  RecordFormatType2[RecordFormatType2["USEN"] = 6] = "USEN";
})(RecordFormatType || (RecordFormatType = {}));

// app/judgment.js
var spread = 2;
var expected = (score) => 100 / (1 + Math.exp(-score / 600));
function symmetricLoss(best, actual) {
  const x = Math.min(Math.abs(best), 2e3);
  return expected(x) - expected(x - (best - actual));
}
var classify = (loss2) => loss2 < 5 ? "\u901A\u5E38\u624B" : loss2 < 10 ? "\u7591\u554F\u624B" : loss2 < 20 ? "\u60AA\u624B" : "\u5927\u60AA\u624B";
var isBad = (label2) => label2 === "\u60AA\u624B" || label2 === "\u5927\u60AA\u624B";
var mate = (r) => r?.unit === "mate" || r?.unit === "end";
var validBookValue = (r) => r?.unit === "cp" && Number.isInteger(r.score) && Math.abs(r.score) < 3e4;
var validBookSet = (s) => {
  const lines2 = s?.lines || [];
  return !!s?.book && !s.partial && lines2.length > 0 && validBookValue(s) && lines2.every((r) => validBookValue(r) && r.pv?.[0] && !r.bound) && new Set(lines2.map((r) => r.pv[0])).size === lines2.length && lines2[0].score === s.score && lines2[0].pv[0] === s.pv?.[0];
};
var complete = (r) => r?.score != null && Number.isFinite(r.score) && !r.bound && (r.unit === "cp" || mate(r) && r.score !== 0) && (!r.book || validBookValue(r));
var settled = (r) => complete(r) && !r.inherited && (r.unit === "end" || validBookSet(r) || !r.book && !r.partial && r.stable && r.depth >= 12 && !!r.pv?.[0]);
function positionValue(g, ply) {
  const direct = g.scores[ply];
  const row = direct?.preview || direct;
  if (complete(row) && (!direct?.book || validBookSet(direct)))
    return direct?.preview ? { ...row, partial: true } : row;
  const inherited = g.inherited?.[ply];
  return complete(inherited) ? { ...inherited, inherited: true } : void 0;
}
function reuseCandidateValue(g, ply) {
  if (ply < 1 || ply > g.moves.length || complete(g.scores[ply]) && (!g.scores[ply].book || validBookSet(g.scores[ply]))) return false;
  const before = g.scores[ply - 1];
  if (!complete(before) || before?.unit === "end" || before.book && !validBookSet(before)) return false;
  const row = (before.lines || [before]).find((r) => r.pv?.[0] === g.moves[ply - 1] && complete(r) && r.depth === before.depth);
  if (!row) return false;
  const inherited = {
    unit: row.unit,
    score: row.unit === "mate" ? Math.sign(row.score) : row.score,
    depth: row.depth,
    book: !!before.book,
    stable: !!before.stable
  };
  g.inherited ??= {};
  if (JSON.stringify(g.inherited[ply]) === JSON.stringify(inherited)) return false;
  g.inherited[ply] = inherited;
  return true;
}
function judge(g, p) {
  if (p < 1 || p > g.moves.length) return;
  const sign = p % 2 ? 1 : -1;
  const move = g.moves[p - 1], before = g.scores[p - 1], after = positionValue(g, p);
  const result = {
    matched: before?.pv?.[0] === move,
    pending: true,
    label: ""
  };
  if (before?.partial || before?.book && !validBookSet(before)) return result;
  if (!complete(before) || before.unit === "end") return result;
  const lines2 = before.lines?.length ? before.lines : [before];
  const same = lines2.find((r) => r.pv?.[0] === move);
  const played = after?.unit === "end" ? after : same || after;
  if (!complete(played)) return result;
  const valid = lines2.every(
    (r) => complete(r) && !r.bound && r.depth === before.depth && r.pv?.[0]
  ) && new Set(lines2.map((r) => r.pv[0])).size === lines2.length;
  const final = (r) => settled(r) || r?.liveDone && complete(r) && !r.partial;
  const comparable = played === same || final(after);
  const scoreReady = (r) => validBookSet(r) || r?.scoreStable && r.depth >= 14 && !r.inherited && !r.partial && !r.bound && r.pv?.[0];
  let ready = valid && final(before) && comparable;
  if (mate(before) || mate(played)) {
    const from = mate(before) ? Math.sign(sign * before.score) : 0;
    const to = mate(played) ? Math.sign(sign * played.score) : 0;
    if (from < to || mate(before) && !from || mate(played) && !to)
      return result;
    result.loss = from > to ? 100 : 0;
    if (from > to) {
      result.reason = to === -1 ? "\u8A70\u307F\u3092\u8A31\u3057\u305F" : "\u8A70\u307F\u3092\u9003\u3057\u305F";
    }
  } else {
    result.loss = symmetricLoss(sign * before.score, sign * played.score);
    if (valid && !same && result.loss >= 15 && scoreReady(before) && scoreReady(after))
      ready = true;
    result.borderline = [5, 10, 20].some((x) => Math.abs(x - result.loss) <= 1);
  }
  const candidate = classify(result.loss);
  result.pending = !ready;
  result.candidate = candidate;
  if (ready) result.label = candidate;
  return result;
}
var grade = (g, p) => judge(g, p)?.label || "";
function mistakes(g) {
  const points = [];
  for (let p = 1; p <= g.moves.length; p++)
    if (p % 2 === (g.side === "black" ? 1 : 0) && isBad(grade(g, p))) points.push(p - 1);
  return points;
}

// app/style-choice.js
var styles = ["best", "attack", "defense"];
function styleFor(id, random = Math.random) {
  return id === 7 ? styles[Math.floor(random() * 3)] : ["best", "attack", "defense", "best", "attack", "defense", "attack"][id] ?? "best";
}
var values = {
  pawn: 90,
  lance: 315,
  knight: 405,
  silver: 495,
  gold: 540,
  bishop: 855,
  rook: 990,
  promPawn: 540,
  promLance: 540,
  promKnight: 540,
  promSilver: 540,
  horse: 945,
  dragon: 1395
};
var power = (n) => n ? (6365 - 5341 * 0.8525 ** (n - 1)) / 1024 : 0;
var attack = (n) => [0, 0.0276, 0.0298][Math.min(2, n)];
var guard = (n) => [0, 81e-4, 0.0105][Math.min(2, n)];
function styleScore(position2, usi, style) {
  const p = position2.clone(), us = p.color, move = p.createMoveByUSI(usi);
  if (!move || !p.isValidMove(move) || !p.doMove(move)) return NaN;
  const offensive = style === "attack";
  const king = p.board.findKing(offensive ? reverseColor(us) : us);
  if (!king) return NaN;
  let total = 0;
  for (const sq2 of Square.all) {
    let u = 0, v = 0;
    for (const from of p.listAttackers(sq2)) {
      if (p.board.at(from).color === us) u++;
      else v++;
    }
    const distance = Math.max(Math.abs(sq2.x - king.x), Math.abs(sq2.y - king.y));
    total += (offensive ? 92 * power(u) - 83 * power(v) : 83 * power(u) - 92 * power(v)) / (1 + distance);
    const piece = p.board.at(sq2);
    if (!piece || piece.type === "king") continue;
    if (offensive && piece.color !== us)
      total += values[piece.type] * (attack(u) - guard(v));
    if (!offensive && piece.color === us)
      total += values[piece.type] * (guard(u) - attack(v));
  }
  return total;
}
function withinBudget(level, first, gap) {
  const a = [150, 130, 110, 90, 70, 50][level - 3];
  return gap > 0 && symmetricLoss(first, first - gap) < symmetricLoss(0, -a);
}
function styledMove(rows, best, level, style, p) {
  if (!p || !["attack", "defense"].includes(style) || rows.length !== 2)
    return best;
  const [a, b] = rows;
  if (!rows.every(
    (r, i) => r?.rank === i + 1 && r.unit === "cp" && !r.bound && Number.isInteger(r.score) && r.depth > 0 && r.pv?.[0]
  ) || a.depth !== b.depth || a.pv[0] !== best || b.pv[0] === best)
    return best;
  const gap = a.score - b.score;
  if (!withinBudget(level, a.score, gap)) return best;
  const diff = styleScore(p, b.pv[0], style) - styleScore(p, best, style);
  return gap < 5 * Math.max(0, diff) ? b.pv[0] : best;
}

// app/diagnostics.js
var key = "jyuku:diagnostics";
var events = [];
try {
  events = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(events)) events = [];
} catch {
}
var session = Date.now().toString(36);
var timer;
function logEvent(event, detail = {}) {
  events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), session, event, ...detail });
  events = events.slice(-750);
  if ([
    "live-position",
    "cpu-start",
    "cpu-result",
    "worker-restart",
    "worker-start",
    "resume-live",
    "error",
    "rejection",
    "test-end"
  ].includes(event))
    return flushDiagnostics();
  if (!timer) timer = setTimeout(flushDiagnostics, 750);
}
function flushDiagnostics() {
  clearTimeout(timer);
  timer = null;
  try {
    localStorage.setItem(key, JSON.stringify(events));
  } catch {
  }
}
function diagnosticText() {
  return JSON.stringify(
    { app: "v0.11.3", userAgent: navigator.userAgent, events },
    null,
    2
  );
}

// app/search.js
var queue = [];
var owner;
function pump() {
  if (owner || !queue.length) return;
  owner = queue.shift();
  owner.initialize();
}
function release(search) {
  const i = queue.indexOf(search);
  if (i >= 0) queue.splice(i, 1);
  if (owner === search) owner = null;
  pump();
}
var parallelUnavailable = false;
function threadCount(cores, replay) {
  const spare = cores - (replay ? 1 : 2);
  return spare >= 4 ? 4 : spare >= 2 ? 2 : 1;
}
function canReuse(previous, position2) {
  if (!previous?.best) return false;
  const gap = previous.position === "position startpos" ? " moves " : " ";
  return position2 === previous.position + gap + previous.best;
}
function parseInfo(line) {
  const match = line.match(
    /depth (\d+).*?multipv (\d+) score (cp|mate) ([-+]?\d+|[-+]) .*?pv (.+)/
  );
  if (!match) return;
  const [, depth, rank, unit, raw, moves] = match;
  return {
    rank: +rank,
    bound: line.includes("bound"),
    depth: +depth,
    unit,
    score: raw === "-" ? -1 : raw === "+" ? 1 : Number(raw),
    pv: moves.trim().split(/\s+/).slice(0, 16)
  };
}
var Search = class {
  warm(threads = 1) {
    threads = threads > 1 && !parallelUnavailable && globalThis.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined" ? threads : 1;
    if (this.worker || this.state === "queued") {
      if (this.threads === threads || this.active) return;
      this.dispose();
    }
    this.threads = threads;
    this.state = "queued";
    queue.push(this);
    pump();
  }
  dispose() {
    clearTimeout(this.timer);
    clearTimeout(this.watch);
    if (this.worker)
      logEvent("worker-stop", { threads: this.threads, state: this.state });
    this.worker?.terminate();
    this.worker = this.active = this.previous = null;
    this.cpuReady = false;
    this.state = "off";
    this.hasBook = false;
    release(this);
  }
  stop() {
    const job = this.active;
    if (!job) return;
    clearTimeout(this.timer);
    this.active = null;
    if (!job.options.analysis) return this.dispose();
    if (this.state !== "searching") return;
    logEvent("eval-stop", { threads: this.threads });
    if (this.threads === 1) return this.dispose();
    this.state = "stopping";
    this.worker.postMessage(["stop"]);
    this.watch = setTimeout(() => this.restart(), 600);
  }
  restart(cause = "watchdog") {
    logEvent("worker-restart", { cause, threads: this.threads, state: this.state });
    const job = this.active;
    const multi = this.threads > 1;
    if (this.state === "init" && !multi) this.initFailed = true;
    this.dispose();
    if (multi) parallelUnavailable = true;
    if (!job) return;
    if (multi && job.deadline > performance.now() + 100) {
      this.run(
        job.position,
        job.options,
        job.done,
        job.progress,
        job.fail,
        job.deadline - performance.now()
      );
    } else job.fail();
  }
  run(position2, options2, done, progress, fail, limit = 1e4) {
    this.stop();
    const threads = options2.analysis && !parallelUnavailable && globalThis.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined" ? options2.threads || 1 : 1;
    const reuseCPU = this.cpuReady && !options2.analysis && !options2.book && this.state === "idle" && this.followsCpuTurn(position2);
    if ((this.worker || this.state === "queued") && threads !== this.threads)
      this.dispose();
    const job = this.active = {
      started: performance.now(),
      reused: !!reuseCPU,
      position: position2,
      options: options2,
      done,
      progress,
      fail,
      deadline: performance.now() + limit,
      rows: [],
      latest: []
    };
    this.timer = setTimeout(() => {
      if (this.active !== job) return;
      if (this.usable(job)) return this.finish();
      if (!options2.hardLimit) return this.restart();
      job.overdue = true;
      this.timer = setTimeout(
        () => {
          if (this.active === job) this.restart();
        },
        Math.max(0, options2.hardLimit - limit)
      );
    }, limit);
    if (this.state === "idle") {
      if (reuseCPU) this.go();
      else this.prepare();
    } else this.warm(threads);
  }
  initialize() {
    const threads = this.threads;
    const options2 = this.active?.options || { analysis: this.evaluation };
    this.state = "init";
    try {
      const worker = this.worker = new Worker("./engine.js");
      logEvent("worker-start", { threads, analysis: !!options2.analysis });
      worker.onerror = (event) => {
        if (worker === this.worker) this.restart(event?.message || "worker-error");
      };
      worker.onmessage = ({ data }) => {
        if (worker === this.worker) this.receive(data);
      };
      this.watch = setTimeout(() => this.restart("init-timeout"), threads > 1 ? 3500 : 5e3);
      this.hasBook = !!options2.book;
      worker.postMessage({ init: true, threads, book: options2.book });
    } catch (error) {
      this.restart(String(error));
    }
  }
  followsCpuTurn(position2) {
    const last = this.previous?.position;
    if (!last) return false;
    const prefix = last + (last === "position startpos" ? " moves " : " ");
    return position2.startsWith(prefix) && /^\S+ \S+$/.test(position2.slice(prefix.length));
  }
  prepare() {
    const job = this.active;
    if (!job) return;
    if (job.options.book || this.hasBook) {
      this.hasBook = !!job.options.book;
      this.worker.postMessage({ configureBook: job.options.book || null });
    } else if (!this.cpuReady && canReuse(this.previous, job.position)) return this.go();
    this.cpuReady = false;
    this.state = "reset";
    this.previous = null;
    this.worker.postMessage(["isready", "usinewgame"]);
  }
  go() {
    const { position: position2, options: options2, deadline } = this.active;
    this.active.goAt = performance.now();
    this.state = "searching";
    this.previous = { position: position2 };
    if (options2.analysis) logEvent("eval-go", {
      threads: this.threads,
      nodes: options2.nodes,
      slot: options2.slot,
      count: options2.count
    });
    const go = options2.analysis ? options2.nodes ? "nodes " + options2.nodes : "movetime " + Math.max(1, Math.floor(deadline - performance.now() - 80)) : options2.go;
    this.worker.postMessage([
      "setoption name MultiPV value " + options2.count,
      position2,
      "go " + go
    ]);
  }
  usable(job) {
    return !!job.latest[0]?.pv[0] && (!job.options.acceptMove || job.options.acceptMove(job.latest[0].pv[0]));
  }
  finish(move) {
    const job = this.active;
    const rows = job.latest;
    const rawBest = move;
    const now = performance.now();
    if (job.options.acceptMove && move && !job.options.acceptMove(move))
      move = void 0;
    const usable = this.usable(job);
    if (job.options.nodes && !move)
      logEvent("eval-timeout", { ...job.metrics, slot: job.options.slot });
    if (!job.options.analysis && move && this.state === "idle" && move !== "resign" && move !== "win") {
      clearTimeout(this.timer);
      this.active = null;
      this.cpuReady = !job.options.book;
    } else {
      this.stop();
    }
    if (!move && !usable) return job.fail();
    const stats = job.options.analysis ? { completed: !!move, ...job.metrics } : {
      requested: Number(job.options.go?.split(" ")[1]) || null,
      reused: job.reused,
      initMs: Math.round(job.goAt - job.started),
      searchMs: Math.round(now - job.goAt),
      bestmove: rawBest || null,
      reason: move ? "bestmove" : rawBest ? "invalid-bestmove" : "deadline-pv",
      ...job.metrics
    };
    job.done(rows, move || rows[0].pv[0], stats);
  }
  receive(data) {
    if (data.startsWith("error")) return this.restart(data);
    if (data === "readyok") {
      clearTimeout(this.watch);
      this.state = "idle";
      this.initFailed = false;
      if (owner === this) logEvent("worker-ready", { threads: this.threads });
      release(this);
      if (this.active) {
        if (this.active.options.book && !this.hasBook) this.prepare();
        else this.go();
      }
      return;
    }
    if (data.startsWith("bestmove")) {
      clearTimeout(this.watch);
      const draining = this.state === "stopping";
      this.state = "idle";
      if (draining) return this.prepare();
      if (this.active?.options.analysis) logEvent("eval-done", { ...this.active.metrics, slot: this.active.options.slot });
      if (this.active) this.finish(data.split(" ")[1]);
      return;
    }
    const job = this.active;
    if (!job || this.state !== "searching") return;
    if (data.startsWith("info depth")) {
      const field = (key3) => Number(data.match(new RegExp(" " + key3 + " ([0-9]+)"))?.[1] ?? NaN);
      job.metrics = {
        nodes: field("nodes"),
        nps: field("nps"),
        depth: field("depth"),
        engineMs: field("time"),
        mate: data.includes("score mate ")
      };
    }
    const row = parseInfo(data);
    if (!row || row.rank > job.options.count) return;
    if (row.rank === 1) {
      job.rows = [];
      if (job.options.acceptMove && !job.options.acceptMove(row.pv[0])) return;
    }
    if (row.bound || row.rank !== job.rows.length + 1 || row.rank > 1 && row.depth !== job.rows[0].depth)
      return;
    if (row.rank === 1) this.previous.best = row.pv[0];
    job.rows.push(row);
    job.latest = job.rows.slice();
    job.progress?.(job.latest);
    if (this.active === job && job.overdue && this.usable(job)) this.finish();
  }
};
var levels = [
  "3\u7D1A",
  "2\u7D1A",
  "1\u7D1A",
  "\u521D\u6BB5",
  "\u4E8C\u6BB5",
  "\u4E09\u6BB5",
  "\u56DB\u6BB5",
  "\u4E94\u6BB5",
  "\u516D\u6BB5"
];
function opponent(level, style = "best") {
  const nodes = level < 3 ? [100, 250, 550][level] : (style === "best" ? [3066, 3422, 3989, 4690, 5571, 6700] : [3465, 3862, 4508, 5284, 6214, 7330])[level - 3];
  return { count: level < 3 ? 4 : 2, go: "nodes " + nodes };
}
function choose(rows, best, level, style, p) {
  if (level >= 3) return styledMove(rows, best, level, style, p);
  if (rows.length < 2 || rows[0].unit === "mate") return best;
  const choices = rows.filter(
    (r) => r.unit === "cp" && r.score >= rows[0].score - [320, 210, 120][level]
  );
  if (!choices.length || Math.random() < [0.3, 0.45, 0.6][level]) return best;
  return choices[Math.floor(Math.random() * choices.length)].pv[0];
}

// app/cpu-test.js
var position = "position startpos moves 2g2f 9c9d 2f2e 4a3b 9g9f 8c8d 7g7f 8d8e 8h7g 3c3d 7i6h 1c1d 1g1f 2b7g+ 6h7g 3a2b 3i3h 7a7b 3g3f 6c6d 2i3g 7b6c 5i6h 2b3c 3g4e 3c4d 4g4f B*1c 3h3g 4d4e 4f4e N*6e S*6f 6e7g+ 6f7g 2a3c N*5e 6c5d 4e4d 5d5e 2e2d";
async function sample(parallel, signal) {
  const cpu2 = new Search(), evaluator = new Search();
  let cancel, active = false;
  const abort = () => cancel(new Error("\u4E2D\u6B62"));
  signal.addEventListener("abort", abort);
  try {
    if (parallel) await new Promise((resolve, reject) => {
      cancel = reject;
      const end = () => {
        active = false;
        reject(new Error("\u4E26\u884C\u63A2\u7D22\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093"));
      };
      evaluator.run(
        position,
        {
          analysis: true,
          count: 3,
          threads: threadCount(navigator.hardwareConcurrency || 1, false)
        },
        end,
        () => {
          active = true;
          resolve();
        },
        end,
        15e3
      );
    });
    return await new Promise((resolve, reject) => {
      cancel = reject;
      cpu2.run(position, { ...opponent(8), hardLimit: 2e4 }, (_, move, stats) => {
        const row = {
          parallel,
          move,
          ...stats,
          evalThreads: evaluator.threads || 0,
          overlap: active && evaluator.state === "searching"
        };
        logEvent("test-sample", row);
        if (!stats.bestmove || !(stats.nodes >= stats.requested) || parallel && !row.overlap)
          reject(new Error("\u6E2C\u5B9A\u6761\u4EF6\u672A\u9054\u3002\u8A3A\u65AD\u30ED\u30B0\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044"));
        else resolve(row);
      }, null, () => reject(new Error("CPU\u63A2\u7D22\u5931\u6557")), 9800);
    });
  } finally {
    signal.removeEventListener("abort", abort);
    cpu2.dispose();
    evaluator.dispose();
  }
}
function installTest(button2, status) {
  const label2 = button2.textContent;
  let controller;
  const stop = () => controller?.abort();
  window.addEventListener("hashchange", stop);
  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  button2.onclick = async () => {
    if (controller) return stop();
    controller = new AbortController();
    button2.textContent = "\u30C6\u30B9\u30C8\u4E2D\u6B62";
    const rows = [];
    logEvent("test-start", { nodes: 6700, ply: 41 });
    try {
      for (const parallel of [false, true, true, false]) {
        status.textContent = (parallel ? "\u4E26\u884C" : "\u5358\u72EC") + " \u6E2C\u5B9A\u4E2D " + (rows.length + 1) + "/4";
        rows.push(await sample(parallel, controller.signal));
      }
      const avg = (i, j) => Math.round((rows[i].searchMs + rows[j].searchMs) / 2);
      status.textContent = "\u5E73\u5747\u63A2\u7D22\u6642\u9593\u3000\u5358\u72EC " + avg(0, 3) + "ms \uFF0F \u4E26\u884C " + avg(1, 2) + "ms\u3000" + (rows.every((r) => r.move === rows[0].move) ? "\u5168\u624B\u4E00\u81F4" : "\u6307\u3057\u624B\u306B\u5DEE\u3042\u308A");
    } catch (error) {
      status.textContent = error.message;
    } finally {
      logEvent("test-end", { summary: status.textContent });
      controller = null;
      button2.textContent = label2;
    }
  };
}

// app/strategies.js
var strategies = {
  yagura: "\u77E2\u5009",
  kakugawari: "\u89D2\u63DB\u308F\u308A",
  aigakari: "\u76F8\u639B\u304B\u308A",
  yokofu: "\u6A2A\u6B69\u53D6\u308A",
  fourth: "\u56DB\u9593\u98DB\u8ECA",
  third: "\u4E09\u9593\u98DB\u8ECA",
  central: "\u4E2D\u98DB\u8ECA",
  opposite: "\u5411\u304B\u3044\u98DB\u8ECA",
  surprise: "\u9B3C\u6BBA\u3057"
};
var lines = {
  yagura: [
    "7g7f 8c8d 6i7h 3c3d 7i6h 4a3b 6g6f 7a6b 5g5f 5c5d 6h7g 6a5b 2g2f 4c4d 3i4h",
    "7g7f 3c3d 6g6f 8c8d 7i6h 4a3b 6i7h 7a6b",
    "2g2f 3c3d 7g7f 4c4d 2f2e 2b3c 3i4h 3a2b 5g5f 4a3b"
  ],
  kakugawari: [
    "2g2f 8c8d 2f2e 8d8e 7g7f 4a3b 8h7g 3c3d 7i6h 2b7g+ 6h7g 3a2b 6i7h 2b3c",
    "2g2f 3c3d 7g7f 8c8d 2f2e 8d8e 8h7g 4a3b 7i6h 2b7g+ 6h7g",
    "7g7f 8c8d 2g2f 3c3d 2f2e 8d8e 8h7g 4a3b 7i6h 2b7g+ 6h7g",
    "7g7f 3c3d 2g2f 8c8d 2f2e 8d8e 8h7g 4a3b"
  ],
  aigakari: [
    "2g2f 8c8d 2f2e 8d8e 6i7h 4a3b 3i3h 7a7b 9g9f 9c9d 2e2d 2c2d 2h2d P*2c 2d2f",
    "2g2f 8c8d 6i7h 4a3b 2f2e 8d8e 3i3h",
    "2g2f 8c8d 2f2e 4a3b 6i7h 8d8e 3i3h",
    "7g7f 8c8d 2g2f 8d8e 6i7h 4a3b"
  ],
  yokofu: [
    "7g7f 3c3d 2g2f 8c8d 2f2e 8d8e 6i7h 4a3b 2e2d 2c2d 2h2d 8e8f 8g8f 8b8f 2d3d 2b3c",
    "2g2f 3c3d 7g7f 8c8d 2f2e 8d8e 6i7h 4a3b",
    "2g2f 8c8d 2f2e 8d8e 7g7f 3c3d 6i7h 4a3b",
    "7g7f 8c8d 2g2f 3c3d 2f2e 8d8e 6i7h 4a3b"
  ]
};
var replies = [
  "3c3d 8c8d 8d8e 7a6b 5c5d 5a4b 4b3b",
  "8c8d 8d8e 3c3d 7a6b 5c5d 5a4b 4b3b",
  "8c8d 3c3d 8d8e 7a6b 5c5d 5a4b 4b3b",
  "3c3d 8c8d 7a6b 5a4b 5c5d 4b3b 2b3c",
  "3c3d 4c4d 3a4b 4b4c 8b4b 5a6b 6b7b",
  "3c3d 8c8d 5a4b 4b3b 7a6b 5c5d 2b3c"
];
function rotate(move) {
  return move.replace(
    /[1-9a-i]/g,
    (c) => c <= "9" ? String(10 - Number(c)) : String.fromCharCode(202 - c.charCodeAt(0))
  );
}
for (const [id, rook] of Object.entries({
  fourth: "6",
  third: "7",
  central: "5",
  opposite: "8"
})) {
  lines[id] = [];
  for (const response of replies) {
    const ours = ("7g7f 6g6f 8h7g 2h" + rook + "h 5i4h 4h3h 3h2h").split(" ");
    const theirs = response.split(" ");
    lines[id].push(ours.flatMap((m, i) => [m, theirs[i]]).join(" "));
    lines[id].push(
      ours.flatMap((m, i) => [rotate(theirs[i]), rotate(m)]).join(" ")
    );
  }
}
var traps = [
  "7g7f 3c3d 8i7g 8c8d 7g6e 8d8e 7f7e 8e8f 7e7d",
  "7g7f 8c8d 8i7g 3c3d 7g6e 8d8e 7f7e",
  "7g7f 8c8d 8i7g 8d8e 7g6e"
];
lines.surprise = [...traps];
for (const start2 of ["7g7f", "2g2f"]) {
  const reply = start2 === "7g7f" ? "2g2f" : "7g7f";
  for (const third of ["2f2e", "6i7h", "4i5h"])
    lines.surprise.push(
      [start2, "3c3d", reply, "2a3c", third, "3c4e"].join(" ")
    );
}

// app/rivals.js
var rivals = [
  ["\u6FAA", "\u632F\u308A\u98DB\u8ECA\u30D0\u30E9\u30F3\u30B9\u6D3E", "fourth"],
  ["\u96BC", "\u5C45\u98DB\u8ECA\u6025\u6226\u6D3E", "yokofu"],
  ["\u96EA", "\u632F\u308A\u98DB\u8ECA\u6301\u4E45\u6226\u6D3E", "opposite"],
  ["\u5F8B", "\u5C45\u98DB\u8ECA\u30D0\u30E9\u30F3\u30B9\u6D3E", "kakugawari"],
  ["\u831C", "\u632F\u308A\u98DB\u8ECA\u6025\u6226\u6D3E", "third"],
  ["\u5B97\u7384", "\u5C45\u98DB\u8ECA\u6301\u4E45\u6226\u6D3E", "yagura"],
  ["\u7D2B\u4E43", "\u5947\u8972\u578B", "surprise"],
  ["\u60A0", "\u30AA\u30FC\u30EB\u30E9\u30A6\u30F3\u30C0\u30FC", null]
];
function opening(id) {
  const choices = Object.keys(strategies).filter((k) => k !== "surprise");
  return rivals[id][2] || choices[Math.floor(Math.random() * choices.length)];
}
var fabrics = [
  "#705852",
  "#405c54",
  "#3e5678",
  "#284843",
  "#5a3757",
  "#913b30",
  "#283556",
  "#252532",
  "#302337"
];
var seams = [
  "#c7afa0",
  "#a3cabf",
  "#c3d7e3",
  "#c19750",
  "#e9ca95",
  "#edbb62",
  "#c3d2eb",
  "#ebce89",
  "#f1c65d"
];
function haori(id, n) {
  const x = [53, 51, 50, 51, 52, 49, 50, 51][id];
  const dx = n % 3, length = 13 + dx * 2 + Math.floor(n / 3) * 2;
  const gold = seams[n], cloth = fabrics[n];
  const sides = [0, 1].map((mirror) => {
    const edge = length - 6;
    return '<g transform="translate(' + x + " 0) scale(" + (mirror ? -1 : 1) + ' 1)"><path fill="' + cloth + '" stroke="#211f28" stroke-width=".45" d="M-16 68 Q-20 71 -34 76 Q-42 79 -47 101 H-' + edge + ' L-13 84Z"/><path d="M-16 69 Q-19 82 -' + length + ' 101" fill="none" stroke="' + gold + '" stroke-width="' + (1 + dx * 0.4) + '"/>' + (n > 2 ? '<path d="M-20 72 Q-23 86 -' + (length + 4) + ' 101" fill="none" stroke="' + gold + '" stroke-width=".55"/>' : "") + (n > 4 ? '<path d="M-44 96 L-33 85 -22 96 -33 107 Z M-41 96 L-33 88 -25 96 -33 104 Z" fill="none" stroke="' + gold + '" stroke-width=".65"/>' : "") + (dx === 2 ? '<circle cx="-31" cy="83" r="2.6" fill="' + gold + '"/>' : "") + "</g>";
  }).join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' + sides + '<path d="M' + (x - 17) + " 88 Q" + x + " 96 " + (x + 17) + ' 88" stroke="' + gold + '" fill="none" stroke-width="1.25"/><circle cx="' + x + '" cy="92" r="' + (1.5 + n / 5) + '" fill="' + gold + '"/></svg>';
}
function dress(target, id, rank) {
  if (!rivals[id]) {
    target.replaceChildren();
    return;
  }
  const portrait = document.createElement("div");
  portrait.className = "actor sheet" + (id < 4 ? 1 : 2);
  portrait.style.setProperty("--col", id % 4 * 100 / 3 + "%");
  portrait.setAttribute("aria-hidden", "true");
  portrait.innerHTML = haori(id, rank);
  target.replaceChildren(portrait);
  parts(id).then(({ mask: src }) => {
    portrait.style.setProperty("--mask", "url(" + src + ")");
  }).catch(() => masks.delete(id));
}
var masks = /* @__PURE__ */ new Map();
function parts(id) {
  if (!masks.has(id)) masks.set(id, silhouette(id));
  return masks.get(id);
}
async function silhouette(id) {
  const sprite = new Image();
  sprite.src = "opponents" + (id < 4 ? 1 : 2) + ".webp";
  await sprite.decode();
  const canvas = document.createElement("canvas"), w = canvas.width = 312;
  canvas.height = w * 4;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const size2 = sprite.naturalWidth / 4;
  for (let y = 0; y < 4; y++) {
    let visit = function(i) {
      const p = i * 4;
      if (data[p + 3] && data[p] > 232 && data[p + 1] > 226 && data[p + 2] > 211) {
        data[p + 3] = 0;
        queue2.push(i);
      }
    };
    ctx.drawImage(
      sprite,
      size2 * (id % 4) + 1,
      size2 * y + 1,
      size2 - 2,
      size2 - 2,
      0,
      y * w,
      w,
      w
    );
    const img = ctx.getImageData(0, y * w, w, w), data = img.data;
    const queue2 = [];
    for (let k = 0; k < w; k++) {
      visit(k);
      visit(w * k);
      visit(w * k + w - 1);
    }
    while (queue2.length) {
      const i = queue2.pop();
      if (i % w) visit(i - 1);
      if ((i + 1) % w) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i < w * w - w) visit(i + w);
    }
    ctx.putImageData(img, 0, y * w);
  }
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = w * 4;
  const alpha = mask.getContext("2d");
  alpha.drawImage(canvas, 0, 0);
  alpha.globalCompositeOperation = "source-in";
  alpha.fillStyle = "white";
  alpha.fillRect(0, 0, w, w * 4);
  return { canvas, mask: mask.toDataURL() };
}

// app/codec.js
var drops = "PLNSGBR";
var ranks = "abcdefghi";
var sq = (s) => (Number(s[0]) - 1) * 9 + ranks.indexOf(s[1]);
var square = (n) => String(1 + Math.floor(n / 9)) + ranks[n % 9];
function encodeMove(s) {
  const from = s[1] === "*" ? 81 + drops.indexOf(s[0]) : sq(s);
  return from * 81 + sq(s.slice(2)) + (s.endsWith("+") ? 8192 : 0);
}
function decodeMove(n) {
  const from = Math.floor(n % 8192 / 81);
  return (from >= 81 ? drops[from - 81] + "*" : square(from)) + square(n % 8192 % 81) + (n >= 8192 ? "+" : "");
}
function normalize(g) {
  if (!g) return;
  g.scores = { ...g.drafts, ...g.scores };
  delete g.drafts;
  g.marks ??= [];
  return g;
}
function summary(g) {
  const { id, started, finished, level, side: side2, book, rival: rival2, result, reason } = g;
  return {
    id,
    started,
    finished,
    level,
    side: side2,
    book,
    rival: rival2,
    result,
    reason,
    length: g.moves.length,
    judgmentRevision: 5,
    problems: mistakes(g).filter((p) => p >= (g.startPly ?? 0)),
    marks: [...new Set(g.marks || [])].sort((a, b) => a - b),
    ...g.startPly == null ? {} : { startPly: g.startPly }
  };
}
function pack(g) {
  const { moves, marks, scores, drafts, budgets, inherited, ...meta } = g;
  const words = [];
  for (let ply = 0; ply <= moves.length; ply++) {
    const s = scores[ply];
    if (!s) {
      words.push(0);
      continue;
    }
    if (s.unit === "end") {
      words.push(s.score > 0 ? 100 : 101);
      continue;
    }
    const lines2 = [s, ...s.lines?.slice(1) || []];
    words.push(lines2.length | (s.liveDone ? 256 : 0) | (s.stable ? 8 : 0) | (s.scoreStable ? 16 : 0) | (s.preview ? 32 : 0) | (s.book ? 64 : 0) | (s.partial ? 128 : 0));
    if (s.preview) lines2.unshift(s.preview);
    for (const l of lines2) {
      const pv = (l.pv || []).slice(0, 8);
      words.push(
        (l.depth || 0) * 32 + (l.unit === "mate" ? 16 : 0) + pv.length,
        l.score & 65535,
        l.score >> 16,
        ...pv.map(encodeMove)
      );
    }
  }
  const inheritedWords = [];
  for (const [p, r] of Object.entries(inherited || {}))
    inheritedWords.push(+p, r.score, r.depth, (r.unit === "mate" ? 1 : 0) | (r.book ? 2 : 0) | (r.stable ? 4 : 0));
  return {
    ...meta,
    version: 2,
    analysisRevision: 4,
    ...inheritedWords.length ? { inheritedValues: Int32Array.from(inheritedWords) } : {},
    budgets: Uint8Array.from(budgets || []),
    moves: Uint16Array.from(moves, encodeMove),
    marks: new Uint32Array(marks),
    analysis: new Uint16Array(words)
  };
}
function unpack(raw) {
  if (!raw || raw.version !== 2) return normalize(raw);
  const { version, analysis: a, moves, marks, budgets, inheritedValues, ...meta } = raw;
  const scores = {};
  let at = 0;
  for (let p = 0; p <= moves.length; p++) {
    const flag = a[at++];
    if (!flag) continue;
    if (flag === 100 || flag === 101) {
      scores[p] = {
        unit: "end",
        text: meta.reason,
        score: flag === 100 ? 1 : -1
      };
      continue;
    }
    const lines2 = [];
    for (let i = 0; i < (flag & 7) + (flag & 32 ? 1 : 0); i++) {
      const h = a[at++], score = a[at++] | a[at++] << 16;
      const pv = Array.from(a.subarray(at, at + (h & 15)), decodeMove);
      at += pv.length;
      lines2.push({ depth: h >> 5, unit: h & 16 ? "mate" : "cp", score, pv });
    }
    const preview = flag & 32 ? lines2.shift() : null;
    scores[p] = { ...lines2[0], lines: lines2, stable: !!(flag & 8) };
    if (preview) scores[p].preview = preview;
    if (flag & 64) scores[p].book = true;
    if (flag & 256) scores[p].liveDone = true;
    if (flag & 128) scores[p].partial = true;
    if (flag & 16) scores[p].scoreStable = true;
  }
  const inherited = {};
  for (let i = 0; i + 3 < (inheritedValues?.length || 0); i += 4) {
    const [ply, score, depth, flags] = inheritedValues.subarray(i, i + 4);
    inherited[ply] = { score, depth, unit: flags & 1 ? "mate" : "cp", book: !!(flags & 2), stable: !!(flags & 4) };
  }
  return {
    ...meta,
    scores,
    ...Object.keys(inherited).length ? { inherited } : {},
    // Revisit time-limited records from before first-PV previews.
    budgets: Array.from(budgets || [], (v, i) => meta.analysisRevision >= 3 || scores[i]?.stable ? v : 0),
    marks: Array.from(marks),
    moves: Array.from(moves, decodeMove)
  };
}

// app/storage.js
var key2 = "jyuku:playing";
var restore = () => normalize(JSON.parse(localStorage.getItem(key2) || "null"));
function discard(id) {
  if (restore()?.id === id) localStorage.removeItem(key2);
}
function snapshot(game2) {
  localStorage.setItem(key2, JSON.stringify(game2));
}
var connection;
function open() {
  if (connection) return connection;
  const pending2 = new Promise((resolve, reject) => {
    const request = indexedDB.open("shogi-jyuku", 4);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of ["history", "summary"])
        if (!db.objectStoreNames.contains(name))
          db.createObjectStore(name, { keyPath: "id" });
      const tx = request.transaction;
      const cursor = tx.objectStore("history").openCursor();
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (!row) return;
        tx.objectStore("summary").put(summary(unpack(row.value)));
        row.continue();
      };
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = db.onversionchange = () => {
        if (connection === pending2) connection = void 0;
        db.close();
      };
      resolve(db);
    };
  });
  return connection = pending2;
}
async function transaction(mode, work) {
  for (let attempt = 0; ; attempt++) {
    const pending2 = open();
    let db;
    try {
      db = await pending2;
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(["history", "summary"], mode);
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error || new Error("\u4FDD\u5B58\u4E2D\u65AD"));
        try {
          work(
            tx.objectStore("history"),
            tx.objectStore("summary"),
            (value2) => {
              result = value2;
            }
          );
        } catch (error) {
          tx.abort();
          reject(error);
        }
      });
    } catch (error) {
      if (connection === pending2) connection = void 0;
      db?.close();
      if (attempt || !["InvalidStateError", "UnknownError", "AbortError"].includes(error.name))
        throw error;
    }
  }
}
async function archive(game2, pendingOnly = false) {
  const data = pack(game2), info = summary(game2);
  await transaction("readwrite", (history2, index2) => {
    function write() {
      history2.put(data);
      index2.put(info);
    }
    if (!pendingOnly) return write();
    const exists = history2.getKey(data.id);
    exists.onsuccess = () => {
      if (exists.result === void 0) write();
    };
  });
  try {
    if (restore()?.id === data.id) localStorage.removeItem(key2);
  } catch {
  }
}
var loadGame = (id) => transaction("readonly", (history2, _, done) => {
  const request = history2.get(id);
  request.onsuccess = () => done(unpack(request.result));
});
var list = () => transaction("readwrite", (history2, index2, done) => {
  const keys = history2.getAllKeys(), rows = index2.getAll();
  rows.onsuccess = () => {
    const byId = new Map(rows.result.map((row) => [row.id, row]));
    const games = [];
    let missing = 0;
    const finish2 = () => done(games.sort((a, b) => b.finished - a.finished));
    for (const id of keys.result) {
      const row = byId.get(id);
      if (row?.judgmentRevision === 5 && Array.isArray(row.marks) && Array.isArray(row.problems) && row.finished) games.push(row);
      else {
        missing++;
        const request = history2.get(id);
        request.onsuccess = () => {
          const info = summary(unpack(request.result));
          index2.put(info);
          games.push(info);
          if (!--missing) finish2();
        };
      }
    }
    if (!missing) finish2();
  };
});
var backup = () => transaction("readonly", (history2, _, done) => {
  const request = history2.getAll();
  request.onsuccess = () => done({
    format: "shogi-jyuku-1",
    games: request.result.map(unpack)
  });
});
function mergeGames(games) {
  const rows = games.map((g) => [pack(g), summary(g)]);
  return transaction("readwrite", (history2, index2, done) => {
    const keys = history2.getAllKeys();
    keys.onsuccess = () => {
      const ids = new Set(keys.result);
      let count = 0;
      for (const [game2, info] of rows) {
        if (ids.has(game2.id)) continue;
        history2.add(game2);
        index2.put(info);
        ids.add(game2.id);
        count++;
      }
      done(count);
    };
  });
}

// app/cutin.js
function streak(game2, games) {
  let count = 0, result;
  for (const g of games) {
    if (g.startPly != null || g.level !== game2.level || g.rival !== game2.rival)
      continue;
    result ??= g.result;
    if (g.result !== result || !["\u52DD\u3061", "\u8CA0\u3051"].includes(result)) break;
    count++;
  }
  return count < 2 ? 0 : result === "\u52DD\u3061" ? count : -count;
}
function part(parent, cls, text = "") {
  const el = document.createElement("span");
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}
function plate(parent, name, first) {
  const label2 = part(parent, "duelLabel");
  part(label2, "duelName", name);
  part(label2, first ? "sente" : "gote", first ? "\u5148\u624B" : "\u5F8C\u624B");
  return label2;
}
var dismiss;
function skipCut() {
  dismiss?.();
}
function present(kind, ms, render2) {
  skipCut();
  const overlay = document.createElement("button");
  overlay.type = "button";
  overlay.className = "cutin";
  const art = part(overlay, "cutArt " + kind);
  render2(art);
  overlay.title = "\u30BF\u30C3\u30D7\u3067\u30B9\u30AD\u30C3\u30D7";
  const table = document.getElementById("table");
  table.inert = true;
  document.body.append(overlay);
  overlay.focus({ preventScroll: true });
  return new Promise((resolve) => {
    const timer2 = setTimeout(skipCut, ms);
    dismiss = () => {
      clearTimeout(timer2);
      overlay.remove();
      table.inert = false;
      dismiss = null;
      resolve();
    };
    overlay.onclick = skipCut;
  });
}
function duel(g) {
  return present("duel", 2450, (art) => {
    const opponent2 = part(art, "duelOpponent");
    dress(opponent2, g.rival, g.level);
    part(art, "duelPlayer");
    part(art, "versus", "VS");
    const top = plate(art, rivals[g.rival]?.[0] ?? "CPU", g.side === "white");
    const bottom = plate(art, "\u3042\u306A\u305F", g.side === "black");
    list().then((games) => {
      const wins = streak(g, games);
      if (wins && art.isConnected)
        part(wins > 0 ? bottom : top, "winCount", Math.abs(wins) + "\u9023\u52DD");
    }).catch(() => {
    });
  });
}
function resultCut(g, delay) {
  const kind = g.result === "\u52DD\u3061" ? "victory" : g.result === "\u8CA0\u3051" ? "defeat" : "draw";
  return present(kind, 2200 + delay, (art) => {
    art.style.setProperty("--delay", delay + "ms");
    if (kind === "draw") part(art, "tie", "\u5F15\u304D\u5206\u3051");
    else art.setAttribute("aria-label", g.result);
    part(art, "endReason", g.reason);
  });
}
function moveEffect(move) {
  const target = move.to;
  const cell = document.querySelector(
    '#board [data-square="' + target?.usi + '"]'
  );
  if (!cell) return;
  const box = cell.getBoundingClientRect(), fx = part(document.body, "impact promote");
  Object.assign(fx.style, {
    left: box.x + "px",
    top: box.y + "px",
    width: box.width + "px",
    height: box.height + "px"
  });
  for (let i = 0; i < 14; i++) {
    const dot = part(fx, "spark");
    const r = box.width * (0.75 + i % 4 * 0.18);
    const x = box.width * (i / 14 - 0.5);
    const y = -r;
    dot.animate(
      [
        { transform: "scale(.3)" },
        { opacity: 1, offset: 0.45 },
        {
          transform: "translate(" + x + "px," + y + "px) rotate(150deg)",
          opacity: 0
        }
      ],
      { duration: 500, fill: "forwards" }
    );
  }
  setTimeout(() => fx.remove(), 500);
}

// app/mentor.js
function advice(g, ply, busy = false) {
  if (busy) return "\u3057\u3070\u3057\u304A\u5F85\u3061\u3092";
  const current = g.scores[ply];
  if (current?.preview || !settled(current)) return "\u307E\u3060\u5224\u65AD\u306F\u4FDD\u7559\u3060\u306A\u3002";
  if (current.unit === "end") return current.text || "\u7D42\u5C40\u3060\u306A\u3002";
  const sign = g.side === "black" ? 1 : -1;
  const mine = ply % 2 === 0 === (sign === 1);
  const score = current.score * sign;
  if (current.unit === "mate") {
    if (mine && score > 0) return "\u8A70\u3093\u3067\u3044\u308B\u306A\u3002";
    if (!mine && score < 0 && ply) return "\u8A70\u307F\u304C\u898B\u3048\u3066\u3044\u306A\u3044\u306E\u304B\uFF1F";
    return score > 0 ? "\u3053\u3061\u3089\u306B\u8A70\u307F\u7B4B\u304C\u3042\u308B\u306A\u3002" : "\u76F8\u624B\u306B\u8A70\u307F\u7B4B\u304C\u3042\u308B\u306A\u3002";
  }
  if (!mine && ply > 0) {
    const judgment = grade(g, ply);
    if (judgment === "\u5927\u60AA\u624B" || judgment === "\u60AA\u624B") return "\u7518\u3048\u305F\u624B\u3060\u306A\u3002";
    if (judgment === "\u7591\u554F\u624B") return "\u3044\u307E\u3044\u3061\u306A\u624B\u3060\u306A\u3002";
  }
  if (score >= 1e3) return "\u3053\u308C\u306F\u52DD\u3061\u5207\u3089\u306A\u3044\u3068\u3044\u3051\u306A\u3044\u306A\u3002";
  if (score >= 300) return "\u307E\u3060\u6CB9\u65AD\u3067\u304D\u306A\u3044\u306A\u3002";
  if (score <= -1e3) return "\u3053\u308C\u306F\u53B3\u3057\u3044\u306A\u3002";
  if (score <= -300) return "\u72B6\u6CC1\u304C\u826F\u304F\u306A\u3044\u306A\u3002";
  return "\u307E\u305A\u307E\u305A\u306E\u5C40\u9762\u3060\u306A";
}

// app/results.js
var materials = [
  "hinoki",
  "kaya",
  "marble",
  "lacquer",
  "kaya",
  "hinoki",
  "lacquer",
  "marble"
];
function periodStart(months, now = /* @__PURE__ */ new Date()) {
  if (!months) return -Infinity;
  const d = new Date(now.getFullYear(), now.getMonth() - months, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(now.getDate(), last));
  return d.getTime();
}
function tally(rows) {
  const wins = rows.filter((g) => g.result === "\u52DD\u3061").length;
  const losses = rows.filter((g) => g.result === "\u8CA0\u3051").length;
  return {
    wins,
    losses,
    draws: rows.length - wins - losses,
    rate: wins + losses ? Math.round(100 * wins / (wins + losses)) + "%" : "\u2014"
  };
}
function results(rows, months = 0, now = /* @__PURE__ */ new Date()) {
  const since = periodStart(months, now);
  const sorted = rows.filter((g) => g.startPly == null && g.finished <= +now).sort((a, b) => a.finished - b.finished || a.id.localeCompare(b.id));
  let rating = 1500, start2 = 1500;
  const games = [], trend = [];
  for (const g of sorted) {
    const cpu2 = 1500 + 100 * (g.level - 3);
    const actual = g.result === "\u52DD\u3061" ? 1 : g.result === "\u8CA0\u3051" ? 0 : 0.5;
    rating += 32 * (actual - 1 / (1 + 10 ** ((cpu2 - rating) / 400)));
    if (g.finished < since) start2 = rating;
    else {
      games.push(g);
      trend.push(Math.round(rating));
    }
  }
  return {
    games,
    trend: [Math.round(start2), ...trend],
    rating: Math.round(rating),
    change: Math.round(rating) - Math.round(start2),
    ...tally(games)
  };
}

// app/books.js
var bookCache = "jyuku-books-v3";
var partitions = 64;
var path = (n) => "peta3.book." + n;
var recent = /* @__PURE__ */ new Map();
var pending = /* @__PURE__ */ new Map();
var size = 23;
function bookKey(sfen) {
  const [board, side2, hand] = sfen.split(" ");
  if (side2 === "b") return [board, side2, hand].join(" ");
  const swap = (s) => s.replace(
    /[a-zA-Z]/g,
    (c) => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()
  );
  const rotated = board.match(/\+?[a-zA-Z]|[1-9/]/g).reverse().join("");
  const hands = hand === "-" ? "-" : swap(hand.match(/(?:\d+)?[a-z]/g)?.join("") || "") + swap(hand.match(/(?:\d+)?[A-Z]/g)?.join("") || "");
  return swap(rotated) + " b " + hands;
}
function rotateMove(usi) {
  return usi.replace(
    /([1-9])([a-i])/g,
    (_, file, rank) => String(10 - Number(file)) + String.fromCharCode(202 - rank.charCodeAt(0))
  );
}
function rowOffset(data, hash) {
  if (data.byteLength % size) throw Error("\u5B9A\u8DE1\u30C7\u30FC\u30BF\u306E\u4E0D\u6574\u5408");
  let lo = 0, hi = data.byteLength / size;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (data.getBigUint64(mid * size) < hash) lo = mid + 1;
    else hi = mid;
  }
  const at = lo * size;
  return at < data.byteLength && data.getBigUint64(at) === hash ? at : -1;
}
function candidates(data, hash, position2) {
  const at = rowOffset(data, hash);
  if (at < 0) return [];
  const rows = [];
  for (let i = at + 8; i < at + size; i += 5) {
    const code = data.getUint16(i);
    if (code === 65535) break;
    const raw = decodeMove(code);
    const usi = position2.color === "white" ? rotateMove(raw) : raw;
    const m = position2.createMoveByUSI(usi);
    if (!m || !position2.isValidMove(m)) continue;
    const score = data.getInt8(i + 2) * 65536 + data.getUint16(i + 3);
    rows.push({ unit: "cp", score, pv: [usi], depth: 0 });
  }
  return rows;
}
async function read(n, signal) {
  const response = await fetch(path(n), { signal });
  if (!response.ok) throw Error("\u5B9A\u8DE1\u306E\u53D6\u5F97\u5931\u6557");
  const data = new DataView(await response.arrayBuffer());
  if (!data.byteLength || data.byteLength % size)
    throw Error("\u5B9A\u8DE1\u30C7\u30FC\u30BF\u306E\u4E0D\u6574\u5408");
  if (recent.size >= 4) recent.delete(recent.keys().next().value);
  recent.set(n, data);
  return data;
}
async function positionData(sfen, signal) {
  const key3 = new DataView(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(bookKey(sfen))
    )
  );
  const n = key3.getUint8(0) >> 2;
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (recent.has(n)) return { data: recent.get(n), hash: key3.getBigUint64(0) };
  let entry = pending.get(n);
  if (!entry || entry.controller.signal.aborted) {
    const controller = new AbortController();
    entry = { controller, users: 0 };
    const timeout = setTimeout(() => controller.abort(), 4e3);
    const current = entry;
    entry.promise = read(n, controller.signal).finally(() => {
      clearTimeout(timeout);
      if (pending.get(n) === current) pending.delete(n);
    });
    pending.set(n, entry);
  }
  entry.users++;
  let abort;
  try {
    const data = await (signal ? Promise.race([
      entry.promise,
      new Promise((_, reject) => {
        abort = () => reject(new DOMException("Aborted", "AbortError"));
        signal.addEventListener("abort", abort, { once: true });
        if (signal.aborted) abort();
      })
    ]) : entry.promise);
    return { data, hash: key3.getBigUint64(0) };
  } finally {
    if (abort) signal.removeEventListener("abort", abort);
    if (--entry.users === 0 && pending.get(n) === entry)
      entry.controller.abort();
  }
}
async function hasBookPosition(sfen, signal) {
  const { data, hash } = await positionData(sfen, signal);
  return rowOffset(data, hash) >= 0;
}
async function lookup(position2, id = "peta", signal) {
  if (id === "none") return [];
  const sfen = position2.sfen.split(" ").slice(0, 3).join(" ");
  const { data, hash } = await positionData(sfen, signal);
  if (position2.sfen.split(" ").slice(0, 3).join(" ") !== sfen) return [];
  return candidates(data, hash, position2);
}
async function cacheBooks(report) {
  const cache = await caches.open(bookCache);
  for (let i = 0; i < partitions; i++) {
    const url = path(i);
    if (!await cache.match(url)) {
      const response = await fetch(url);
      if (!response.ok) throw Error(url);
      if (!await cache.match(url)) await cache.put(url, response);
    }
    report(Math.round((i + 1) / partitions * 100));
  }
}

// app/analysis.js
var value = (r) => r.unit === "cp" ? r.score : Math.sign(r.score) * 1e5;
var Stability = class {
  samples = [];
  probabilities = [];
  scoreStable(row) {
    const values2 = this.probabilities;
    return values2.length === 3 && values2[2].depth === row.depth && values2[2].score === row.score && Math.max(...values2.map((r) => r.p)) - Math.min(...values2.map((r) => r.p)) <= spread;
  }
  accept(rows, count = 3) {
    const first = rows[0];
    if (rows.length !== count || first.depth < 12 || rows.some((r) => r.depth !== first.depth || r.bound || !r.pv[0]))
      return false;
    if (new Set(rows.map((r) => r.pv[0])).size !== count) return false;
    const prev = this.probabilities.at(-1);
    if (first.unit !== "cp") this.probabilities = [];
    else if (prev?.depth !== first.depth) {
      if (prev?.depth + 1 !== first.depth) this.probabilities = [];
      this.probabilities.push({
        depth: first.depth,
        score: first.score,
        p: expected(first.score)
      });
      this.probabilities = this.probabilities.slice(-3);
    }
    const signature = first.unit + ":" + first.pv[0] + ":" + rows.map((r) => r.pv[0]).sort().join();
    const last = this.samples.at(-1);
    if (last?.depth === first.depth) return false;
    if (!last || last.depth + 1 !== first.depth || last.signature !== signature)
      this.samples = [];
    this.samples.push({ signature, depth: first.depth, score: first.score });
    this.samples = this.samples.slice(-3);
    const vals = this.samples.map((r) => r.score);
    return vals.length === 3 && (first.unit === "cp" ? Math.max(...vals) - Math.min(...vals) <= 9 : vals.every((v) => v === first.score));
  }
};
var Analyst = class {
  constructor(game2, onUpdate, options2 = {}) {
    this.g = game2;
    this.update = onUpdate;
    this.runners = options2.runners || [new Search(), new Search()];
    for (const runner of this.runners) runner.evaluation = true;
    this.jobs = [null, null];
    this.attempts = /* @__PURE__ */ new Map();
    game2.budgets ??= [];
    this.focusOnly = options2.focusOnly;
    this.count = options2.count || (() => 3);
    this.book = options2.book;
    this.paused = true;
  }
  stop(i) {
    const job = this.jobs[i];
    this.jobs[i] = null;
    clearTimeout(job?.bookTimer);
    job?.bookController?.abort();
    (job?.runner || this.runners[i]).stop();
    job?.resolve();
  }
  pause(dispose = true) {
    this.paused = true;
    this.stop(1);
    this.stop(0);
    if (dispose) for (const runner of this.runners) runner.dispose?.();
  }
  focus(ply, replay) {
    if (this.ply !== ply || this.replay !== replay) this.stop(0);
    this.ply = ply;
    this.replay = replay;
    this.paused = false;
    if (this.jobs[1]?.ply === ply) this.stop(1);
    this.schedule();
  }
  schedule() {
    if (this.paused) return;
    const { g, ply, replay } = this;
    const priority = /* @__PURE__ */ new Map(), urgent = new Set(g.marks), recheck = /* @__PURE__ */ new Set();
    for (let p = 1; p <= g.moves.length; p++) {
      const j = judge(g, p);
      if (!j || p % 2 !== (g.side === "black" ? 1 : 0)) continue;
      const important = j.candidate === "\u60AA\u624B" || j.candidate === "\u5927\u60AA\u624B" || j.borderline;
      for (const i of [p - 1, p]) {
        if (important || j.pending && g.scores[i]) urgent.add(i);
        if (j.pending && g.scores[p - 1]?.stable && g.scores[p]?.stable)
          recheck.add(i);
        priority.set(i, Math.max(priority.get(i) || 0, j.loss || 0));
      }
    }
    const seconds = (p) => urgent.has(p) || replay && p === ply ? 30 : 5;
    const needed = (p) => !validBookSet(g.scores[p]) && (!g.scores[p]?.stable || recheck.has(p)) && g.scores[p]?.unit !== "end" && Math.max(this.attempts.get(p) || 0, g.budgets[p] || 0) < seconds(p);
    if (ply >= 0 && !this.jobs[0] && needed(ply))
      this.start(0, ply, seconds(ply));
    if (this.focusOnly || this.jobs[1]) return;
    const pending2 = Array.from({ length: g.moves.length + 1 }, (_, p) => p).filter(
      (p) => p !== ply && needed(p) && (replay || urgent.has(p) || !g.scores[p])
    ).sort(
      (a, b) => (priority.get(b) || 0) - (priority.get(a) || 0) || Number(urgent.has(b)) - Number(urgent.has(a)) || a - b
    );
    if (pending2.length) this.start(1, pending2[0], seconds(pending2[0]));
  }
  start(slot, ply, seconds) {
    const g = this.g, test = new Stability();
    const job = this.jobs[slot] = { ply, seconds };
    job.done = new Promise((resolve) => {
      job.resolve = resolve;
    });
    const deadline = performance.now() + seconds * 1e3;
    const bookCount = this.count(ply, g);
    const count = this.live ? Math.min(1, bookCount) : bookCount;
    const position2 = "position startpos" + (ply ? " moves " + g.moves.slice(0, ply).join(" ") : "");
    const finish2 = (rows = [], stable = false, completed = false) => {
      if (this.jobs[slot] !== job) return;
      record2(rows, stable);
      if (this.live && completed && rows.length && g.scores[ply]?.depth === rows[0].depth && g.scores[ply]?.pv?.[0] === rows[0].pv[0])
        g.scores[ply].liveDone = true;
      this.stop(slot);
      this.attempts.set(ply, seconds);
      if (!this.live && rows.length && g.scores[ply] && !g.scores[ply].book)
        g.budgets[ply] = Math.max(g.budgets[ply] || 0, Math.floor(seconds));
      this.schedule();
      this.update(ply, true);
    };
    function record2(rows, stable = false) {
      if (!rows.length || rows[0].bound) return;
      const lines2 = rows.filter((r) => !r.bound && r.depth === rows[0].depth && r.pv[0]).map((r) => ({
        depth: r.depth,
        unit: r.unit,
        score: r.score * (ply % 2 ? -1 : 1),
        pv: r.pv.slice(0, 8)
      }));
      if (!lines2.length) return;
      const old = g.scores[ply];
      if (old?.unit === "end" || validBookSet(old) || old?.stable && !stable)
        return;
      if (g.inherited) delete g.inherited[ply];
      const first = lines2[0];
      if (!stable && old && first.depth < old.depth) return;
      if (lines2.length !== count || new Set(lines2.map((l) => l.pv[0])).size !== count) {
        if (old?.lines?.length === count) {
          if (first.depth >= (old.preview?.depth ?? old.depth))
            old.preview = first;
        } else {
          g.scores[ply] = {
            ...first,
            lines: [first],
            partial: true,
            stable: false
          };
        }
        return;
      }
      const next = g.scores[ply] = { ...first, lines: lines2, stable };
      if (!stable && old?.preview?.depth > first.depth)
        next.preview = old.preview;
      if (test.scoreStable(rows[0])) next.scoreStable = true;
    }
    const search = () => {
      if (this.jobs[slot] !== job) return;
      let runner = this.runners[slot];
      if (this.live && slot === 1 && runner.initFailed) {
        if (this.jobs[0]) {
          this.jobs[0].done.then(search);
          return;
        }
        runner = this.runners[0];
      }
      job.runner = runner;
      const remaining2 = deadline - performance.now();
      if (remaining2 <= 0 || !count) return finish2();
      runner.run(
        position2,
        {
          count,
          analysis: true,
          ...this.live ? { nodes: 3e5, slot } : {},
          threads: !this.live && slot === 0 ? threadCount(
            globalThis.navigator?.hardwareConcurrency || 1,
            this.replay
          ) : 1
        },
        (rows, _, stats) => finish2(rows, false, stats?.completed),
        (rows) => {
          if (this.jobs[slot] !== job) return;
          if (!this.live && test.accept(rows, count)) return finish2(rows, true);
          record2(rows);
          this.update(ply, false);
        },
        () => {
          if (this.live && slot === 1 && runner === this.runners[1] && runner.initFailed)
            search();
          else finish2();
        },
        remaining2
      );
    };
    if (!count) queueMicrotask(() => finish2());
    else if (this.book) {
      let decided = false;
      job.bookController = new AbortController();
      const receive = (entries = []) => {
        if (decided || this.jobs[slot] !== job) return;
        decided = true;
        clearTimeout(job.bookTimer);
        job.bookController.abort();
        entries = Array.isArray(entries) ? entries : [];
        const lines2 = entries.slice(0, bookCount).filter((r) => r?.pv?.[0]).map((r) => ({
          unit: r.unit,
          depth: r.depth,
          score: r.score * (ply % 2 ? -1 : 1),
          pv: r.pv.slice(0, 8)
        }));
        const result = { ...lines2[0], lines: lines2, book: true, stable: false };
        if (lines2.length && entries.slice(0, bookCount).every(validBookValue) && validBookSet(result)) {
          g.scores[ply] = result;
          if (g.inherited) delete g.inherited[ply];
          finish2();
        } else search();
      };
      job.bookTimer = setTimeout(
        receive,
        Math.max(0, Math.min(1500, deadline - performance.now()))
      );
      try {
        Promise.resolve(this.book(ply, g, job.bookController.signal)).then(
          receive,
          () => receive()
        );
      } catch {
        receive();
      }
    } else search();
    return job;
  }
};
var LiveAnalyst = class extends Analyst {
  live = true;
  schedule() {
  }
  inherit(ply) {
    if (reuseCandidateValue(this.g, ply)) this.update(ply, false);
  }
  playerTurn(ply) {
    this.paused = false;
    this.inherit(ply);
    if (this.jobs[0]?.ply === ply) return;
    this.stop(0);
    if (!this.g.scores[ply]?.liveDone && !settled(this.g.scores[ply]) && !this.attempts.has(ply))
      this.start(0, ply, 5);
  }
  async cpuTurn(ply, deadline) {
    this.paused = false;
    if (this.jobs[0]?.ply !== ply - 1) this.stop(0);
    this.inherit(ply);
    const left = Math.min(5e3, deadline - performance.now());
    if (left > 0 && !this.g.scores[ply]?.liveDone && !settled(this.g.scores[ply]) && !this.attempts.has(ply))
      this.start(1, ply, left / 1e3);
    const jobs = this.jobs.slice();
    let timer2;
    await Promise.race([
      Promise.all(jobs.map((j) => j?.done)),
      new Promise((resolve) => {
        timer2 = setTimeout(resolve, Math.max(0, left));
      })
    ]);
    clearTimeout(timer2);
    jobs.forEach((j, i) => {
      if (j && this.jobs[i] === j) this.stop(i);
    });
  }
};

// app/motion.js
var types = [
  "balance",
  "active",
  "calm",
  "balance",
  "active",
  "calm",
  "active",
  "balance"
];
var gestureMs = 3e3;
var styles2 = {
  calm: { rate: 1.36, breathe: 3.2, sway: 4.2, tilt: 1.9 },
  active: { rate: 2.25, breathe: 5, sway: 8, tilt: 3.6 },
  balance: { rate: 1.72, breathe: 4, sway: 6, tilt: 2.7 }
};
var clamp = (t) => Math.max(0, Math.min(1, t));
function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
function situation(score, previous) {
  if (score >= 300 || score > 180 && previous === "ahead") return "ahead";
  if (score <= -300 || score < -180 && previous === "behind") return "behind";
  return "even";
}
var fade = (t) => (1 - Math.cos(Math.PI * clamp(t))) / 2;
var release2 = {
  fist: 1050,
  wrist: 1050,
  shoulder: 930,
  x: 930,
  roll: 930,
  lean: 930,
  angle: 800,
  y: 800,
  hair: 660
};
var Motion = class {
  base = "even";
  candidate = "even";
  since = 0;
  event = null;
  constructor(id) {
    this.type = types[id];
  }
  score(cp, now) {
    const state = situation(cp, this.base);
    if (state !== this.candidate) {
      this.candidate = state;
      this.since = now;
    }
  }
  react(event, now, preview = false) {
    if (this.end) return;
    this.previous = this.event ? this.sample(now) : null;
    this.event = event;
    this.at = now;
    this.end = !preview && (event === "win" || event === "lose");
  }
  sample(now) {
    if (now - this.since >= 550) this.base = this.candidate;
    const age = now - this.at;
    if (!this.end && age >= gestureMs) this.event = null;
    const t = now / 1e3;
    const rest = pose(this.type, this.base, t, 0);
    if (!this.event) return rest;
    const gesture = pose(this.type, this.event, t, age / 1e3);
    const enter = fade(age / (this.event === "good" ? 280 : 500));
    for (const key3 in rest) {
      const leave2 = this.end ? 1 : fade((gestureMs - age) / (release2[key3] || 740));
      const start2 = this.previous?.[key3] ?? rest[key3];
      const upper = start2 + (gesture[key3] - start2) * enter;
      rest[key3] += (upper - rest[key3]) * leave2;
    }
    if (enter === 1) this.previous = null;
    return rest;
  }
};
function pulse(t, start2, peak, finish2) {
  return ease((t - start2) / (peak - start2)) * ease((finish2 - t) / (finish2 - peak));
}
function pose(type, state, t, age) {
  const { rate, breathe, sway, tilt } = styles2[type];
  const live = type === "active", calm = type === "calm";
  const beat = t * rate, breath = Math.sin(beat);
  const scan = Math.sin(beat * 0.52);
  const look = pulse(t % (live ? 4.4 : 6.2), 0.3, 1.6, 3.7);
  const dip = pulse(age, 0.34, 0.84, 1.52), settle = pulse(age, 1.46, 2.07, 2.72);
  const recoil = pulse(age, 0, 0.29, 1.14);
  const laugh = pulse(age, 0.18, 0.54, 0.95) + 0.8 * pulse(age, 0.86, 1.19, 1.55) + 0.5 * pulse(age, 1.5, 1.83, 2.22);
  const base = {
    x: sway * Math.sin(beat * 0.81),
    roll: tilt * 0.62 * Math.sin(beat * 0.81 - 0.23),
    wrist: 0,
    shoulder: -breathe * breath,
    y: -breath * 2.1,
    angle: tilt * Math.sin(beat * 0.58),
    hair: 0.65 * sway * Math.sin(beat - 0.74),
    lean: 0,
    brow: 0,
    lid: 0,
    smile: 0,
    surprise: 0,
    worry: 0,
    tears: 0,
    grimace: 0,
    fist: 0,
    smirk: 0,
    jaw: 0
  };
  switch (state) {
    case "even":
      base.angle += look * (live ? -4 : 3);
      base.y += look * (live ? 6 : 4);
      base.lean = 0.018 * look;
      base.x += look * (live ? 7 : -5);
      break;
    case "behind":
      base.x += scan * (live ? 12 : 7);
      base.roll += scan * (live ? 3 : 1.8);
      base.y += look * 7;
      base.shoulder += look * 4;
      base.angle += scan * 3;
      base.lid = calm ? 0.45 : 0.05;
      base.worry = live ? 1 : 0.6;
      base.brow = calm ? 2 : 0;
      base.angle += calm ? -2 : live ? -3 : 7;
      base.lean = live ? 0.055 : 0.018;
      base.y += live ? 8 : 4;
      break;
    case "ahead":
      base.x -= look * (live ? 13 : 8);
      base.angle += scan * 4;
      base.roll -= look * 3;
      base.y += look * 6;
      base.lean = -0.026 * look;
      base.smile = live ? 1 : calm ? 0.43 : 0.8;
      base.lid = calm ? 0.35 : 0.08;
      base.shoulder += live ? -4 : 3;
      base.y -= live ? 5 : 2;
      base.angle += live ? -4 : 2;
      break;
    case "good":
      base.brow = -3;
      base.surprise = calm ? 0.48 : 1;
      if (calm) {
        base.y += 16 * dip + 7 * settle - 5 * recoil;
        base.shoulder += 6 * dip;
        base.angle += 5 * recoil - 6 * dip;
        base.x += 7 * dip;
        base.lid = 0.62 * dip;
        base.surprise *= 1 - dip;
      } else if (live) {
        base.x += -21 * recoil + 10 * dip - 7 * settle;
        base.roll += -5 * recoil + 3 * dip;
        base.y += -10 * recoil + 11 * dip - 4 * settle;
        base.lean = -0.1 * recoil + 0.033 * dip;
        base.angle += -10 * recoil + 5 * dip - 5 * settle;
        base.shoulder += -6 * recoil + 5 * dip;
        base.worry = 1;
        base.tears = ease(age * 2);
      } else {
        base.x += 14 * recoil - 9 * dip;
        base.angle += 8 * recoil - 6 * dip + 4 * settle;
        base.lean = -0.06 * recoil + 0.05 * dip;
        base.y += -8 * recoil + 9 * dip + 6 * settle;
        base.shoulder += 4 * dip;
      }
      break;
    case "bad":
      base.smile = calm ? 0.42 : 1;
      base.lid = calm ? 0.58 : 0.12;
      if (calm) {
        base.smirk = ease(age);
        base.angle -= 4 + 5 * dip;
        base.x -= 12 * ease(age / 1.4);
        base.roll -= 3 * ease(age / 1.4);
        base.y += 8 * recoil - 5 * dip + 5 * settle;
      } else if (live) {
        base.jaw = 0.2 + 0.8 * laugh;
        base.shoulder += 9 * laugh - 3;
        base.y += 16 * laugh - 7;
        base.x += 12 * dip - 9 * settle;
        base.angle += 7 * recoil - 5 * dip + 6 * settle;
        base.lean = 0.055 * laugh - 0.03;
      } else {
        base.y += 16 * dip + 9 * settle - 6 * recoil;
        base.shoulder += 5 * dip + 3 * settle;
        base.x -= 10 * dip;
        base.angle += 5 * recoil - 6 * dip;
        base.lid += 0.5 * dip;
      }
      break;
    case "win":
      base.smile = 1;
      base.lid = calm ? 0.28 : 0;
      base.shoulder -= calm ? 1 : 4;
      base.y -= live ? 7 : 3;
      base.angle += calm ? -4 : live ? -6 : 1;
      const lift = pulse(age, 0.12, 0.58, 1.25);
      base.x += (live ? 14 : 8) * lift - 7 * settle;
      base.roll += (live ? 4 : 2) * lift - 2 * settle;
      base.y += 9 * recoil - 5 * lift + (calm ? 9 : 6) * settle;
      base.angle += 5 * dip - 4 * settle;
      base.lean = -0.035 * lift;
      if (live) {
        base.fist = ease((age - 0.08) / 0.43);
        base.wrist = -24 * lift + 16 * dip - 21 * settle;
        base.jaw = 0.8;
        base.shoulder += 5 * dip - 3 * settle;
      }
      break;
    case "lose":
      base.worry = live ? 1 : 0.55;
      base.lid = live ? 0.32 : calm ? 1 : 0.72;
      base.shoulder += live ? 0 : 7 * ease(age);
      base.y += live ? 6 : 12 * ease(age);
      base.angle += calm ? 4 : live ? 6 : -8;
      const bow = ease((age - 0.35) / 1.15);
      base.x += -9 * recoil + (live ? 13 : 7) * bow;
      base.roll += -3 * recoil + 3 * bow;
      base.lean = 0.032 * bow - 0.045 * recoil;
      base.y += -8 * recoil + 5 * bow - 5 * settle;
      base.shoulder += 5 * bow - 3 * settle;
      base.angle += 4 * bow - 6 * recoil;
      if (live) {
        base.fist = ease(age * 2);
        base.grimace = 1;
        base.wrist = -18 * dip + 23 * bow + 3 * Math.sin(age * 22) * settle;
        base.x += Math.sin(age * 32) * 0.9;
      } else if (!calm) base.jaw = dip * 0.55;
      break;
  }
  if (["good", "bad", "win", "lose"].includes(state)) {
    const lead = pulse(age, 0.22, 0.7, 1.38) + 0.65 * pulse(age, 1.35, 1.88, 2.54);
    base.roll += (live ? 3 : 1.8) * (lead - recoil);
    base.shoulder += 3 * lead;
    base.hair += (live ? 4 : 2.8) * (pulse(age, 0.52, 1.03, 1.74) - settle);
  }
  base.hair += 2.8 * (pulse(age, 0.21, 0.54, 1.35) - recoil) * Number(state === "good" || state === "bad");
  return base;
}

// app/puppet.js
var anatomy = [
  {
    cx: 167,
    eye: 117,
    lip: 161,
    head: "M0 0H312V199H204L190 184Q167 204 144 184L130 198H0Z",
    lock: "M80 118L100 119 100 170 80 170Z",
    pivot: [90, 118]
  },
  {
    cx: 159,
    eye: 109,
    lip: 157,
    head: "M0 0H312V171H198L184 177Q159 207 135 178L120 171H0Z",
    lock: "M36 36L83 26 70 68 55 79 35 87Z",
    pivot: [70, 48]
  },
  {
    cx: 156,
    eye: 116,
    lip: 161,
    head: "M0 0H312V136L260 182 227 151 185 178Q157 208 129 178L94 148 73 132H0Z",
    lock: "M225 110L236 113 239 173 224 173Z",
    pivot: [230, 110]
  }
];
var rad = Math.PI / 180;
function shape(c, d, color, stroke, width = 1) {
  const p = new Path2D(d);
  if (color) {
    c.fillStyle = color;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
}
function rotate2(c, x, y, deg) {
  c.translate(x, y);
  c.rotate(deg * rad);
  c.translate(-x, -y);
}
function arm(c, m, level) {
  if (m.fist < 0.01) return;
  c.save();
  const x = 55 + 19 * m.grimace, y = 342 - m.fist * (181 - 46 * m.grimace) + m.wrist;
  c.translate(x, y);
  c.rotate((-13 + m.wrist * 0.25 + 23 * m.grimace + 9 * (1 - m.fist)) * rad);
  const ink = "#733c36", skin = "#ffdfc7";
  shape(c, "M-15 12L-18 70H31L15 8Z", skin, ink, 1.6);
  shape(c, "M-16 11L-17 32 15 37 16 9Z", "#e9ac90");
  shape(c, "M-23 33Q4 39 26 30L45 205H-47Z", "#fff3db", "#402835", 1.8);
  shape(
    c,
    "M-31 40Q0 54 34 36L69 228H-77L-45 98Z",
    fabrics[level],
    "#262334",
    2
  );
  shape(c, "M-32 48Q0 60 35 44M-33 54Q1 67 36 50", null, seams[level], 2.4);
  shape(c, "M-31 59L-5 96 -19 89 -40 152Z", "#17152966");
  c.translate(0, 10 - 9 * m.fist);
  shape(
    c,
    "M-22 -12Q-28 -7 -21 8L-14 22Q-2 28 14 21L23 7Q29 -8 18 -17Z",
    skin,
    ink,
    1.5
  );
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(-20 + 11 * i, [0, -5, -6, -3][i]);
    c.rotate((i - 2) * 0.07);
    shape(
      c,
      "M-4 -10Q-4 -19 4 -18Q10 -18 10 -11L10 0Q10 7 2 6Q-5 6 -4 0Z",
      skin,
      ink,
      1.35
    );
    shape(c, "M-3 -2Q3 0 9 -3L9 0Q6 7 -2 4Z", "#edb496");
    c.restore();
  }
  shape(
    c,
    "M19 16Q28 11 25 3L16 -10Q11 -15 7 -10L-5 -2Q-8 3 -1 5Q5 6 11 1L13 9",
    skin,
    ink,
    1.6
  );
  shape(c, "M-5 -1L1 -4Q5 -3 2 2", "#ffede3", "#cf917d", 0.8);
  c.restore();
}
function face(c, img, a, m, blink2) {
  const { cx: x, eye: y, lip } = a;
  function patch(row, left, top, w, h, amount, dy = 0, scale = 1) {
    if (amount <= 1e-3) return;
    c.save();
    c.globalAlpha = Math.min(1, amount);
    c.drawImage(
      img,
      left,
      row * 312 + top,
      w,
      h,
      left,
      top + dy + h * (1 - scale) / 2,
      w,
      h * scale
    );
    c.restore();
  }
  const lid = Math.max(blink2, m.lid);
  for (const side2 of [-1, 1]) {
    const mid = x + side2 * 28;
    const left = mid - 20;
    if (lid > 0.79) {
      patch(1, left, y - 15, 40, 31, 1);
    } else {
      const height = 1 - lid * 0.64;
      if (lid > 0) patch(1, left, y - 14, 40, 28, 1);
      const row = m.surprise > 0.45 ? 2 : m.smile > 0.63 ? 3 : 0;
      patch(row, left, y - 14, 40, 28, 1, lid * 1.4, height);
      c.save();
      rotate2(
        c,
        mid - side2 * 12,
        y - 17,
        side2 * (m.worry * 13 - m.surprise * 3)
      );
      patch(2, left, y - 25, 40, 13, m.surprise, m.brow);
      patch(0, left, y - 24, 40, 14, m.worry, m.brow - 3 * m.worry);
      c.restore();
    }
    if (m.tears > 0.01) {
      c.save();
      c.globalAlpha = m.tears;
      c.translate(mid, y + 6);
      c.scale(side2, 1);
      shape(c, "M-9 0Q1 3 14 -1Q13 6 4 4Z", "#c6eeffda", "#effcff");
      shape(c, "M12 3Q8 12 13 11Q17 10 12 3Z", "#9dd7ee", "#fff");
      c.restore();
    }
  }
  const speaking = m.surprise > 0.42;
  if (speaking) patch(2, x - 23, lip - 10, 46, 22, 1);
  else if (m.smile > 0.2)
    patch(3, x - 24, lip - 10, 48, 22, Math.min(1, m.smile * 1.8));
  if (speaking) return;
  if (m.worry > 0.05 || m.smirk > 0.05 || m.grimace > 0.05 || m.jaw > 0.05) {
    c.save();
    c.translate(x, lip);
    c.globalAlpha = Math.min(
      1,
      Math.max(m.worry, m.smirk, m.grimace, m.jaw * 2)
    );
    const ink = "#803c38";
    c.drawImage(img, x - 18, lip - 8, 35, 4, -18, -4, 35, 10);
    if (m.grimace > 0.2) {
      shape(
        c,
        "M-16 4Q-11 -5 0 -4Q12 -5 17 4Q10 1 0 2Q-10 1 -16 4Z",
        "#fff8ed",
        ink,
        1.35
      );
      shape(c, "M-12 0Q0 -2 13 0", null, "#b9988b");
    } else if (m.jaw > 0.05 && m.smile > 0.5) {
      shape(
        c,
        "M-19 -2Q0 3 19 -2Q0 " + (10 + 16 * m.jaw) + " -19 -2",
        "#8f383c",
        ink
      );
      shape(c, "M-17 -1Q0 2 17 -1Q0 8 -17 -1", "#fff9f1");
    } else if (m.jaw > 0.05) {
      shape(c, "M-6 0Q-1 -3 6 0Q1 5 -6 0", "#994643", ink);
    } else if (m.smirk > 0.05) {
      shape(c, "M-10 0Q6 4 17 -5", null, ink, 1.25);
    } else {
      shape(c, "M-15 0 Q0 -3 15 0", null, "#ffdfcb", 5);
      shape(c, "M-13 1Q0 -2 13 1", null, ink, 1.25);
    }
    c.restore();
  }
}
async function model(id, rank) {
  const cloth = new Image();
  cloth.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    haori(id, rank).replace("<svg ", '<svg width="624" height="624" ')
  );
  const [{ canvas: img }] = await Promise.all([parts(id), cloth.decode()]);
  const a = anatomy[id], x = a.cx;
  const head = new Path2D(a.head), lock = new Path2D(a.lock);
  const body = new Path2D("M0 0H312V312H0Z " + a.head);
  const skin = id === 1 ? "#ffdfc6" : "#ffe4d8";
  const layer = document.createElement("canvas");
  layer.width = layer.height = 312;
  const b = layer.getContext("2d");
  if (id === 2) {
    b.drawImage(img, 61, 113, 66, 80, 61, 113, 66, 80);
    b.drawImage(img, 184, 113, 77, 80, 184, 113, 77, 80);
  }
  b.save();
  b.clip(body, "evenodd");
  b.drawImage(img, 0, 0);
  b.restore();
  b.globalCompositeOperation = "source-atop";
  b.drawImage(cloth, 0, 0, 312, 312);
  return (canvas, m, blink2) => {
    const c = canvas.getContext("2d"), scale = canvas.width / 312;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, 312, 312);
    c.save();
    c.translate(156, 312);
    c.scale(0.948, 0.948);
    c.translate(-156, -312);
    c.translate(x + m.x * 0.55, 312);
    c.rotate(0.087 * Math.tanh((m.roll * rad + m.x / 440) / 0.087));
    c.scale(1 + m.lean * 0.5, 1 - m.shoulder / 145);
    c.translate(-x, -312);
    c.drawImage(layer, 0, 0);
    c.drawImage(layer, 0, 308, 312, 4, 0, 311, 312, 22);
    c.fillStyle = skin;
    c.beginPath();
    c.ellipse(x, 168, id === 1 ? 33 : 21, 23, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    const neck = Math.min(9, Math.max(-4, m.y * 0.55));
    c.translate(0, neck + (id === 1 ? 6 : 4));
    const pitch = 1 - Math.max(0, m.y) * 3e-3;
    c.translate(x, 178);
    c.scale(1, pitch);
    c.translate(-x, -178);
    rotate2(c, x, 178, m.angle);
    c.translate(x, 168);
    c.scale(1 + m.lean, Math.min(1 + m.lean, 1.025 + m.shoulder / 160));
    c.translate(-x, -168);
    c.save();
    if (id === 1) {
      shape(
        c,
        "M107 6Q132 -9 151 -4Q178 -14 199 4L172 10Z",
        "#743c34",
        "#462329",
        1.25
      );
      shape(c, "M140 2Q174 -9 186 1Q177 -3 158 4Z", "#a15f4e");
    }
    c.clip(head);
    c.drawImage(img, 0, 0);
    face(c, img, a, m, blink2);
    c.restore();
    c.save();
    rotate2(c, ...a.pivot, m.hair - m.angle * 0.27);
    c.clip(lock);
    c.drawImage(img, 0, 0);
    c.restore();
    c.restore();
    arm(c, m, rank);
    c.restore();
  };
}

// app/actor.js
var reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function animate(target, id, rank) {
  if (id == null || id < 0 || id > 2 || reduceMotion()) return;
  const motion = new Motion(id), canvas = document.createElement("canvas");
  canvas.className = "actor puppet";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = canvas.height = 468;
  let render2, frame, disposed = false, last = -Infinity, nextBlink = performance.now() + 2200;
  let ending, finish2, timer2, pose2, interval = 1e3 / 30, slow = 0;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    const elapsed = now - last;
    if (elapsed < interval - 0.25) return;
    last = now;
    const start2 = performance.now();
    if (now - nextBlink > 175) nextBlink = now + 2800 + Math.random() * 2200;
    const blink2 = now < nextBlink ? 0 : Math.sin((now - nextBlink) * Math.PI / 175);
    const targetPose = motion.sample(now);
    const follow = 1 - Math.exp(-elapsed / (motion.event === "good" ? 70 : 125));
    if (!pose2) pose2 = targetPose;
    for (const key3 in pose2) pose2[key3] += (targetPose[key3] - pose2[key3]) * follow;
    render2(canvas, pose2, blink2);
    if (ending) {
      const { x, y, w, at } = ending;
      const fraction = ease((now - at) / 650);
      const size2 = Math.min(innerWidth * 0.92, innerHeight * 0.86, 560);
      const dx = (innerWidth / 2 - x - w / 2) * fraction, dy = (innerHeight / 2 - y - w / 2) * fraction;
      canvas.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + (1 + fraction * (size2 / w - 1)) + ")";
    }
    if (performance.now() - start2 > 10 && ++slow === 8) {
      interval = 1e3 / 20;
      canvas.width = canvas.height = 312;
    }
  }
  function visibility() {
    cancelAnimationFrame(frame);
    if (document.hidden) {
      finish2?.();
      return;
    }
    if (render2 && !disposed) frame = requestAnimationFrame(loop);
  }
  function destroy() {
    disposed = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer2);
    document.removeEventListener("visibilitychange", visibility);
    canvas.remove();
    finish2?.();
  }
  model(id, rank).then((draw) => {
    if (disposed) return;
    render2 = draw;
    render2(canvas, motion.sample(performance.now()), 0);
    target.replaceChildren(canvas);
    document.addEventListener("visibilitychange", visibility);
    visibility();
  }).catch(destroy);
  return {
    destroy,
    score(cp) {
      motion.score(cp, performance.now());
    },
    react(good) {
      motion.react(good ? "good" : "bad", performance.now());
    },
    outcome(won) {
      if (!render2 || document.hidden || disposed || reduceMotion()) return;
      const { x, y, width: w } = canvas.getBoundingClientRect();
      if (!w) return;
      ending = { x, y, w, at: performance.now() };
      motion.react(won ? "win" : "lose", ending.at);
      canvas.className = "final-pose";
      Object.assign(canvas.style, {
        left: x + "px",
        top: y + "px",
        width: w + "px",
        height: w + "px"
      });
      document.body.append(canvas);
      return new Promise((resolve) => {
        finish2 = resolve;
        timer2 = setTimeout(resolve, gestureMs);
      });
    }
  };
}

// app/main.js
var openingId;
function pressed(el, on) {
  el.setAttribute("aria-pressed", String(!!on));
}
function selectOne(buttons, selected) {
  for (const b of buttons) pressed(b, b === selected);
}
function toggleMark(g, ply) {
  const has = g.marks.includes(ply);
  g.marks = has ? g.marks.filter((p) => p !== ply) : [...g.marks, ply].sort((a, b) => a - b);
  return !has;
}
var strategyName = (id) => strategies[id] || (id === "none" ? "\u5B9A\u8DE1\u306A\u3057" : "\u304A\u307E\u304B\u305B");
var $ = (id) => document.getElementById(id);
var node = (tag, text = "", cls = "") => {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  return el;
};
function button(text, cls, action) {
  const el = node("button", text, cls);
  el.onclick = action;
  return el;
}
var label = (c) => c === "black" ? "\u25B2 \u5148\u624B" : "\u25B3 \u5F8C\u624B";
var ranks2 = "\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D";
var cpu = new Search();
var flipped = false;
var wheelTimer;
var selectedMove;
var dragId;
var game;
var record;
var screen;
var index = 0;
var side = "random";
var rival = 0;
var selection = null;
var options = [];
var epoch = 0;
var actor;
var analyst;
var flashed = -1;
var flashTimer;
var idleTimer;
var saveTimer;
var noticeTimer;
var generation = 0;
var variation = null;
var task;
var taskList = [];
var solving = false;
var route;
var currentGames = [];
var setupGames = [];
var reviewRecord;
var scoreRevision = 0;
var graphKey;
var cpuBookController;
var bookTimer;
var saveFailures = 0;
var saveBlocked = false;
var cpuStatus = "";
var outcomeSaved = false;
var outcomePending = false;
var normalCpuMs = 9800;
var hardCpuMs = 2e4;
logEvent("startup", {
  version: "0.11.3",
  isolated: globalThis.crossOriginIsolated,
  navigation: performance.getEntriesByType("navigation")[0]?.type
});
flushDiagnostics();
window.addEventListener(
  "error",
  (e) => logEvent("error", { message: e.message })
);
window.addEventListener(
  "unhandledrejection",
  (e) => logEvent("rejection", { message: String(e.reason) })
);
var ongoing = () => game && !game.result;
var human = () => game && (screen === "tasks" || record.position.color === game.side) && (screen === "live" && ongoing() && !saveBlocked && !cpuStatus || screen === "tasks" && solving);
var person = (g) => rivals[g.rival]?.[0] || "CPU";
var about = (g) => person(g) + " " + levels[g.level];
function notice(text = "") {
  clearTimeout(noticeTimer);
  $("notice").textContent = text;
  $("notice").hidden = !text;
  if (text) noticeTimer = setTimeout(() => notice(), 4e3);
}
function closeModal(id) {
  if ($(id).open) $(id).close();
}
function showModal(id, cancel) {
  const dialog = $(id);
  dialog.oncancel = (e) => {
    e.preventDefault();
    if (cancel) cancel();
  };
  if (!dialog.open) dialog.showModal();
}
async function modalAction(id, errorId, action) {
  const dialog = $(id), buttons = [...dialog.querySelectorAll("button")];
  if (buttons.some((b) => b.disabled)) return;
  const error = $(errorId);
  buttons.forEach((b) => b.disabled = true);
  error.hidden = true;
  try {
    await action();
  } catch (e) {
    error.textContent = e?.name === "QuotaExceededError" ? "\u4FDD\u5B58\u5BB9\u91CF\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059\u3002\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : e?.message || "\u51E6\u7406\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
    error.hidden = false;
  } finally {
    buttons.forEach((b) => b.disabled = false);
  }
}
function confirmation(title, action, { message = "", yes = "\u306F\u3044", no = "\u3044\u3044\u3048", cancel, required = false } = {}) {
  $("confirmTitle").textContent = title;
  $("confirmMessage").textContent = message;
  $("confirmMessage").hidden = !message;
  $("confirmError").hidden = true;
  $("confirmYes").textContent = yes;
  $("confirmNo").textContent = no;
  $("confirmNo").hidden = required;
  const reject = () => {
    if ($("confirmNo").disabled || required) return;
    closeModal("confirmDialog");
    cancel?.();
  };
  $("confirmNo").onclick = reject;
  $("confirmYes").onclick = () => modalAction("confirmDialog", "confirmError", async () => {
    await action();
    closeModal("confirmDialog");
  });
  showModal("confirmDialog", reject);
}
async function persistArchive(g) {
  await archive(g);
}
function pauseForSave() {
  saveBlocked = true;
  epoch++;
  cpuBookController?.abort();
  cpu.dispose();
  analyst?.pause();
  cpuStatus = "\u4E00\u6642\u505C\u6B62\u4E2D";
  drawBoard();
  renderLive();
  confirmation(
    "\u4E00\u6642\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093",
    async () => {
      snapshot(game);
      saveFailures = 0;
      saveBlocked = false;
      cpuStatus = "";
      closeModal("confirmDialog");
      if (!document.hidden) advance();
    },
    {
      message: "\u672A\u4FDD\u5B58\u306E\u68CB\u8B5C\u3092\u4FDD\u6301\u3057\u3066\u3044\u307E\u3059\u3002\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3001\u753B\u9762\u3092\u9589\u3058\u305A\u306B\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
      yes: "\u518D\u8A66\u884C",
      required: true
    }
  );
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!game || !["review", "live"].includes(screen)) return true;
  if (game.result && screen === "live") return true;
  if (game.result)
    return persistArchive(game).catch(() => {
      if (screen === "review") notice("\u68CB\u8B5C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
    });
  if (saveBlocked) return false;
  try {
    snapshot(game);
    saveFailures = 0;
    return true;
  } catch (e) {
    logEvent("snapshot-error", { name: e.name });
    if (++saveFailures >= 2 || e.name === "QuotaExceededError") {
      pauseForSave();
      return false;
    }
    return true;
  }
}
function delayedSave() {
  if (!saveTimer) saveTimer = setTimeout(save, 750);
}
function buildRecord(g, ply = g.moves.length) {
  const r = new Record();
  for (const usi of g.moves.slice(0, ply)) {
    const m = r.position.createMoveByUSI(usi);
    if (!m || !r.append(m)) throw Error("\u68CB\u8B5C\u3092\u5FA9\u5143\u3067\u304D\u307E\u305B\u3093");
  }
  return r;
}
function positionCommand(ply) {
  return "position startpos" + (ply ? " moves " + game.moves.slice(0, ply).join(" ") : "");
}
function legalFrom(p, from) {
  const moves = [];
  for (const to of Square.all) {
    const m = p.createMove(from, to);
    if (!m) continue;
    if (p.isValidMove(m)) moves.push(m);
    if (from instanceof Square && p.isValidMove(m.withPromote()))
      moves.push(m.withPromote());
  }
  return moves;
}
function hasMove(p) {
  return p.board.listSquaresByColor(p.color).some((s) => legalFrom(p, s).length) || handPieceTypes.some(
    (t) => p.hand(p.color).count(t) && legalFrom(p, t).length
  );
}
var analysisOptions = {
  count: pvCount,
  book: (ply, g, signal) => lookup(buildRecord(g, ply).position, "peta", signal)
};
function pvCount(ply, source = game) {
  const p = buildRecord(source, ply).position;
  let count = 0;
  for (const from of [
    ...p.board.listSquaresByColor(p.color),
    ...handPieceTypes.filter((t) => p.hand(p.color).count(t))
  ]) {
    count += legalFrom(p, from).length;
    if (count >= 3) return 3;
  }
  return count;
}
function navigate(page, params = {}, replace = false) {
  const hash = "#" + new URLSearchParams({ page, ...params });
  history[replace ? "replaceState" : "pushState"](null, "", hash);
  routePage();
}
function change(view) {
  screen = view;
  const playing = ["live", "review", "tasks"].includes(view);
  document.body.dataset.view = view;
  for (const el of document.querySelectorAll("#app > section"))
    el.hidden = el.id !== (playing ? "table" : view);
  if (!playing) return;
  $("table").dataset.skin = materials[game.rival] || "hinoki";
  if (view === "live") {
    $("stage").append($("upper"));
    $("livePanel").prepend($("lower"));
  } else {
    $("above").append($("upper"));
    $("below").prepend($("lower"));
  }
  for (const [id, name] of Object.entries({
    stage: "live",
    reviewTop: "review",
    rail: "review",
    taskTop: "tasks",
    livePanel: "live",
    reviewPanel: "review",
    taskPanel: "tasks"
  }))
    $(id).hidden = view !== name;
}
var remaining;
var bookMarker;
var standby;
function takeStandby() {
  const runners = standby;
  standby = null;
  return runners;
}
function leave(nextPage) {
  if (nextPage !== "review" && nextPage !== "live")
    takeStandby()?.forEach((r) => r.dispose());
  skipCut();
  document.querySelectorAll(".impact").forEach((e) => e.remove());
  clearTimeout(wheelTimer);
  clearTimeout(bookTimer);
  bookMarker?.controller?.abort();
  cpuBookController?.abort();
  closeModal("outcome");
  closeModal("confirmDialog");
  flipped = false;
  dragId = null;
  bookMarker = null;
  if (screen === "review" || screen === "live" && ongoing()) save();
  if (nextPage === "review" || nextPage === "live" || nextPage === "tasks") {
    remaining?.pause();
    remaining = null;
  } else if (screen === "review" && analyst && game?.result) {
    const g = game;
    remaining = analyst;
    remaining.pause(false);
    remaining.update = (_, done) => {
      if (done)
        archive(g).catch(() => notice("\u89E3\u6790\u7D50\u679C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F"));
    };
    remaining.focus(-1, false);
    analyst = null;
  }
  analyst?.pause();
  analyst = null;
  cpu.dispose();
  epoch++;
  clearTimeout(flashTimer);
  clearTimeout(idleTimer);
  actor?.destroy();
  actor = null;
  $("table").inert = false;
  $("stage").className = "";
  delete $("stage").dataset.verdict;
  closeModal("promote");
  notice();
  reviewRecord = null;
  graphKey = null;
  saveFailures = 0;
  saveBlocked = false;
  cpuStatus = "";
  outcomeSaved = false;
  outcomePending = false;
  game = record = variation = selection = null;
  options = [];
}
function filters() {
  return Object.fromEntries(
    [...route].filter(([k]) => ["tab", "book", "p"].includes(k))
  );
}
async function routePage() {
  const token = ++generation;
  if (screen === "live" && game && (saveBlocked || game.result && (!outcomeSaved || outcomePending))) {
    history.replaceState(null, "", "#" + route);
    return;
  }
  if (screen === "live" && ongoing()) {
    try {
      snapshot(game);
    } catch {
      history.replaceState(null, "", "#" + route);
      pauseForSave();
      return;
    }
  }
  route = new URLSearchParams(location.hash.slice(1));
  const name = route.get("page");
  leave(name);
  try {
    if (name === "settings") return change("settings");
    if (name === "setup") return setup(token);
    if (name === "live") {
      const data = restore();
      if (data && !data.result) return await resume(data);
      return navigate("title", {}, true);
    }
    if (name === "archive" || name === "tasks" || name === "review") {
      if (name === "review") {
        const data = await loadGame(route.get("id") || "");
        if (token !== generation) return;
        if (data)
          return openReview(
            data,
            Math.min(
              data.moves.length,
              Math.max(0, parseInt(route.get("ply")) || 0)
            )
          );
        return navigate("archive", filters(), true);
      }
      const games = await list();
      if (token !== generation) return;
      if (name === "tasks") return await showHomework(games, token);
      currentGames = games;
      change("archive");
      renderArchive();
      return;
    }
    change("title");
  } catch (err) {
    console.error(err);
    change("title");
    notice("\u5BFE\u5C40\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F");
  }
}
async function setup(token) {
  change("setup");
  const existing = restore(), saved = existing && !existing.result;
  $("setupAdvice").textContent = saved ? "\u4E2D\u65AD\u3057\u305F\u5BFE\u5C40\u3092\u518D\u958B\u3057\u3088\u3046\u3002" : "\u8EAB\u306E\u7A0B\u306B\u3042\u3063\u305F\u76F8\u624B\u3092\u9078\u3073\u306A\u3055\u3044\u3002";
  $("config").hidden = !!saved;
  $("resumeInfo").hidden = !saved;
  $("start").textContent = saved ? "\u5BFE\u5C40\u3092\u518D\u958B" : "\u5BFE\u5C40\u958B\u59CB";
  if (saved) {
    const img = node("div", "", "savedImg");
    dress(img, existing.rival, existing.level);
    $("resumeInfo").replaceChildren(
      img,
      node("h3", about(existing)),
      node(
        "p",
        strategyName(existing.book) + "\u3000" + existing.moves.length + "\u624B\u76EE"
      )
    );
    return;
  }
  orient(side);
  showRival(rival);
  centerLevel(+$("level").value);
  try {
    const games = await list();
    if (token !== generation) return;
    setupGames = games;
    showRival(rival);
  } catch {
    if (token === generation) notice("\u6226\u7E3E\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F");
  }
}
function showRival(id) {
  rival = (id + 8) % 8;
  const [name, type] = rivals[rival];
  const rank = +$("level").value;
  $("rivalName").textContent = name;
  $("style").textContent = type;
  $("rivalRate").textContent = "\u52DD\u7387 " + tally(
    setupGames.filter(
      (g) => g.startPly == null && g.level === rank && g.rival === rival
    )
  ).rate;
  const roster = $("roster");
  if (roster.dataset.rank !== String(rank)) {
    roster.dataset.rank = rank;
    roster.replaceChildren(
      ...rivalsForLevel(rank).map(([name2], i) => {
        const b = button("", "rivalIcon", () => showRival(i));
        b.ariaLabel = name2;
        dress(b, i, rank);
        return b;
      })
    );
  }
  selectOne(roster.children, roster.children[rival]);
}
var rivalsForLevel = (rank) => rivals;
function orient(color) {
  side = color;
  selectOne(document.querySelectorAll(".switch button"), $(side));
}
function chooseLevel(rank) {
  $("level").value = String(rank);
  selectOne($("levelWheel").children, $("levelWheel").children[rank]);
  showRival(rival);
}
function centerLevel(rank) {
  const wheel = $("levelWheel"), b = wheel.children[rank];
  if (!b) return;
  wheel.style.setProperty(
    "--level-gutter",
    Math.max(0, (wheel.clientWidth - b.offsetWidth) / 2) + "px"
  );
  wheel.scrollLeft += b.getBoundingClientRect().left + b.offsetWidth / 2 - wheel.getBoundingClientRect().left - wheel.clientWidth / 2;
  chooseLevel(rank);
  scaleWheel();
}
async function start() {
  navigator.storage?.persist?.().catch(() => {
  });
  const saved = restore();
  if (saved?.result) {
    $("start").disabled = true;
    try {
      await archive(saved, true);
    } catch {
      return notice("\u524D\u306E\u68CB\u8B5C\u3092\u4FDD\u5B58\u3067\u304D\u306A\u3044\u305F\u3081\u958B\u59CB\u3067\u304D\u307E\u305B\u3093");
    } finally {
      $("start").disabled = false;
    }
    if (screen !== "setup" || restore()) return;
  }
  if (!saved || saved.result) {
    try {
      openingId = crypto.randomUUID();
      snapshot({
        id: openingId,
        cpuStyle: styleFor(rival),
        side: side === "random" ? Math.random() < 0.5 ? "black" : "white" : side,
        level: +$("level").value,
        rival,
        book: opening(rival),
        effects: $("effects").checked,
        moves: [],
        marks: [],
        scores: {},
        started: Date.now()
      });
    } catch {
      confirmation("\u5BFE\u5C40\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093", () => {
      }, {
        message: "\u4E00\u6642\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
        yes: "\u9589\u3058\u308B",
        required: true
      });
      return;
    }
  }
  navigate("live");
}
function blink() {
  if (!game?.effects || screen !== "live") return;
  idleTimer = setTimeout(
    () => {
      $("stage").classList.add("blink");
      idleTimer = setTimeout(() => {
        $("stage").classList.remove("blink");
        blink();
      }, 140);
    },
    2800 + Math.random() * 3100
  );
}
async function resume(data) {
  const intro = openingId === data.id;
  openingId = null;
  game = data;
  record = buildRecord(game);
  index = flashed = game.moves.length;
  logEvent("resume-live", { ply: index, side: game.side, level: game.level });
  change("live");
  const moving = game.effects && !reduceMotion();
  dress($("backdrop"), game.rival, game.level);
  if (moving) actor = animate($("backdrop"), game.rival, game.level);
  $("stage").classList.toggle("moving", moving && !actor);
  $("table").dataset.rival = game.rival;
  $("name").textContent = person(game);
  if (moving && !actor) blink();
  analyst = new LiveAnalyst(game, update, { ...analysisOptions, runners: takeStandby() });
  if (!document.hidden) {
    cpu.warm();
    for (const runner of analyst.runners) runner.warm();
  }
  if (intro && moving && !document.hidden) {
    render();
    await duel(data);
    if (game !== data || screen !== "live") return;
  }
  if (!data.cpuStyle) {
    data.cpuStyle = styleFor(data.rival);
    if (save() === false) return;
  }
  if (!document.hidden) advance();
}
function select(from) {
  selection = from;
  options = from ? legalFrom(record.position, from) : [];
  drawBoard();
}
function clickSquare(square2) {
  if (!human()) return;
  const p = record.position;
  if (p.board.at(square2)?.color === p.color)
    return select(selection?.usi === square2.usi ? null : square2);
  const choices = options.filter((m) => m.to.equals(square2));
  if (choices.length === 1) return play(choices[0]);
  if (choices.length === 2) {
    $("plain").onclick = () => {
      closeModal("promote");
      play(choices[0]);
    };
    $("promoted").onclick = () => {
      closeModal("promote");
      play(choices[1]);
    };
    showModal("promote", () => closeModal("promote"));
  } else select(null);
}
function stone(name, flip = false) {
  const face2 = node("span", "", "stone");
  face2.classList.toggle("flip", flip);
  face2.classList.toggle("prom", "\u3068\u674F\u572D\u5168\u99AC\u9F8D".includes(name));
  const b = node("b");
  b.append(node("i", name));
  face2.append(b);
  return face2;
}
function drawBoard() {
  const p = record.position;
  const bottom = screen === "tasks" ? task.side : flipped ? reverseColor(game.side) : game.side;
  for (const [id, color] of [
    ["topName", reverseColor(bottom)],
    ["bottomName", bottom]
  ]) {
    $(id).textContent = (color === "black" ? "\u25B2" : "\u25B3") + (color === game.side ? "\u3042\u306A\u305F" : person(game));
    $(id).ariaLabel = label(color) + " " + (color === game.side ? "\u3042\u306A\u305F" : person(game));
  }
  const flip = bottom === "white";
  const cells = flip ? [...Square.all].reverse() : Square.all;
  const last = record.current.move?.to;
  const grid = $("board");
  if (grid.dataset.orientation !== bottom || grid.children.length !== 81) {
    grid.dataset.orientation = bottom;
    $("files").replaceChildren(
      ...[...flip ? "123456789" : "987654321"].map((c) => node("small", c))
    );
    $("ranks").replaceChildren(
      ...(flip ? [...ranks2].reverse() : [...ranks2]).map(
        (c) => node("small", c)
      )
    );
    grid.replaceChildren(
      ...cells.map((sq2, i) => {
        const el = button("", "cell", () => clickSquare(sq2));
        el.dataset.square = sq2.usi;
        if ([20, 23, 47, 50].includes(i)) el.classList.add("star");
        return el;
      })
    );
  }
  cells.forEach((sq2, i) => {
    const piece = p.board.at(sq2), el = grid.children[i];
    const key3 = piece ? piece.color + piece.type : "-";
    if (el.dataset.piece !== key3) {
      el.dataset.piece = key3;
      const name = piece ? pieceTypeToStringForBoard(piece.type) : "";
      el.setAttribute(
        "aria-label",
        sq2.file + ranks2[sq2.rank - 1] + (piece ? " " + label(piece.color) + " " + name : "")
      );
      el.replaceChildren(
        ...piece ? [stone(name, piece.color !== bottom)] : []
      );
    }
    const target = options.some((m) => m.to.equals(sq2));
    el.classList.toggle("last", !!last?.equals(sq2));
    el.classList.toggle("selected", selection?.usi === sq2.usi);
    el.classList.toggle("target", target);
    el.classList.toggle("capture", target && !!piece);
  });
  for (const [id, c] of [
    ["upper", reverseColor(bottom)],
    ["lower", bottom]
  ]) {
    const area = $(id);
    area.classList.toggle("active", p.color === c && screen === "live");
    const key3 = [
      c,
      bottom,
      human(),
      selection,
      ...handPieceTypes.map((t) => p.hand(c).count(t))
    ].join("|");
    if (area.dataset.key === key3) continue;
    area.dataset.key = key3;
    area.replaceChildren();
    for (const t of [...handPieceTypes].reverse()) {
      const n = p.hand(c).count(t);
      if (!n) continue;
      const el = button(
        "",
        selection === t ? "selected" : "",
        () => select(t === selection ? null : t)
      );
      el.setAttribute("aria-label", pieceTypeToStringForBoard(t) + n + "\u679A");
      el.append(stone(pieceTypeToStringForBoard(t), c !== bottom));
      if (n > 1) el.append(node("sup", n));
      el.disabled = c !== bottom || !human();
      area.append(el);
    }
  }
}
function play(move) {
  if (screen === "tasks") return answer(move);
  if (!ongoing() || !record.append(move)) return;
  const since = performance.now();
  game.moves.push(move.usi);
  index = game.moves.length;
  reuseCandidateValue(game, index);
  selection = null;
  options = [];
  logEvent("live-position", { ply: index });
  if (save() !== false) {
    advance(since);
    if (game.effects && !reduceMotion() && !document.hidden) moveEffect(move);
  }
}
function advance(since = performance.now()) {
  if (saveBlocked) return;
  const p = record.position;
  if (record.repetition) {
    const loser = record.perpetualCheck;
    return finish(
      loser ? reverseColor(loser) : null,
      loser ? "\u9023\u7D9A\u738B\u624B" : "\u5343\u65E5\u624B"
    );
  }
  if (!hasMove(p))
    return finish(reverseColor(p.color), p.checked ? "\u8A70\u307F" : "\u5408\u6CD5\u624B\u306A\u3057");
  if (judgeJishogiDeclaration("general27", p, p.color) === "win")
    return finish(p.color, "\u5165\u7389\u5BA3\u8A00\u52DD\u3061");
  if (human()) analyst.playerTurn(index);
  render();
  reactToMove();
  if (!human()) cpuTurn(since);
}
async function cpuTurn(since) {
  const token = ++epoch, p = record.position, evaluator = analyst, level = game.level;
  const valid = () => epoch === token && screen === "live" && ongoing() && !saveBlocked;
  const acceptMove = (usi2) => {
    if (usi2 === "resign" || usi2 === "win") return true;
    const move2 = usi2 && p.createMoveByUSI(usi2);
    return !!move2 && p.isValidMove(move2);
  };
  const ply = index, elapsed = () => Math.round(performance.now() - since);
  logEvent("cpu-start", { ply, level, style: game.cpuStyle });
  let evalMs;
  const evaluation = evaluator.cpuTurn(index, since + 9700).catch(() => {
    if (valid()) evaluator.pause();
  }).then(() => {
    evalMs = elapsed();
  });
  let base;
  if (game.book !== "none") {
    let timer2;
    const controller = cpuBookController = new AbortController();
    try {
      timer2 = setTimeout(
        () => controller.abort(),
        Math.max(0, Math.min(1500, since + normalCpuMs - performance.now()))
      );
      const moves = await lookup(p, "peta", controller.signal);
      const row = moves[0];
      if (row) base = { move: row.pv[0], score: row.score };
    } catch {
    } finally {
      clearTimeout(timer2);
    }
  }
  const lookupMs = elapsed();
  const decide = (start2) => new Promise((resolve) => {
    const settings = {
      ...opponent(level, game.cpuStyle),
      acceptMove,
      hardLimit: Math.max(1, hardCpuMs - (performance.now() - start2))
    };
    if (base) {
      settings.book = { sfen: p.getSFEN(index + 1), base };
      settings.count = 1;
    }
    cpu.run(
      positionCommand(index),
      settings,
      (rows, best, stats) => {
        if (!valid()) return resolve(void 0);
        const selected = base ? best : choose(rows, best, level, game.cpuStyle, p);
        const played = acceptMove(selected) ? selected : acceptMove(best) ? best : void 0;
        logEvent("cpu-result", {
          ply,
          ...stats,
          bookMove: base?.move || null,
          lookupMs,
          cpuMs: elapsed(),
          selected: played,
          candidates: rows.length
        });
        resolve(played);
      },
      null,
      () => resolve(void 0),
      Math.max(1, normalCpuMs - (performance.now() - start2))
    );
  });
  let usi;
  for (let attempt = 0; attempt < 2 && valid(); attempt++) {
    if (attempt) {
      cpu.dispose();
      cpuStatus = "CPU\u518D\u8D77\u52D5\u4E2D";
      renderLive();
      logEvent("cpu-retry", { ply: index });
    }
    try {
      usi = await decide(attempt ? performance.now() : since);
    } catch {
      usi = void 0;
    }
    if (usi) break;
  }
  const cpuMs = elapsed();
  await evaluation;
  if (!valid()) return;
  const delay = 520 - (performance.now() - since);
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  if (!valid()) return;
  cpuStatus = "";
  logEvent("cpu-response", {
    ply,
    cpuMs,
    evalMs,
    waitMs: Math.max(0, evalMs - cpuMs),
    totalMs: elapsed(),
    move: usi
  });
  if (usi === "resign") return finish(game.side, "CPU\u6295\u4E86");
  if (usi === "win") return finish(p.color, "\u5165\u7389\u5BA3\u8A00\u52DD\u3061");
  const move = usi && p.createMoveByUSI(usi);
  if (move && p.isValidMove(move)) return play(move);
  cpuStatus = "CPU\u505C\u6B62\u4E2D";
  renderLive();
  confirmation(
    "CPU\u306E\u601D\u8003\u306B\u5931\u6557\u3057\u307E\u3057\u305F",
    () => {
      closeModal("confirmDialog");
      cpuStatus = "";
      cpuTurn(performance.now());
    },
    {
      message: "\u68CB\u8B5C\u306F\u4FDD\u6301\u3057\u3066\u3044\u307E\u3059\u3002\u540C\u3058\u5C40\u9762\u304B\u3089\u518D\u8A66\u884C\u3067\u304D\u307E\u3059\u3002",
      yes: "\u518D\u8A66\u884C",
      no: "\u4E2D\u65AD",
      cancel: () => navigate("title")
    }
  );
}
async function finish(winner, reason) {
  if (!ongoing()) return;
  const token = ++epoch, g = game;
  const revealAt = performance.now() + (reason === "\u8A70\u307F" ? 500 : 0);
  cpu.dispose();
  analyst.pause(false);
  standby = analyst.runners;
  analyst.runners = [new Search(), new Search()];
  clearTimeout(saveTimer);
  saveTimer = null;
  g.finished = Date.now();
  g.result = !winner ? "\u5F15\u304D\u5206\u3051" : winner === g.side ? "\u52DD\u3061" : "\u8CA0\u3051";
  g.reason = reason;
  if (reason === "\u8A70\u307F" || reason === "\u5408\u6CD5\u624B\u306A\u3057")
    g.scores[index] = {
      unit: "end",
      text: reason,
      score: winner === "black" ? 1 : -1
    };
  try {
    snapshot(g);
  } catch {
  }
  $("table").inert = true;
  drawBoard();
  outcomePending = true;
  try {
    await persistArchive(g);
    outcomeSaved = true;
  } catch {
    outcomeSaved = false;
  } finally {
    outcomePending = false;
  }
  if (token !== epoch) return;
  if (outcomeSaved && !document.hidden && standby) {
    standby[0].warm(threadCount(navigator.hardwareConcurrency || 1, true));
    standby[1].warm();
  }
  if (revealAt > performance.now())
    await new Promise((resolve) => setTimeout(resolve, revealAt - performance.now()));
  if (token !== epoch) return;
  $("table").inert = false;
  const cut = outcomeSaved && g.effects && !reduceMotion() && !document.hidden;
  if (actor && winner && cut) {
    clearTimeout(flashTimer);
    $("table").inert = true;
    drawBoard();
    $("last").textContent = reason;
    delete $("stage").dataset.verdict;
    try {
      actor.outcome(winner !== g.side)?.catch((e) => logEvent("pose-error", { message: String(e) }));
    } catch (e) {
      logEvent("outcome-animation-error", { message: String(e) });
    }
  }
  if (token !== epoch) return;
  drawBoard();
  if (cut) {
    await resultCut(g, actor && winner ? 850 : 0);
    if (token !== epoch) return;
    actor?.destroy();
    actor = null;
    dress($("backdrop"), g.rival, g.level);
  }
  $("outcomeTitle").textContent = g.result;
  $("outcomeSummary").textContent = about(g) + "\u3000" + index + "\u624B " + reason + (g.startPly != null ? "\uFF08\u9014\u4E2D\u5C40\u9762\u304B\u3089\uFF09" : "");
  $("outcomeError").textContent = "\u68CB\u8B5C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30DC\u30BF\u30F3\u3092\u62BC\u3059\u3068\u518D\u8A66\u884C\u3057\u307E\u3059\u3002";
  $("outcomeError").hidden = outcomeSaved;
  showModal("outcome");
}
function outcomeAction(action) {
  return () => modalAction("outcome", "outcomeError", async () => {
    if (!outcomeSaved) {
      try {
        await persistArchive(game);
        outcomeSaved = true;
      } catch (e) {
        throw new Error(
          "\u68CB\u8B5C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
          { cause: e }
        );
      }
    }
    action();
  });
}
$("analyze").onclick = outcomeAction(
  () => navigate("review", { id: game.id, ply: index }, true)
);
$("toTitle").onclick = outcomeAction(() => navigate("title", {}, true));
$("rematch").onclick = outcomeAction(() => launch(game.startPly));
$("practice").onclick = () => launch(index);
function launch(startPly) {
  try {
    if (restore() && !($("outcome").open && outcomeSaved && restore()?.id === game.id))
      return notice("\u4E2D\u65AD\u4E2D\u306E\u5BFE\u5C40\u3092\u7D42\u4E86\u3057\u3066\u304B\u3089\u958B\u59CB\u3057\u3066\u304F\u3060\u3055\u3044");
    const moves = game.moves.slice(0, startPly ?? 0);
    if (variation) moves.push(...variation.moves.slice(0, variation.step));
    const next = {
      id: crypto.randomUUID(),
      side: game.side,
      level: game.level,
      rival: game.rival ?? 0,
      effects: $("effects").checked,
      book: game.book ?? opening(game.rival ?? 0),
      moves,
      marks: [],
      scores: {},
      started: Date.now()
    };
    if (startPly != null) {
      const r = buildRecord(next);
      if (r.repetition || !hasMove(r.position) || judgeJishogiDeclaration("general27", r.position, r.position.color) === "win")
        return notice("\u7D42\u5C40\u3057\u305F\u5C40\u9762\u304B\u3089\u306F\u958B\u59CB\u3067\u304D\u307E\u305B\u3093");
      next.startPly = moves.length;
      next.scores = Object.fromEntries(
        Object.entries(game.scores).filter(([p]) => +p <= startPly)
      );
    }
    next.cpuStyle = styleFor(next.rival);
    snapshot(next);
    openingId = next.id;
  } catch {
    if ($("outcome").open)
      $("outcomeSummary").textContent = "\u5BFE\u5C40\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F";
    else notice("\u5BFE\u5C40\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
    return;
  }
  navigate("live", {}, true);
}
function mark() {
  if (!ongoing()) return;
  toggleMark(game, index);
  if (save() !== false) analyst.schedule();
  renderLive();
}
function format(row) {
  if (!row) return "\u2014";
  if (row.unit === "end") return row.text;
  if (row.unit === "mate")
    return (row.score > 0 ? "\u5148\u624B" : "\u5F8C\u624B") + "\u306B\u8A70\u307F\u7B4B";
  return (row.score > 0 ? "+" : "") + row.score;
}
function update(ply, done) {
  if (!analyst) return;
  scoreRevision++;
  if (done) save();
  else delayedSave();
  if (screen === "review") {
    renderInfo();
    return;
  }
  if (screen !== "live") return;
  renderLive();
  reactToMove();
}
function reactToMove() {
  if (saveBlocked || cpuStatus) return;
  const mine = index % 2 === (game.side === "black" ? 1 : 0) ? index : index - 1;
  const verdict = grade(game, mine);
  if (!game.effects || mine <= flashed || !verdict || verdict === "\u901A\u5E38\u624B") return;
  flashed = mine;
  const mood = isBad(verdict) ? "smile" : "";
  const stage = $("stage");
  stage.classList.remove("smile", "surprise");
  if (mood) {
    stage.classList.add(mood);
    actor?.react(false);
  }
  stage.dataset.verdict = verdict;
  $("last").textContent = verdict;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(
    () => {
      stage.classList.remove("smile", "surprise");
      delete stage.dataset.verdict;
      renderLive();
    },
    actor && mood ? gestureMs : 1700
  );
}
function bookStar() {
  const sfen = record.position.sfen.split(" ").slice(0, 3).join(" ");
  const known = (!variation || variation.step === 0) && !!game.scores[index]?.book;
  if (bookMarker?.sfen !== sfen) {
    clearTimeout(bookTimer);
    bookMarker?.controller?.abort();
    const state = bookMarker = {
      sfen,
      hit: known,
      controller: new AbortController()
    };
    if (!known)
      bookTimer = setTimeout(
        () => {
          hasBookPosition(sfen, state.controller.signal).then((hit) => {
            if (bookMarker !== state || !hit) return;
            state.hit = true;
            if (screen === "live") renderLive();
            else if (screen === "review") renderInfo();
          }).catch(() => {
          });
        },
        screen === "review" ? 180 : 0
      );
  }
  if (known) bookMarker.hit = true;
  return bookMarker.hit ? "\u2605 " : "";
}
var exitWithoutRecord = () => game.startPly == null && game.moves.length <= 20;
function renderLive() {
  $("resign").textContent = exitWithoutRecord() ? "\u7D42\u4E86" : "\u6295\u4E86";
  if (cpuStatus || !$("stage").dataset.verdict)
    $("last").textContent = cpuStatus || (record.position.checked ? "\u738B\u624B" : "");
  const s = positionValue(game, index);
  if (s) actor?.score(value(s) * (game.side === "black" ? -1 : 1));
  const score = $("liveEval");
  score.textContent = (s?.book ? "\u5148\u624B\u306E\u5B9A\u8DE1\u5024 " : "\u5148\u624B\u306E\u8A55\u4FA1\u5024 ") + bookStar() + format(s) + (s?.inherited ? "\uFF08\u5F15\u7D99\u304E\uFF09" : "");
  score.classList.toggle("compact", score.textContent.length > 14);
  const flag = game.marks.includes(index);
  $("mark").ariaLabel = flag ? "\u8981\u691C\u8A0E\u306B\u8A18\u9332\u6E08\u307F" : "\u8981\u691C\u8A0E";
  pressed($("mark"), flag);
}
function render() {
  drawBoard();
  if (screen === "live") renderLive();
  if (screen === "review") renderInfo();
}
function openReview(data, ply) {
  game = data;
  change("review");
  $("result").textContent = game.result;
  pressed($("flipBoard"), false);
  game.marks.sort((a, b) => a - b);
  $("oppText").textContent = about(game);
  dress($("still"), game.rival, game.level);
  const p = new Position();
  const titles = [
    "\u958B\u59CB\u5C40\u9762",
    ...game.moves.map((usi) => {
      const move = p.createMoveByUSI(usi);
      const name = formatMove(p, move, { compatible: true });
      p.doMove(move);
      return name;
    })
  ];
  $("moves").replaceChildren(
    ...titles.map((name, i) => {
      const b = button(
        (i ? i + " " : "") + name + (i === game.startPly ? " \u958B\u59CB" : ""),
        "move",
        () => centerMove(i)
      );
      b.dataset.ply = i;
      if (game.marks.includes(i)) {
        b.classList.add("marked");
        b.setAttribute("aria-label", b.textContent + " \u8981\u691C\u8A0E");
      }
      return b;
    })
  );
  reviewRecord = buildRecord(game);
  analyst = new Analyst(game, update, { ...analysisOptions, runners: takeStandby() });
  seek(ply);
}
function centerMove(ply = index) {
  const moves = $("moves");
  const row = moves.firstElementChild;
  if (!row || screen !== "review") return;
  const h = row.getBoundingClientRect().height;
  moves.style.setProperty(
    "--gutter",
    Math.max(0, (moves.clientHeight - h) / 2) + "px"
  );
  moves.scrollTop = h * ply;
  scheduleWheel();
}
function scheduleWheel() {
  if (screen !== "review" || !game) return;
  const moves = $("moves");
  const h = moves.firstElementChild.getBoundingClientRect().height;
  const ply = Math.min(
    game.moves.length,
    Math.max(0, Math.round(moves.scrollTop / h))
  );
  moves.querySelector(".chosen")?.classList.remove("chosen");
  moves.children[ply].classList.add("chosen");
  if (ply !== index) seek(ply, false);
}
$("moves").onscroll = scheduleWheel;
$("flipBoard").onclick = () => {
  flipped = !flipped;
  pressed($("flipBoard"), flipped);
  drawBoard();
};
function seek(ply, center = true) {
  if (screen !== "review" || !game || ply < 0 || ply > game.moves.length)
    return;
  clearTimeout(wheelTimer);
  selectedMove = null;
  if (saveTimer) save();
  variation = null;
  index = ply;
  reviewRecord.goto(ply);
  record = reviewRecord;
  logEvent("review-position", { ply });
  if (dragId == null) {
    route.set("ply", ply);
    history.replaceState(null, "", "#" + route);
    wheelTimer = setTimeout(() => {
      if (screen === "review" && index === ply && !document.hidden) {
        analyst.focus(ply, true);
        renderInfo();
      }
    }, 200);
  }
  $("prev").disabled = !ply;
  $("next").disabled = ply === game.moves.length;
  $("moves").querySelector("[aria-current]")?.removeAttribute("aria-current");
  $("moves").children[index].setAttribute("aria-current", "step");
  render();
  if (center) centerMove();
}
var graphLeft = 33;
var graphRight = 7;
function plot() {
  const c = $("graph"), scale = window.devicePixelRatio || 1;
  const w = c.clientWidth, h = c.clientHeight, n = game.moves.length;
  if (!w || !h) return;
  const cursor = $("graphCursor");
  cursor.style.left = graphLeft + (w - graphLeft - graphRight) * index / (n || 1) + "px";
  c.setAttribute("aria-valuenow", index);
  const key3 = [game.id, scoreRevision, w, h, scale].join("|");
  if (graphKey === key3) return;
  graphKey = key3;
  c.width = w * scale;
  c.height = h * scale;
  c.setAttribute("aria-valuemax", n);
  c.setAttribute("aria-valuenow", index);
  const ctx = c.getContext("2d");
  ctx.scale(scale, scale);
  const x = (p) => graphLeft + (w - graphLeft - graphRight) * p / (n || 1);
  const pad = h > 100 ? 18 : 10;
  const y = (v) => h / 2 - (h / 2 - pad) * Math.min(1, Math.max(-1, v / 2e3));
  const line = (a, b, d, e, color, width = 1) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(d, e);
    ctx.stroke();
  };
  ctx.font = "10px system-ui";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const v of [2e3, 1e3, 0, -1e3, -2e3]) {
    line(x(0), y(v), w, y(v), v ? "#deceaf" : "#a89071");
    ctx.fillStyle = "#6b523c";
    if (h >= 96 || !(v % 2e3)) ctx.fillText(v, graphLeft - 4, y(v));
  }
  const scores = Array.from({ length: n + 1 }, (_, i) => {
    const s = positionValue(game, i);
    return s && value(s);
  });
  const bad = [];
  for (let i = 0; i <= n; i++) {
    if (scores[i] == null) continue;
    if (scores[i - 1] != null)
      line(x(i - 1), y(scores[i - 1]), x(i), y(scores[i]), "#61422a", 1.6);
    ctx.fillStyle = "#61422a";
    ctx.fillRect(x(i) - 1.3, y(scores[i]) - 1.3, 2.6, 2.6);
    if (isBad(grade(game, i))) bad.push(i);
  }
  for (const i of bad) {
    ctx.beginPath();
    ctx.arc(x(i), y(scores[i]), 3.6, 0, 2 * Math.PI);
    ctx.fillStyle = "#bf3523";
    ctx.fill();
    ctx.strokeStyle = "#fff7e6";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (bad.length && h > 100) {
    ctx.fillStyle = "#9e3624";
    ctx.textBaseline = "top";
    ctx.fillText("\u25CF \u60AA\u624B\u30FB\u5927\u60AA\u624B", w - 6, 3);
  }
  c.ariaLabel = "\u5148\u624B\u306E\u8A55\u4FA1\u5024\u30B0\u30E9\u30D5\u3002\u60AA\u624B\u30FB\u5927\u60AA\u624B " + (bad.length ? bad.join("\u3001") + "\u624B\u76EE" : "\u306A\u3057");
}
function scrub(e) {
  const rect = $("graph").getBoundingClientRect();
  const fraction = (e.clientX - rect.left - graphLeft) / (rect.width - graphLeft - graphRight);
  const ply = Math.round(
    Math.max(0, Math.min(1, fraction)) * game.moves.length
  );
  if (index !== ply || variation) seek(ply);
  else centerMove();
}
$("graph").onpointerdown = (e) => {
  if (!e.isPrimary) return;
  clearTimeout(wheelTimer);
  analyst.paused = true;
  dragId = e.pointerId;
  $("graph").setPointerCapture(dragId);
  scrub(e);
};
$("graph").onpointermove = (e) => {
  if (e.pointerId === dragId) scrub(e);
};
$("graph").onlostpointercapture = () => {
  if (dragId == null) return;
  dragId = null;
  seek(index);
};
$("graph").onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    seek(index + (e.key === "ArrowLeft" ? -1 : 1));
  }
};
function renderInfo() {
  const direct = game.scores[index];
  const s = direct?.book && !validBookSet(direct) ? void 0 : direct, positionScore = positionValue(game, index), busy = analyst.jobs.some((j) => j?.ply === index);
  const pending2 = $("pending");
  const done = !busy && !s?.preview && settled(s);
  const status = busy ? "\u89E3\u6790\u4E2D" : done ? "\u5B8C\u4E86" : positionScore ? "\u66AB\u5B9A" : "\u672A\u53D6\u5F97";
  pending2.dataset.state = busy ? "busy" : done ? "done" : "incomplete";
  pending2.textContent = (variation ? "\u672C\u8B5C " : positionScore?.inherited ? "\u5F15\u7D99\u304E " : validBookSet(s) ? "\u5B9A\u8DE1 " : "") + status;
  const shown = variation?.row || positionScore;
  $("scoreTitle").textContent = variation ? "\u5019\u88DC\uFF08\u5148\u624B\u57FA\u6E96\uFF09" : "\u5148\u624B\u306E\u8A55\u4FA1\u5024";
  $("score").textContent = bookStar() + format(shown);
  $("reviewAdvice").textContent = variation ? "\u8AAD\u307F\u7B4B\u3092\u4E00\u624B\u305A\u3064\u78BA\u304B\u3081\u3088\u3046\u3002" : advice(game, index, busy);
  const verdict = grade(game, index);
  $("comment").textContent = verdict === "\u901A\u5E38\u624B" ? "" : verdict;
  $("pins").hidden = !game.marks.length;
  $("pins").textContent = "\u4ED8\u7B8B\u3078";
  pressed($("savePoint"), game.marks.includes(index));
  $("savePoint").lastElementChild.textContent = game.marks.includes(index) ? "\u4FDD\u5B58\u6E08\u307F" : "\u5C40\u9762\u4FDD\u5B58";
  $("savePoint").disabled = !!variation;
  $("practice").disabled = !variation && positionScore?.unit === "end";
  $("balance").firstElementChild.style.width = (shown ? 100 / (1 + Math.exp(-value(shown) / 600)) : 50) + "%";
  $("balance").classList.toggle("unknown", !shown);
  plot();
  $("branch").hidden = !variation;
  $("scoreTitle").classList.toggle("variant", !!variation);
  $("pins").hidden = !!variation || !game.marks.length;
  $("suggestions").hidden = false;
  const rows = variation?.rows || (s?.lines || (s?.pv ? [s] : [])).slice(0, 3);
  const lines2 = $("lines"), continuation = $("continuation");
  const key3 = JSON.stringify([
    game.id,
    index,
    rows,
    selectedMove,
    busy,
    variation?.step
  ]);
  if (lines2.dataset.key === key3) return;
  lines2.dataset.key = key3;
  lines2.replaceChildren();
  const scroll = variation ? continuation.scrollLeft : 0;
  continuation.replaceChildren();
  const selected = Math.max(
    0,
    rows.findIndex((row) => row.pv[0] === selectedMove)
  );
  rows.forEach((row, i) => {
    const p = reviewRecord.position.clone(), moves = [], texts = [];
    for (const usi of row.pv.slice(0, 8)) {
      const move = p.createMoveByUSI(usi);
      if (!move || !p.isValidMove(move)) break;
      texts.push(formatMove(p, move, { compatible: true }));
      moves.push(usi);
      p.doMove(move);
    }
    if (!moves.length) return;
    const preview = (n) => {
      variation = { moves, step: 0, row, rows, book: s?.book };
      selectedMove = moves[0];
      step(n);
    };
    const b = button("", "candidate", () => {
      if (variation) {
        variation = null;
        record = reviewRecord;
        drawBoard();
      }
      selectedMove = moves[0];
      renderInfo();
    });
    pressed(b, i === selected);
    b.append(
      node("strong", texts[0], texts[0].length > 7 ? "longMove" : ""),
      node(
        "span",
        row.unit === "mate" ? row.score > 0 ? "\u5148\u8A70" : "\u5F8C\u8A70" : format(row),
        "candidateScore"
      )
    );
    b.ariaLabel = texts[0] + " \u5148\u624B\u306E\u8A55\u4FA1\u5024 " + format(row);
    lines2.append(b);
    if (i === selected) {
      texts.forEach((text, k) => {
        const cell = button(
          "",
          "pvMove" + (k === 0 ? " preview" : ""),
          () => preview(k + 1)
        );
        cell.ariaLabel = k + 1 + "\u624B\u76EE " + text;
        cell.setAttribute(
          "aria-pressed",
          !!variation && variation.step === k + 1
        );
        cell.textContent = text;
        continuation.append(cell);
      });
    }
  });
  continuation.scrollLeft = scroll;
  const active = continuation.querySelector('[aria-pressed="true"]');
  if (active) {
    const a = active.getBoundingClientRect(), c = continuation.getBoundingClientRect();
    if (a.right > c.right || a.left < c.left)
      continuation.scrollLeft += a.left - c.left;
  }
  if (!lines2.children.length)
    lines2.append(node("span", busy ? "\u89E3\u6790\u4E2D\u2026" : "\u5019\u88DC\u624B\u306A\u3057", "noLines"));
}
function step(delta) {
  const next = variation.step + delta;
  if (next < 0 || next > variation.moves.length) return;
  const r = buildRecord(game, index);
  for (const usi of variation.moves.slice(0, next)) {
    const move = r.position.createMoveByUSI(usi);
    if (!move || !r.append(move)) return;
  }
  variation.step = next;
  record = r;
  $("stepText").textContent = next ? "\u8AAD\u307F\u7B4B " + next + "\u624B\u76EE " + r.current.displayText : "\u8AAD\u307F\u7B4B\u306E\u958B\u59CB\u5C40\u9762";
  render();
}
function renderArchive() {
  const stats = route.get("tab") === "stats";
  selectOne(
    [$("historyTab"), $("statsTab")],
    stats ? $("statsTab") : $("historyTab")
  );
  $("stats").hidden = !stats;
  for (const el of [$("filters"), $("games"), document.querySelector(".pager")])
    el.hidden = stats;
  $("heading").textContent = "\u89E3\u6790";
  $("archiveAdvice").textContent = stats ? "\u76F8\u624B\u3054\u3068\u306E\u6210\u7E3E\u3092\u898B\u3066\u307F\u3088\u3046\u3002" : "\u6307\u5357\u3057\u3066\u307B\u3057\u3044\u5BFE\u5C40\u306F\u3069\u308C\u304B\u306A\uFF1F";
  if (stats) return renderStats();
  const tab = route.get("tab") === "strategy", book = tab ? route.get("book") : null;
  selectOne([$("all"), $("filter")], tab ? $("filter") : $("all"));
  $("heading").textContent = book ? strategyName(book) : "\u89E3\u6790";
  const filter = tab && !book;
  const pageSize = Math.max(
    2,
    Math.min(9, Math.floor(($("archive").clientHeight - 212) / 65))
  );
  const items = filter ? [...new Set(currentGames.map((g) => g.book || "peta"))] : currentGames.filter((g) => !book || (g.book || "peta") === book);
  const page = Math.max(
    0,
    Math.min(
      Math.ceil(items.length / pageSize) - 1,
      parseInt(route.get("p")) || 0
    )
  );
  const goPage = (p) => navigate("archive", { ...filters(), p });
  $("earlier").hidden = page === 0;
  $("more").hidden = (page + 1) * pageSize >= items.length;
  $("earlier").onclick = () => goPage(page - 1);
  $("more").onclick = () => goPage(page + 1);
  const buttons = items.slice(page * pageSize, (page + 1) * pageSize).map((item) => {
    if (filter) {
      const b2 = button(
        strategyName(item),
        "history",
        () => navigate("archive", { tab: "strategy", book: item })
      );
      b2.append(node("span", "\u203A"));
      return b2;
    }
    const g = item;
    const b = button(
      "",
      "history",
      () => navigate("review", { ...filters(), id: g.id, ply: g.length })
    );
    const date = new Date(g.finished).toLocaleDateString("ja-JP", {
      month: "numeric",
      day: "numeric"
    });
    const description = node("span");
    description.append(
      node("strong", about(g)),
      node(
        "small",
        label(g.side) + (g.startPly != null ? "\u3000\u9014\u4E2D\u5C40\u9762\u304B\u3089\uFF08" + g.startPly + "\u624B\u76EE\uFF09" : book ? "" : "\u3000" + strategyName(g.book))
      )
    );
    const face2 = node("div", "", "miniPortrait");
    dress(face2, g.rival, g.level);
    b.append(
      face2,
      node("span", date),
      description,
      node("span", g.length + "\u624B"),
      node("strong", g.result),
      node("span", "\u203A")
    );
    return b;
  });
  $("games").replaceChildren(...buttons);
  if (!items.length)
    $("games").append(node("div", "\u5BFE\u5C40\u5C65\u6B74\u306F\u3042\u308A\u307E\u305B\u3093", "empty"));
}
$("historyTab").onclick = () => navigate("archive");
$("statsTab").onclick = () => navigate("archive", { tab: "stats" });
function renderStats() {
  const months = [3, 12].includes(+route.get("months")) ? +route.get("months") : 0;
  const panel = $("stats"), periods = node("nav", "", "periods");
  for (const [m, name] of [
    [0, "\u5168\u671F\u9593"],
    [3, "\u76F4\u8FD13\u304B\u6708"],
    [12, "\u76F4\u8FD11\u5E74"]
  ]) {
    const b = button(
      name,
      "",
      () => navigate("archive", { tab: "stats", months: m })
    );
    periods.append(b);
    if (months === m) b.dataset.current = "yes";
  }
  const { games, rating, change: change2, rate, wins, losses, draws, trend } = results(
    currentGames,
    months
  );
  selectOne(periods.children, periods.querySelector("[data-current]"));
  panel.replaceChildren(periods);
  const hero = node("div", "", "rating");
  const left = node("div"), right = node("div");
  left.append(
    node("small", "\u587E\u5185\u30EC\u30FC\u30C8\uFF08\u66AB\u5B9A\uFF09"),
    node("strong", games.length ? rating : "\u2014"),
    node(
      "span",
      games.length ? "\u671F\u9593\u4E2D " + (change2 > 0 ? "+" : "") + change2 : ""
    )
  );
  right.append(
    node("small", "\u52DD\u7387"),
    node("strong", rate),
    node("span", wins + "\u52DD " + losses + "\u6557 " + draws + "\u5206")
  );
  hero.append(left, right);
  const info = node("details");
  info.append(
    node("summary", "\u96C6\u8A08\u65B9\u6CD5"),
    node(
      "p",
      "\u521D\u671F1500\u306EElo\u65B9\u5F0F\uFF08K=32\uFF09\u3002CPU\u306F\u521D\u6BB51500\u3001\u7D1A\u30FB\u6BB5\u3054\u3068\u306B100\u5DEE\u3068\u4EEE\u5B9A\u3057\u305F\u587E\u5185\u306E\u76EE\u5B89\u3067\u3059\u3002\u904E\u53BB\u306E\u901A\u5E38\u5BFE\u5C40\u3092\u5F15\u304D\u7D99\u304E\u3001\u671F\u9593\u672B\u306E\u5024\u3068\u671F\u9593\u4E2D\u306E\u5897\u6E1B\u3092\u8868\u793A\u3057\u307E\u3059\u3002\u5F15\u304D\u5206\u3051\u306F\u30EC\u30FC\u30C8\u3067\u306F0.5\u52DD\u3001\u52DD\u7387\u3067\u306F\u9664\u5916\u3002\u9014\u4E2D\u5C40\u9762\u304B\u3089\u306E\u5BFE\u5C40\u306F\u96C6\u8A08\u5BFE\u8C61\u5916\u3067\u3059\u3002"
    )
  );
  panel.append(hero, info);
  if (!games.length)
    return panel.append(node("p", "\u3053\u306E\u671F\u9593\u306E\u901A\u5E38\u5BFE\u5C40\u306F\u3042\u308A\u307E\u305B\u3093", "empty"));
  const chart = node("canvas", "", "ratingChart");
  chart.width = 720;
  chart.height = 180;
  chart.setAttribute("role", "img");
  chart.ariaLabel = "\u30EC\u30FC\u30C8\u63A8\u79FB " + trend[0] + "\u304B\u3089" + rating;
  const ctx = chart.getContext("2d"), lo = Math.floor(Math.min(...trend) / 20) * 20 - 10, hi = Math.ceil(Math.max(...trend) / 20) * 20 + 10;
  ctx.font = "20px system-ui";
  ctx.fillStyle = "#f5e1b6";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 2; i++) {
    const y = 14 + i * 76;
    ctx.fillText(Math.round(hi - (hi - lo) * i / 2), 0, y);
    ctx.fillRect(64, y, 650, 1);
  }
  ctx.strokeStyle = "#ffd06c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  trend.forEach(
    (v, i) => ctx.lineTo(
      68 + 640 * i / (trend.length - 1),
      14 + 152 * (hi - v) / (hi - lo)
    )
  );
  ctx.stroke();
  const groups = node("nav", "", "periods");
  panel.append(chart, groups);
  function breakdown(title, items) {
    const table = node("table");
    table.append(node("caption", title));
    for (const [i, [name, rows]] of [["\u533A\u5206"], ...items].entries()) {
      const tr = node("tr");
      const t = rows && tally(rows);
      for (const text of i ? [name, t.wins, t.losses, t.draws, t.rate] : ["", "\u52DD", "\u6557", "\u5206", "\u52DD\u7387"])
        tr.append(node(i ? "td" : "th", text));
      table.append(tr);
    }
    table.hidden = groups.children.length > 0;
    const pick = button(title, "", () => {
      selectOne(groups.children, pick);
      for (const t of panel.querySelectorAll("table")) t.hidden = t !== table;
      $("archiveAdvice").textContent = title === "\u76F8\u624B\u5225" ? "\u76F8\u624B\u3054\u3068\u306E\u6210\u7E3E\u3092\u898B\u3066\u307F\u3088\u3046\u3002" : title + "\u306E\u6210\u7E3E\u3092\u898B\u3066\u307F\u3088\u3046\u3002";
    });
    pressed(pick, !table.hidden);
    groups.append(pick);
    panel.append(table);
  }
  const opponents = rivals.map(([name], i) => [
    name,
    games.filter((g) => g.rival === i)
  ]);
  if (games.some((g) => g.rival == null))
    opponents.push(["\u65E7CPU", games.filter((g) => g.rival == null)]);
  breakdown("\u76F8\u624B\u5225", opponents);
  breakdown(
    "\u5148\u5F8C\u5225",
    ["black", "white"].map((c) => [
      label(c),
      games.filter((g) => g.side === c)
    ])
  );
  breakdown(
    "\u5F37\u3055\u5225",
    levels.map((name, i) => [name, games.filter((g) => g.level === i)]).filter(([, g]) => g.length)
  );
}
var taskParams = () => ({
  tab: route.get("tab") === "marks" ? "marks" : "errors"
});
$("errorsTab").onclick = () => navigate("tasks", { tab: "errors" });
$("marksTab").onclick = () => navigate("tasks", { tab: "marks" });
$("taskBack").onclick = () => navigate("tasks", taskParams(), true);
async function showHomework(games, token) {
  const marks = taskParams().tab === "marks";
  selectOne(
    [$("errorsTab"), $("marksTab")],
    marks ? $("marksTab") : $("errorsTab")
  );
  change("homework");
  const list2 = $("exercises");
  list2.replaceChildren(node("div", "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026", "empty"));
  const seen = /* @__PURE__ */ new Set(), entries = [];
  for (const g of games) {
    const plies = marks ? g.marks : g.problems;
    if (!plies?.length) continue;
    const full = await loadGame(g.id);
    if (generation !== token) return;
    if (!full) continue;
    const wanted = new Set(plies);
    const p = new Position();
    for (let ply = 0; ply <= full.moves.length; ply++) {
      if (wanted.has(ply)) {
        const key3 = p.getSFEN(1);
        if ((marks || !seen.has(key3)) && hasMove(p)) {
          entries.push({
            g,
            id: g.id,
            ply,
            color: p.color,
            board: key3.split(" ")[0]
          });
          seen.add(key3);
        }
      }
      if (ply < full.moves.length) p.doMove(p.createMoveByUSI(full.moves[ply]));
    }
  }
  taskList = entries;
  const i = entries.findIndex(
    (e) => e.id === route.get("id") && e.ply === +route.get("ply")
  );
  if (i >= 0) return nextTask(i, true);
  list2.replaceChildren(
    ...entries.map(({ g, ply, color, board }, i2) => {
      const b = button("", "history", () => nextTask(i2));
      const portrait = node("div", "", "miniPortrait");
      dress(portrait, g.rival, g.level);
      const description = node("span");
      description.append(
        node("strong", about(g)),
        node(
          "small",
          new Date(g.finished).toLocaleDateString("ja-JP") + "\u3000" + strategyName(g.book)
        )
      );
      const mini = node("div", "", "miniBoard");
      mini.ariaHidden = "true";
      for (const piece of board.replace(/[+/]/g, "").replace(/[1-9]/g, (n) => " ".repeat(+n)))
        mini.append(
          node(
            "i",
            "",
            piece === " " ? "" : piece === piece.toLowerCase() ? "enemy" : "own"
          )
        );
      b.append(
        mini,
        portrait,
        description,
        node("span", ply + "\u624B\u76EE\u3000" + label(color)),
        node("span", "\u203A")
      );
      return b;
    })
  );
  if (!entries.length)
    list2.append(
      node(
        "div",
        marks ? "\u4FDD\u5B58\u3057\u305F\u4ED8\u7B8B\u5C40\u9762\u306F\u3042\u308A\u307E\u305B\u3093" : "\u51FA\u984C\u3067\u304D\u308B\u60AA\u624B\u306F\u3042\u308A\u307E\u305B\u3093",
        "empty"
      )
    );
}
async function nextTask(i, replace = false) {
  analyst?.pause();
  analyst = null;
  const token = ++generation;
  const data = taskList[i % taskList.length];
  const g = await loadGame(data.id);
  if (generation !== token) return;
  history[replace || screen === "tasks" ? "replaceState" : "pushState"](
    null,
    "",
    "#" + new URLSearchParams({
      page: "tasks",
      ...taskParams(),
      id: g.id,
      ply: data.ply
    })
  );
  game = g;
  index = data.ply;
  record = buildRecord(g, index);
  task = { i: i % taskList.length, side: record.position.color };
  solving = true;
  selection = null;
  options = [];
  change("tasks");
  drawBoard();
  $("taskAdvice").textContent = "\u6B21\u306E\u4E00\u624B\u3092\u6307\u3057\u3066\u307F\u306A\u3055\u3044\u3002";
  $("taskSide").textContent = label(task.side);
  $("taskTop").querySelector("h2").textContent = "\u6B21\u306E\u4E00\u624B";
  $("response").textContent = (taskParams().tab === "marks" ? "\u4ED8\u7B8B\u5C40\u9762" : "\u60AA\u624B\u5C40\u9762") + "\u3000" + index + "\u624B\u76EE";
  $("solution").textContent = "\u7B54\u3048\u3092\u898B\u308B";
  $("another").textContent = taskList.length === 1 ? "\u3082\u3046\u4E00\u5EA6" : "\u6B21\u306E\u554F\u984C";
}
function answer(move) {
  if (!solving) return;
  solving = false;
  selection = null;
  options = [];
  const base = record.position.clone();
  const title = (usi) => {
    const m = usi && base.createMoveByUSI(usi);
    return m && base.isValidMove(m) ? formatMove(base, m, { compatible: true }) : "\u2014";
  };
  function reveal(provisional = false) {
    const best = game.scores[index]?.pv?.[0];
    const trial = move?.usi;
    const result = $("response");
    result.replaceChildren();
    for (const [caption, usi] of [
      ["\u3042\u306A\u305F", trial],
      ["\u5B9F\u6226", game.moves[index]],
      ["\u63A8\u5968", best]
    ]) {
      if (!usi && caption !== "\u63A8\u5968") continue;
      const item = button("", "comparison", () => {
        record = buildRecord(game, index);
        if (title(usi) !== "\u2014") record.append(base.createMoveByUSI(usi));
        selectOne(result.children, item);
        drawBoard();
      });
      item.disabled = title(usi) === "\u2014";
      item.setAttribute(
        "aria-pressed",
        caption === (trial ? "\u3042\u306A\u305F" : "\u63A8\u5968")
      );
      item.append(node("small", caption), node("strong", title(usi)));
      result.append(item);
    }
    if (provisional) result.lastChild.firstChild.textContent = "\u63A8\u5968\uFF08\u66AB\u5B9A\uFF09";
    if (trial && best === trial && !provisional)
      result.firstChild.firstChild.textContent = "\u6B63\u89E3";
    record = buildRecord(game, index);
    const shown = trial || best;
    if (shown && title(shown) !== "\u2014")
      record.append(base.createMoveByUSI(shown));
    drawBoard();
  }
  $("taskTop").querySelector("h2").textContent = "\u89E3\u7B54";
  $("taskAdvice").textContent = "\u5B9F\u6226\u3068\u63A8\u5968\u624B\u3092\u6BD4\u3079\u3066\u307F\u3088\u3046\u3002";
  $("solution").textContent = "\u68CB\u8B5C\u3067\u78BA\u8A8D";
  reveal();
  if (!game.scores[index]?.pv?.length) {
    $("response").textContent = "\u63A8\u5968\u624B\u3092\u89E3\u6790\u4E2D\u2026";
    analyst = new Analyst(
      game,
      (_, done) => {
        if (screen !== "tasks" || solving || game !== analyst?.g || !done && !game.scores[index]?.pv?.length)
          return;
        if (!done) {
          if (!$("response").children.length) reveal(true);
          return;
        }
        analyst.pause();
        reveal();
        archive(game).catch(() => notice("\u89E3\u6790\u7D50\u679C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F"));
      },
      { ...analysisOptions, focusOnly: true }
    );
    game.budgets[index] = 0;
    analyst.focus(index, true);
  }
}
$("solution").onclick = () => solving ? answer() : navigate("review", { id: game.id, ply: index });
$("another").onclick = () => nextTask(task.i + 1);
$("all").onclick = () => navigate("archive");
$("filter").onclick = () => navigate("archive", { tab: "strategy" });
$("backArchive").onclick = () => route.has("book") ? navigate("archive", { tab: "strategy" }) : navigate("title");
$("toHistory").onclick = () => navigate("archive", filters());
$("level").onchange = () => centerLevel(+$("level").value);
$("start").onclick = start;
$("mark").onclick = mark;
$("suspend").onclick = () => {
  if (saveBlocked) return;
  try {
    snapshot(game);
  } catch {
    return pauseForSave();
  }
  navigate("title");
};
$("resign").onclick = () => {
  if (!ongoing() || saveBlocked) return;
  epoch++;
  cpuBookController?.abort();
  cpu.dispose();
  analyst?.pause(false);
  const cancel = () => {
    if (ongoing() && !document.hidden) {
      cpuStatus = "";
      advance();
    }
  };
  if (exitWithoutRecord())
    confirmation(
      "\u5BFE\u5C40\u3092\u7D42\u4E86\u3057\u307E\u3059\u304B\uFF1F",
      () => {
        try {
          discard(game.id);
        } catch {
          throw new Error(
            "\u4E2D\u65AD\u30C7\u30FC\u30BF\u3092\u524A\u9664\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
          );
        }
        game = null;
        navigate("title", {}, true);
      },
      { message: "\u624B\u6570\u304C\u77ED\u3044\u305F\u3081\u68CB\u8B5C\u306F\u4FDD\u5B58\u3055\u308C\u307E\u305B\u3093\u3002", cancel }
    );
  else
    confirmation(
      "\u6295\u4E86\u3057\u307E\u3059\u304B\uFF1F",
      () => {
        closeModal("confirmDialog");
        finish(reverseColor(game.side), "\u6295\u4E86");
      },
      { cancel }
    );
};
$("prev").onclick = () => seek(index - 1);
$("next").onclick = () => seek(index + 1);
$("return").onclick = () => {
  variation = null;
  record = reviewRecord;
  render();
};
$("pins").onclick = () => seek(game.marks.find((i) => i > index) ?? game.marks[0]);
$("savePoint").onclick = () => {
  if (variation) return;
  const marked = toggleMark(game, index), b = $("moves").children[index];
  b.classList.toggle("marked", marked);
  b.ariaLabel = b.textContent + (marked ? " \u8981\u691C\u8A0E" : "");
  save();
  renderInfo();
};
$("black").onclick = () => orient("black");
$("white").onclick = () => orient("white");
$("random").onclick = () => orient("random");
levels.forEach((text, i) => {
  $("level").add(new Option(text, String(i)));
  const option = button("", "levelOption", () => centerLevel(i));
  option.append(node("span", text));
  $("levelWheel").append(option);
});
function scaleWheel() {
  const wheel = $("levelWheel"), midpoint = wheel.getBoundingClientRect().left + wheel.clientWidth / 2;
  let best = 0, distance = Infinity;
  [...wheel.children].forEach((b, i) => {
    const r = b.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - midpoint);
    const weight = Math.max(0, 1 - d / (b.offsetWidth * 2.65));
    b.style.opacity = String(0.36 + 0.64 * weight);
    b.firstElementChild.style.transform = "scale(" + (0.62 + 0.38 * weight) + ")";
    if (d < distance) {
      distance = d;
      best = i;
    }
  });
  if (wheel.clientWidth && +$("level").value !== best) chooseLevel(best);
}
$("levelWheel").onscroll = scaleWheel;
try {
  $("effects").checked = localStorage.getItem("jyuku:effects") !== "off";
} catch {
}
$("effects").onchange = () => {
  try {
    localStorage.setItem("jyuku:effects", $("effects").checked ? "on" : "off");
  } catch {
    notice("\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
  }
};
$("level").value = "3";
for (const el of document.querySelectorAll("[data-go]"))
  el.onclick = () => navigate(
    el.dataset.go,
    el.dataset.go === "settings" ? { from: screen } : {}
  );
$("settingsBack").onclick = () => navigate(route.get("from") === "title" ? "title" : "setup");
var cancelPinch = (event) => {
  if (event.cancelable) event.preventDefault();
};
for (const type of ["gesturestart", "gesturechange", "gestureend"])
  document.addEventListener(type, cancelPinch, {
    passive: false,
    capture: true
  });
for (const type of ["touchstart", "touchmove"])
  document.addEventListener(
    type,
    (event) => {
      if (event.touches.length > 1) cancelPinch(event);
    },
    { passive: false, capture: true }
  );
document.addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey) cancelPinch(event);
  },
  { passive: false, capture: true }
);
window.addEventListener("hashchange", routePage);
window.addEventListener("resize", () => {
  if (screen === "review" && game) {
    plot();
    centerMove();
  }
  if (screen === "archive") renderArchive();
  if (screen === "setup") centerLevel(+$("level").value);
});
document.addEventListener("visibilitychange", () => {
  logEvent("visibility", { hidden: document.hidden });
  flushDiagnostics();
  if (document.hidden) {
    skipCut();
    clearTimeout(wheelTimer);
    save();
    if (screen === "live" && ongoing()) {
      epoch++;
      cpuBookController?.abort();
      cpu.dispose();
    }
    analyst?.pause();
    remaining?.pause();
    takeStandby()?.forEach((r) => r.dispose());
  } else if (analyst && (screen !== "live" || ongoing())) {
    if (screen === "live") {
      if (!saveBlocked && !$("confirmDialog").open) {
        cpuStatus = "";
        advance();
      }
    } else if (screen === "tasks") analyst.focus(index, true);
    else {
      analyst.focus(index, true);
      render();
    }
  } else remaining?.focus(-1, false);
});
window.addEventListener("online", () => {
  bookMarker?.controller?.abort();
  bookMarker = null;
  if (screen === "live" && game) renderLive();
  else if (screen === "review" && game) renderInfo();
});
window.addEventListener("pagehide", () => {
  logEvent("pagehide");
  flushDiagnostics();
  save();
  if (screen === "live" && ongoing()) {
    epoch++;
    cpu.dispose();
    analyst?.pause();
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted && !document.hidden && screen === "live" && ongoing() && analyst?.paused && !saveBlocked && !$("confirmDialog").open)
    advance();
});
installTest($("cpuTest"), $("testStatus"));
$("exportDiagnostics").onclick = () => {
  flushDiagnostics();
  const url = URL.createObjectURL(
    new Blob([diagnosticText()], { type: "application/json" })
  );
  const link = node("a");
  link.href = url;
  link.download = "shogi-jyuku-diagnostics-" + Date.now() + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
};
$("exportGames").onclick = async () => {
  try {
    const data = await backup();
    if (!data.games.length) return notice("\u66F8\u304D\u51FA\u305B\u308B\u68CB\u8B5C\u304C\u3042\u308A\u307E\u305B\u3093");
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data)], {
        type: "application/json"
      })
    );
    const link = node("a");
    link.href = url;
    link.download = "shogi-jyuku-" + Date.now() + ".json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6e4);
  } catch {
    notice("\u68CB\u8B5C\u3092\u66F8\u304D\u51FA\u305B\u307E\u305B\u3093\u3067\u3057\u305F");
  }
};
function validateGame(g) {
  const move = (s) => typeof s === "string" && /^(?:[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i])$/.test(s);
  const ply = (n) => Number.isInteger(n) && n >= 0 && n <= g.moves.length;
  const line = (l) => Number.isInteger(l.score) && Math.abs(l.score) <= 2147483647 && ["cp", "mate"].includes(l.unit) && Number.isInteger(l.depth) && l.depth >= 0 && l.depth < 2048 && Array.isArray(l.pv) && l.pv.every(move);
  if (typeof g.id !== "string" || !/^[\w-]{1,128}$/.test(g.id) || !["\u52DD\u3061", "\u8CA0\u3051", "\u5F15\u304D\u5206\u3051"].includes(g.result) || !["black", "white"].includes(g.side) || !Number.isSafeInteger(g.finished) || !Number.isInteger(g.level) || !levels[g.level] || g.rival != null && (!Number.isInteger(g.rival) || !rivals[g.rival]) || g.book != null && typeof g.book !== "string" || typeof g.reason !== "string" || !Array.isArray(g.moves) || !g.moves.every(move) || !Array.isArray(g.marks) || !g.marks.every(ply) || g.budgets != null && (!Array.isArray(g.budgets) || !g.budgets.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)))
    throw Error();
  for (const [p, s] of Object.entries(g.scores)) {
    if (!ply(+p) || String(+p) !== p) throw Error();
    if (s.unit === "end" && Math.abs(s.score) === 1) continue;
    if (!line(s) || s.preview && !line(s.preview) || s.lines && (!Array.isArray(s.lines) || s.lines.length > 3 || !s.lines.every(line)))
      throw Error();
  }
  if (g.startPly != null && !ply(g.startPly)) throw Error();
  if (g.inherited != null) {
    if (typeof g.inherited !== "object" || Array.isArray(g.inherited))
      throw Error();
    for (const [p, v] of Object.entries(g.inherited)) {
      if (!ply(+p) || +p < 1 || String(+p) !== p || !v || !Number.isInteger(v.score) || Math.abs(v.score) > 2147483647 || !["cp", "mate"].includes(v.unit) || v.unit === "mate" && !v.score || !Number.isInteger(v.depth) || v.depth < 0 || v.depth >= 2048 || typeof v.book !== "boolean" || typeof v.stable !== "boolean" || v.book && !validBookValue(v))
        throw Error();
    }
  }
  buildRecord(g);
}
$("importGames").onclick = () => $("gameFile").click();
$("gameFile").onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  let data;
  try {
    data = JSON.parse(await file.text());
    if (data.format !== "shogi-jyuku-1" || !Array.isArray(data.games))
      throw Error();
    data.games.forEach(validateGame);
  } catch {
    return notice("\u6607\u9F8D\u306E\u68CB\u8B5C\u30D5\u30A1\u30A4\u30EB\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");
  }
  try {
    const count = await mergeGames(data.games);
    notice(count ? count + "\u5C40\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F" : "\u8FFD\u52A0\u3059\u308B\u68CB\u8B5C\u306F\u3042\u308A\u307E\u305B\u3093");
  } catch {
    notice("\u68CB\u8B5C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
  }
};
async function init() {
  const saved = restore();
  if (saved?.result) await archive(saved, true);
  if (saved && !saved.result && !location.hash) navigate("live", {}, true);
  else routePage();
}
init().catch(() => {
  change("title");
  notice("\u5C65\u6B74\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
});
$("download").disabled = true;
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(async () => {
    const isolate = () => {
      if (screen !== "title" || globalThis.crossOriginIsolated || !navigator.serviceWorker.controller)
        return;
      try {
        if (sessionStorage.getItem("jyuku:isolation")) return;
        sessionStorage.setItem("jyuku:isolation", "1");
        logEvent("service-worker-reload");
        flushDiagnostics();
        location.reload();
      } catch {
      }
    };
    if (!navigator.serviceWorker.controller)
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => setTimeout(isolate, 300),
        { once: true }
      );
    else if (!globalThis.crossOriginIsolated) setTimeout(isolate, 300);
    $("offline").textContent = "\u672C\u4F53\u3068AI\u306F\u30AA\u30D5\u30E9\u30A4\u30F3\u5229\u7528\u53EF\u80FD\u3002\u5B9A\u8DE1\u306F\u4F7F\u7528\u6642\u306B\u53D6\u5F97\u3057\u307E\u3059\u3002";
    $("download").disabled = false;
    if ((await (await caches.open(bookCache)).keys()).length === partitions)
      $("offline").textContent = "\u672C\u4F53\u30FBAI\u30FB\u65B0\u30DA\u30BF\u30B7\u30E7\u30C3\u30AF\u5B9A\u8DE1\u3092\u4FDD\u5B58\u6E08\u307F\u3067\u3059\u3002";
    $("download").onclick = async () => {
      $("download").disabled = true;
      try {
        await cacheBooks(
          (n) => $("offline").textContent = "\u5B9A\u8DE1\u3092\u4FDD\u5B58\u4E2D " + n + "%"
        );
        $("offline").textContent = "\u65B0\u30DA\u30BF\u30B7\u30E7\u30C3\u30AF\u5B9A\u8DE1\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002";
      } catch {
        $("offline").textContent = "\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u901A\u4FE1\u3068\u7A7A\u304D\u5BB9\u91CF\u3092\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002";
      } finally {
        $("download").disabled = false;
      }
    };
  }).catch(() => {
    $("offline").textContent = "\u30AA\u30D5\u30E9\u30A4\u30F3\u6E96\u5099\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002";
  });
}
