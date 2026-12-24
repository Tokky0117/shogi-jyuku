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
function vectorToDirectionAndDistance(x2, y) {
  if (x2 === 1 && y === -2) {
    return { direction: Direction.RIGHT_UP_KNIGHT, distance: 1, ok: true };
  }
  if (x2 === -1 && y === -2) {
    return { direction: Direction.LEFT_UP_KNIGHT, distance: 1, ok: true };
  }
  if (x2 === 1 && y === 2) {
    return { direction: Direction.RIGHT_DOWN_KNIGHT, distance: 1, ok: true };
  }
  if (x2 === -1 && y === 2) {
    return { direction: Direction.LEFT_DOWN_KNIGHT, distance: 1, ok: true };
  }
  if (x2 !== 0 && y !== 0 && Math.abs(x2) !== Math.abs(y)) {
    return { direction: "", distance: 0, ok: false };
  }
  let dx = x2;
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
  static newByXY(x2, y) {
    return new _Square(9 - x2, y + 1);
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
    for (let i2 = 0; i2 < 81; i2 += 1) {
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
      for (let x2 = 0; x2 < 9; x2 += 1) {
        const piece = this.at(Square.newByXY(x2, y));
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
      let x2 = 0;
      for (let i2 = 0; i2 < rows[y].length; i2 += 1) {
        let c = rows[y][i2];
        if (c === "+") {
          i2 += 1;
          c += rows[y][i2];
        }
        const n = sfenCharToNumber(c);
        if (n) {
          x2 += n;
        } else {
          this.set(Square.newByXY(x2, y), Piece.newBySFEN(c));
          x2 += 1;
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
      let step = 0;
      for (let square2 = target.neighbor(dir); square2.valid; square2 = square2.neighbor(dir)) {
        step += 1;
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
          return type === MoveType.LONG || type === MoveType.SHORT && step === 1;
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
      let x2 = 0;
      for (let i2 = 0; i2 < rows[y].length; i2 += 1) {
        let c = rows[y][i2];
        if (c === "+") {
          i2 += 1;
          c += rows[y][i2];
        }
        const n = sfenCharToNumber(c);
        if (n) {
          x2 += n;
        } else if (Piece.isValidSFEN(c)) {
          x2 += 1;
        } else {
          return false;
        }
      }
      if (x2 !== 9) {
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
    for (let i2 = 0; i2 < sections.length; i2 += 1) {
      const section = sections[i2];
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
    const position = new _Position();
    return position.resetBySFEN(sfen) ? position : null;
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
  copyFrom(position) {
    this._board.copyFrom(position._board);
    this._color = position.color;
    this._blackHand.copyFrom(position._blackHand);
    this._whiteHand.copyFrom(position._whiteHand);
  }
  /**
   * クローンを生成します。
   */
  clone() {
    const position = new _Position();
    position.copyFrom(this);
    return position;
  }
};
function countExistingPieces(position) {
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
    const piece = position.board.at(square2);
    if (piece) {
      result[piece.type] += 1;
    }
  });
  position.blackHand.forEach((pieceType, n) => {
    result[pieceType] += n;
  });
  position.whiteHand.forEach((pieceType, n) => {
    result[pieceType] += n;
  });
  return result;
}
function countNotExistingPieces(position) {
  const existed = countExistingPieces(position);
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
function countJishogiDeclarationPoint(position, color) {
  let point = 0;
  for (const piece of invadingPieces(position.board, color)) {
    const type = piece.unpromoted().type;
    point += type === PieceType.BISHOP || type === PieceType.ROOK ? 5 : 1;
  }
  const hand = position.hand(color);
  point += hand.count(PieceType.PAWN) + hand.count(PieceType.LANCE) + hand.count(PieceType.KNIGHT) + hand.count(PieceType.SILVER) + hand.count(PieceType.GOLD) + hand.count(PieceType.BISHOP) * 5 + hand.count(PieceType.ROOK) * 5;
  if (color === Color.WHITE) {
    const notExisting = countNotExistingPieces(position);
    point += notExisting.pawn + notExisting.lance + notExisting.knight + notExisting.silver + notExisting.gold + notExisting.bishop * 5 + notExisting.rook * 5;
  }
  return point;
}
function judgeJishogiDeclaration(rule, position, color) {
  if (position.color !== color) {
    return JishogiDeclarationResult.LOSE;
  }
  const king = position.board.findKing(color);
  if (!king || !isPromotableRank(color, king.rank)) {
    return JishogiDeclarationResult.LOSE;
  }
  if (position.board.isChecked(color)) {
    return JishogiDeclarationResult.LOSE;
  }
  if (invadingPieces(position.board, color).length < 10) {
    return JishogiDeclarationResult.LOSE;
  }
  const point = countJishogiDeclarationPoint(position, color);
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
function getDirectionModifier(move, position) {
  const piece = new Piece(move.color, move.pieceType);
  const others = position.listAttackersByPiece(move.to, piece).filter((square2) => {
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
function formatMove(position, move, opt) {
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
  ret += getDirectionModifier(move, position);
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
  getStandardMetadata(key2) {
    return this.standard.get(key2);
  }
  /**
   * 定義済みのメタデータを設定します。
   * @param key
   * @param value
   */
  setStandardMetadata(key2, value) {
    if (value) {
      this.standard.set(key2, value);
    } else {
      this.standard.delete(key2);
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
  getCustomMetadata(key2) {
    return this.custom.get(key2);
  }
  /**
   * カスタムメタデータを設定します。
   * @param key
   * @param value
   */
  setCustomMetadata(key2, value) {
    if (value) {
      this.custom.set(key2, value);
    } else {
      this.custom.delete(key2);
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
  static newRootEntry(position) {
    return new _NodeImpl(
      0,
      // ply
      null,
      // prev
      0,
      // branchIndex
      true,
      // activeBranch
      position.color,
      // color
      specialMove(SpecialMoveType.START),
      // move
      false,
      // isCheck
      "\u958B\u59CB\u5C40\u9762",
      // displayText
      position.sfen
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
  constructor(position) {
    this.metadata = new RecordMetadata();
    this._initialPosition = position ? position.clone() : new Position();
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
  clear(position) {
    this.metadata = new RecordMetadata();
    if (position) {
      this._initialPosition = position.clone();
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
    const variation = [];
    let first = node2;
    for (let p = node2; p.prev; p = p.prev) {
      variation.unshift(p);
      first = p.prev;
    }
    if (this.first !== first) {
      return false;
    }
    const orgNode = this._current;
    this._goto(0);
    for (const p of variation) {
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
    const path = this.movesBefore;
    this._goto(0);
    this.mergeIntoCurrentPosition(record2);
    for (let i2 = 1; i2 < path.length; i2++) {
      this._append(path[i2].move, { ignoreValidation: true });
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
    const route = [];
    for (let p = node2; p; p = p.prev) {
      route[p.ply] = p;
    }
    while (this._current !== route[this._current.ply]) {
      this.goBack();
    }
    while (route.length > this._current.ply + 1) {
      this.append(route[this._current.ply + 1].move);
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
  getRepetitionCount(position) {
    return this.repetitionCounts[position.sfen] || 0;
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
    const position = "position " + (useStartpos ? "startpos" : "sfen " + this.initialPosition.sfen);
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
      return position;
    }
    return [position, "moves"].concat(moves).join(" ");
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
    for (const key2 of Object.values(RecordMetadataKey)) {
      const value = this.metadata.getStandardMetadata(key2);
      if (value) {
        subtree.metadata.setStandardMetadata(key2, value);
      }
    }
    for (const key2 of this.metadata.customMetadataKeys) {
      const value = this.metadata.getCustomMetadata(key2);
      if (value) {
        subtree.metadata.setCustomMetadata(key2, value);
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
    const position = Position.newBySFEN(sections.slice(0, movesIndex).join(" "));
    if (!position) {
      return new InvalidUSIError(data);
    }
    return _Record.newByUSIFromMoves(sections.slice(movesIndex).join(" "), position);
  }
  static newByUSIFromMoves(data, position) {
    const record2 = new _Record(position);
    if (data.length === 0) {
      return record2;
    }
    const sections = data.split(" ");
    if (sections[0] !== "moves") {
      return new InvalidUSIError(data);
    }
    for (let i2 = 1; i2 < sections.length; i2++) {
      if (sections[i2] === "resign") {
        record2.append(SpecialMoveType.RESIGN);
        break;
      } else if (sections[i2] === "rep_draw") {
        record2.append(SpecialMoveType.REPETITION_DRAW);
        break;
      } else if (sections[i2] === "draw") {
        record2.append(SpecialMoveType.DRAW);
        break;
      } else if (sections[i2] === "timeout") {
        record2.append(SpecialMoveType.TIMEOUT);
        break;
      } else if (sections[i2] === "break") {
        record2.append(SpecialMoveType.INTERRUPT);
        break;
      } else if (sections[i2] === "win") {
        record2.append(SpecialMoveType.ENTERING_OF_KING);
        break;
      }
      const parsed = parseUSIMove(sections[i2]);
      if (!parsed) {
        break;
      }
      let move = record2.position.createMove(parsed.from, parsed.to);
      if (!move) {
        return new InvalidMoveError(sections[i2]);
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
    const position = sfen === "" ? new Position() : Position.newBySFEN(sfen + " 1");
    if (!position) {
      return new Error("Invalid SFEN in USEN.");
    }
    const record2 = new _Record(position);
    let activeNode = record2.first;
    for (let si = 1; si < sections.length; si++) {
      const [n, moves, special] = sections[si].split(".");
      if (!/[0-9]+/.test(n)) {
        return new Error("Invalid USEN ply format.");
      }
      record2.goto(parseInt(n));
      for (let i2 = 0; i2 < moves.length; i2 += 3) {
        const m = parseInt(moves.slice(i2, i2 + 3), 36);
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
      const route = [];
      for (let p = activeNode; p; p = p.prev) {
        route[p.ply] = p;
      }
      while (record2._current !== route[record2._current.ply]) {
        record2.goBack();
      }
      while (route.length > record2._current.ply + 1) {
        record2.append(route[record2._current.ply + 1].move);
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

// node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start2) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start2 += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0;
  if (!sl || st.f && !st.l)
    return buf || new u8(0);
  var noBuf = !buf;
  var resize = noBuf || st.i != 2;
  var noSt = st.i;
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  var tbts = sl * 8;
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, t), bt);
        st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final);
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var et = /* @__PURE__ */ new u8(0);
var b2 = function(d, b) {
  return d[b] | d[b + 1] << 8;
};
var b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var b8 = function(d, b) {
  return b4(d, b) + b4(d, b + 4) * 4294967296;
};
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
var dutf8 = function(d) {
  for (var r = "", i2 = 0; ; ) {
    var c = d[i2++];
    var eb = (c > 127) + (c > 223) + (c > 239);
    if (i2 + eb > d.length)
      return { s: r, r: slc(d, i2 - 1) };
    if (!eb)
      r += String.fromCharCode(c);
    else if (eb == 3) {
      c = ((c & 15) << 18 | (d[i2++] & 63) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
    } else if (eb & 1)
      r += String.fromCharCode((c & 31) << 6 | d[i2++] & 63);
    else
      r += String.fromCharCode((c & 15) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63);
  }
};
function strFromU8(dat, latin1) {
  if (latin1) {
    var r = "";
    for (var i2 = 0; i2 < dat.length; i2 += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
    return r;
  } else if (td) {
    return td.decode(dat);
  } else {
    var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
    if (r.length)
      err(8);
    return s;
  }
}
var slzh = function(d, b) {
  return b + 30 + b2(d, b + 26) + b2(d, b + 28);
};
var zh = function(d, b, z) {
  var fnl = b2(d, b + 28), fn = strFromU8(d.subarray(b + 46, b + 46 + fnl), !(b2(d, b + 8) & 2048)), es = b + 46 + fnl, bs = b4(d, b + 20);
  var _a2 = z && bs == 4294967295 ? z64e(d, es) : [bs, b4(d, b + 24), b4(d, b + 42)], sc = _a2[0], su = _a2[1], off = _a2[2];
  return [b2(d, b + 10), sc, su, fn, es + b2(d, b + 30) + b2(d, b + 32), off];
};
var z64e = function(d, b) {
  for (; b2(d, b) != 1; b += 4 + b2(d, b + 2))
    ;
  return [b8(d, b + 12), b8(d, b + 4), b8(d, b + 20)];
};
function unzipSync(data, opts) {
  var files = {};
  var e = data.length - 22;
  for (; b4(data, e) != 101010256; --e) {
    if (!e || data.length - e > 65558)
      err(13);
  }
  ;
  var c = b2(data, e + 8);
  if (!c)
    return {};
  var o = b4(data, e + 16);
  var z = o == 4294967295 || c == 65535;
  if (z) {
    var ze = b4(data, e - 12);
    z = b4(data, ze) == 101075792;
    if (z) {
      c = b4(data, ze + 32);
      o = b4(data, ze + 48);
    }
  }
  var fltr = opts && opts.filter;
  for (var i2 = 0; i2 < c; ++i2) {
    var _a2 = zh(data, o, z), c_2 = _a2[0], sc = _a2[1], su = _a2[2], fn = _a2[3], no = _a2[4], off = _a2[5], b = slzh(data, off);
    o = no;
    if (!fltr || fltr({
      name: fn,
      size: sc,
      originalSize: su,
      compression: c_2
    })) {
      if (!c_2)
        files[fn] = slc(data, b, b + sc);
      else if (c_2 == 8)
        files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
      else
        err(14, "unknown compression type " + c_2);
    }
  }
  return files;
}

// app/books.js
var books = {
  peta: "\u65B0\u30DA\u30BF\u30B7\u30E7\u30C3\u30AF"
};
var square = (n) => String(Math.floor(n / 9) + 1) + "abcdefghi"[n % 9];
function decode(n) {
  const from = Math.floor(n % 8192 / 81);
  return (from < 81 ? square(from) : "PLNSGBR"[from - 81] + "*") + square(n % 8192 % 81) + (n >= 8192 ? "+" : "");
}
async function lookup(position, id) {
  if (id === "none") return [];
  const sfen = position.sfen.split(" ").slice(0, 3).join(" ");
  if (extras[id]) return lookupCustom(position, id, sfen);
  const key2 = new DataView(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sfen))
  );
  const hash = key2.getBigUint64(0);
  const res = await fetch(id + ".book." + (key2.getUint8(0) >> 4));
  if (!res.ok) throw Error("\u5B9A\u8DE1\u306E\u53D6\u5F97\u5931\u6557");
  const data = new DataView(await res.arrayBuffer());
  let left = 0, right = data.byteLength / 10;
  while (left < right) {
    const mid = left + right >> 1;
    if (data.getBigUint64(mid * 10) < hash) left = mid + 1;
    else right = mid;
  }
  const moves = [];
  for (let i2 = left * 10; i2 < data.byteLength && data.getBigUint64(i2) === hash; i2 += 10) {
    const usi = decode(data.getUint16(i2 + 8));
    const move = position.createMoveByUSI(usi);
    if (move && position.isValidMove(move)) moves.push(usi);
  }
  return moves;
}
async function cacheBooks(report) {
  const paths = Object.keys(books).flatMap(
    (id) => Array.from({ length: 16 }, (_, i2) => id + ".book." + i2)
  );
  let n = 0;
  for (const path of paths) {
    const response = await fetch(path);
    if (!response.ok) throw Error(path);
    await response.arrayBuffer();
    report(Math.round(++n / paths.length * 100));
  }
}
var downloads = {
  standard: {
    path: "v4.73_book/standard_book.zip",
    sha256: "9eb11fa7495fddd5c24522ec40faac7896a92a4ba274a8baf1f951f318e54575"
  },
  large: {
    path: "v4.73_book/yaneura_book1_V101.zip",
    sha256: "9c3a72777326ce6172d02dcd9fcba0d69be629f758f5da3b6f275cee5c826996"
  },
  true: {
    path: "v4.73_book/yaneura_book3.zip",
    sha256: "b613e1b59801f5e8f43096cb2498d30360464932365ee4d34346b63c8698e0e0"
  },
  100: {
    path: "BOOK-100T-Shock/100T-shock-book.zip",
    sha256: "405ae4bb7d3c721005ced66a4afb3696403414bce4b84b2d6f2514f88374f220"
  },
  700: {
    path: "BOOK-700T-Shock/700T-shock-book.zip",
    sha256: "0d14943c5e960fad35d554bea6700edcbd929e9cdb5fa048dc6c472a89cb90c3"
  }
};
var extras = {
  standard: "\u6A19\u6E96\u5B9A\u8DE1",
  large: "\u3084\u306D\u3046\u3089\u5927\u5B9A\u8DE1",
  true: "\u771F\u3084\u306D\u3046\u3089\u5B9A\u8DE1",
  100: "100\u30C6\u30E9\u30B7\u30E7\u30C3\u30AF",
  700: "700\u30C6\u30E9\u30B7\u30E7\u30C3\u30AF",
  book2: "\u8D85\u3084\u306D\u3046\u3089\u5B9A\u8DE1",
  book4: "\u6975\u3084\u306D\u3046\u3089\u5B9A\u8DE1"
};
var userCache = "jyuku-imports-v1";
async function imported() {
  const cache = await caches.open(userCache);
  const ids = [];
  for (const id of Object.keys(extras)) {
    if (await cache.match(id + ".db")) ids.push(id);
  }
  return ids;
}
async function importFile(id, file) {
  let db2 = file;
  if (/\.zip$/i.test(file.name)) {
    const expected = downloads[id];
    if (!expected) throw Error("\u3053\u306E\u5B9A\u8DE1\u306F\u5C55\u958B\u6E08\u307F\u306E .db \u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const digest = Array.from(
      hash,
      (n) => n.toString(16).padStart(2, "0")
    ).join("");
    if (digest !== expected.sha256)
      throw Error(
        "\u5B9A\u8DE1\u306E\u7A2E\u985E\u3068\u516C\u5F0FZIP\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093\u3002\u767B\u9332\u5148\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
      );
    const files = unzipSync(bytes, {
      filter: (entry) => entry.name.endsWith(".db")
    });
    db2 = new Blob([Object.values(files)[0]]);
  }
  const head = await db2.slice(0, 4096).text();
  if (!/^sfen [^ ]+ [bw] [^ ]+ \d+/m.test(head))
    throw Error("\u3084\u306D\u3046\u3089\u738B\u5F62\u5F0F\u306E .db \u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  const cache = await caches.open(userCache);
  await cache.put(id + ".db", new Response(db2));
}
async function lookupCustom(position, id, sfen) {
  const cache = await caches.open(userCache);
  const result = await cache.match(id + ".db");
  if (!result) throw Error("\u672A\u767B\u9332\u306E\u5B9A\u8DE1");
  const reader = result.body.getReader();
  const decoder = new TextDecoder();
  let carry = "", found = false;
  const started = performance.now();
  try {
    while (performance.now() - started < 1400) {
      const { value, done } = await reader.read();
      const lines = (carry + decoder.decode(value, { stream: !done })).split(
        /\r?\n/
      );
      if (!done) carry = lines.pop();
      for (const line of lines) {
        if (line.startsWith("sfen ")) {
          if (found) return [];
          found = line.startsWith("sfen " + sfen + " ");
        } else if (found) {
          const usi = line.split(" ")[0];
          if (!/^(?:[1-9][a-i]|[PLNSGBR]\*)[1-9][a-i]\+?$/.test(usi)) continue;
          const move = position.createMoveByUSI(usi);
          if (move && position.isValidMove(move)) return [usi];
        }
      }
      if (done) return [];
    }
    throw Error("\u5B9A\u8DE1\u306E\u691C\u7D22\u6642\u9593\u8D85\u904E");
  } finally {
    await reader.cancel();
  }
}

// app/search.js
var Search = class {
  stop() {
    this.worker?.terminate();
    this.worker = null;
    clearTimeout(this.timer);
  }
  run(position, options2, done, progress, fail, limit = 1e4) {
    this.stop();
    const worker = this.worker = new Worker("./engine.js");
    let results = [];
    const finish2 = (move) => {
      this.stop();
      if (!move && !results[0]) return fail();
      done(results.filter(Boolean), move || results[0].pv[0]);
    };
    worker.onerror = () => {
      this.stop();
      fail();
    };
    const started = performance.now();
    this.timer = setTimeout(worker.onerror, limit);
    worker.onmessage = ({ data }) => {
      if (worker !== this.worker) return;
      if (data.startsWith("error")) return worker.onerror();
      if (data === "readyok") {
        clearTimeout(this.timer);
        this.timer = setTimeout(
          () => finish2(),
          Math.max(1, limit - performance.now() + started)
        );
        worker.postMessage([
          "setoption name MultiPV value " + options2.count,
          position,
          "go " + options2.go
        ]);
        return;
      }
      if (data.startsWith("bestmove")) return finish2(data.split(" ")[1]);
      const match = data.match(
        /depth (\d+).*?multipv (\d+) score (cp|mate) ([-+]?\d+|[-+]) .*?pv (.+)/
      );
      if (!match) return;
      const [, depth, rank, unit, raw, line] = match;
      const score = Number(raw) || (raw === "-" ? -1 : raw === "+" ? 1 : 0);
      const item = {
        depth: +depth,
        unit,
        score,
        pv: line.trim().split(/\s+/).slice(0, 16)
      };
      if (!results[rank - 1] || !data.includes("bound"))
        results[rank - 1] = item;
      progress?.(results.filter(Boolean));
    };
  }
};
var analysis = { count: 1, go: "movetime 9900" };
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
function opponent(level) {
  const nodes = [100, 250, 550, 1200, 3e3, 8e3, 24e3, 9e4, 0][level];
  return {
    count: level < 4 ? 4 : 1,
    go: "btime 180000 wtime 180000 byoyomi 1000" + (nodes ? " nodes " + nodes : "")
  };
}
function choose(rows, best, level) {
  if (level >= 4 || rows.length < 2 || rows[0].unit === "mate") return best;
  const choices = rows.filter(
    (r) => r.unit === "cp" && r.score >= rows[0].score - [320, 210, 120, 60][level]
  );
  if (!choices.length || Math.random() < [0.3, 0.45, 0.6, 0.8][level])
    return best;
  return choices[Math.floor(Math.random() * choices.length)].pv[0];
}

// app/storage.js
var db = new Promise((resolve, reject) => {
  const request = indexedDB.open("shogi-jyuku", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("history", { keyPath: "id" });
  request.onerror = () => reject(request.error);
  request.onsuccess = () => resolve(request.result);
});
var key = "jyuku:playing";
var restore = () => JSON.parse(localStorage.getItem(key) || "null");
function snapshot(game2) {
  localStorage.setItem(key, JSON.stringify(game2));
}
async function archive(game2) {
  const database = await db;
  await new Promise((resolve, reject) => {
    const tx = database.transaction("history", "readwrite");
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    tx.objectStore("history").put(game2);
  });
  if (restore()?.id === game2.id) localStorage.removeItem(key);
}
async function list() {
  const database = await db;
  return new Promise((resolve, reject) => {
    const request = database.transaction("history").objectStore("history").getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.finished - a.finished));
  });
}

// app/main.js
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
var ranks = "\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D";
var cpu = new Search();
var evaluator = new Search();
var review = new Search();
var game;
var record;
var screen;
var side = "black";
var index = 0;
var selection = null;
var options = [];
var epoch = 0;
var provisional = {};
var flashTimer;
var searching = null;
var failed = /* @__PURE__ */ new Set();
var saving = false;
var ongoing = () => game && !game.result;
var human = () => ongoing() && record.position.color === game.side;
var description = (g) => label(g.side) + " \u30FB \u30A2\u30DE" + levels[g.level] + " \u30FB " + (books[g.book] || extras[g.book] || "\u5B9A\u8DE1\u306A\u3057");
function notice(message = "") {
  $("notice").hidden = !message;
  $("notice").textContent = message;
}
function save() {
  try {
    snapshot(game);
  } catch {
    notice("\u4E00\u6642\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30D6\u30E9\u30A6\u30B6\u306E\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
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
function change(view) {
  screen = view;
  $("table").hidden = view === "archive";
  $("setup").hidden = view !== "setup";
  $("play").hidden = view !== "live" && view !== "review";
  $("archive").hidden = view !== "archive";
  $("history").classList.toggle("on", view === "archive" || view === "review");
  $("home").classList.toggle("on", view === "setup" || view === "live");
  $("tools").hidden = view !== "live";
  $("review").hidden = $("again").hidden = view !== "review";
  $("flash").textContent = "";
  selection = null;
  options = [];
  review.stop();
  if (!ongoing()) stopAnalysis();
  if (view !== "archive") render();
}
function setup() {
  if (saving) return;
  game = null;
  record = new Record();
  index = 0;
  change("setup");
}
function orient(c) {
  side = c;
  for (const id of ["black", "white"]) $(id).classList.toggle("on", c === id);
  if (screen === "setup") render();
}
function start() {
  if (ongoing() || saving) return;
  const choice = $("book").value;
  const ids = [...Object.keys(books), ...extraIds];
  const book = choice === "random" ? ids[Math.floor(Math.random() * ids.length)] : choice;
  resume({
    id: crypto.randomUUID(),
    side,
    level: +$("level").value,
    book,
    effects: $("effects").checked,
    moves: [],
    marks: [],
    scores: {},
    drafts: {},
    started: Date.now()
  });
}
function resume(data) {
  flashed = data.moves.length;
  game = data;
  game.drafts ??= {};
  epoch++;
  provisional = {};
  failed.clear();
  record = buildRecord(game);
  index = game.moves.length;
  save();
  change("live");
  advance();
}
function select(from) {
  selection = from;
  options = from ? legalFrom(record.position, from) : [];
  drawBoard();
}
function clickSquare(square2) {
  if (screen !== "live" || !human()) return;
  const p = record.position;
  if (p.board.at(square2)?.color === p.color)
    return select(selection?.usi === square2.usi ? null : square2);
  const choices = options.filter((m) => m.to.equals(square2));
  if (choices.length === 1) return play(choices[0]);
  if (choices.length === 2) {
    $("plain").onclick = () => {
      $("promote").close();
      play(choices[0]);
    };
    $("promoted").onclick = () => {
      $("promote").close();
      play(choices[1]);
    };
    $("promote").showModal();
  } else select(null);
}
function drawBoard() {
  const p = record.position;
  const bottom = screen === "setup" ? side : game.side;
  const flip = bottom === "white";
  const cells = flip ? [...Square.all].reverse() : Square.all;
  const last = record.current.move?.to;
  $("files").replaceChildren(
    ...[...flip ? "123456789" : "987654321"].map((c) => node("small", c))
  );
  $("ranks").replaceChildren(
    ...(flip ? [...ranks].reverse() : [...ranks]).map((c) => node("small", c))
  );
  $("board").replaceChildren(
    ...cells.map((sq, i2) => {
      const piece = p.board.at(sq);
      const el = button("", "cell", () => clickSquare(sq));
      if ([20, 23, 47, 50].includes(i2)) el.classList.add("star");
      if (last?.equals(sq)) el.classList.add("last");
      if (selection?.usi === sq.usi) el.classList.add("selected");
      if (options.some((m) => m.to.equals(sq)))
        el.classList.add("target", piece ? "capture" : "empty");
      const name = piece ? pieceTypeToStringForBoard(piece.type) : "";
      el.setAttribute(
        "aria-label",
        sq.file + ranks[sq.rank - 1] + (piece ? " " + label(piece.color) + " " + name : "")
      );
      el.dataset.square = sq.usi;
      if (piece) {
        const stone = node("span", "", "stone");
        if (piece.color !== bottom) stone.classList.add("flip");
        if ("\u3068\u674F\u572D\u5168\u99AC\u9F8D".includes(name)) stone.classList.add("prom");
        const b = node("b");
        b.append(node("i", name));
        stone.append(b);
        el.append(stone);
      }
      return el;
    })
  );
  for (const [id, c] of [
    ["upper", reverseColor(bottom)],
    ["lower", bottom]
  ]) {
    const area = $(id);
    area.classList.toggle("active", p.color === c && screen === "live");
    area.replaceChildren(
      node(
        "strong",
        (c === "black" ? "\u25B2 " : "\u25B3 ") + (bottom === c ? "\u3042\u306A\u305F" : "CPU")
      )
    );
    for (const t of [...handPieceTypes].reverse()) {
      const n = p.hand(c).count(t);
      if (!n) continue;
      const el = button(
        pieceTypeToStringForBoard(t),
        selection === t ? "selected" : "",
        () => select(t === selection ? null : t)
      );
      if (n > 1) el.append(node("sup", n));
      el.disabled = screen !== "live" || c !== bottom || !human();
      area.append(el);
    }
    if (area.childElementCount === 1) area.append(node("small", "\u6301\u3061\u99D2\u306A\u3057"));
  }
}
function play(move) {
  if (!ongoing() || !record.append(move)) return;
  game.moves.push(move.usi);
  index = game.moves.length;
  selection = null;
  options = [];
  save();
  advance();
}
function advance() {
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
  if (screen === "live") render();
  queueAnalysis();
  if (!human()) cpuTurn();
}
async function cpuTurn() {
  const token = ++epoch;
  const p = record.position;
  const since = performance.now();
  function respond(usi) {
    if (epoch !== token) return;
    if (usi === "resign") return finish(game.side, "CPU\u6295\u4E86");
    if (usi === "win") return finish(p.color, "\u5165\u7389\u5BA3\u8A00\u52DD\u3061");
    const m = p.createMoveByUSI(usi);
    if (m && p.isValidMove(m)) play(m);
    else error();
  }
  function error() {
    if (epoch !== token) return;
    notice(
      "CPU\u306E\u601D\u8003\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u3059\u308B\u3068\u3053\u306E\u5C40\u9762\u304B\u3089\u518D\u958B\u3067\u304D\u307E\u3059\u3002"
    );
  }
  try {
    const moves = await Promise.race([
      lookup(p, game.book),
      new Promise((_, reject) => setTimeout(reject, 1500))
    ]);
    if (epoch !== token) return;
    if (moves.length) {
      setTimeout(
        () => respond(moves[0]),
        Math.max(0, 520 - (performance.now() - since))
      );
      return;
    }
  } catch {
    if (epoch !== token) return;
    notice("\u5B9A\u8DE1\u3092\u8AAD\u307F\u8FBC\u3081\u306A\u304B\u3063\u305F\u305F\u3081\u3001\u3053\u306E\u5C40\u9762\u306F\u901A\u5E38\u63A2\u7D22\u3067\u6307\u3057\u307E\u3059\u3002");
  }
  cpu.run(
    positionCommand(index),
    opponent(game.level),
    (rows, best) => {
      const move = choose(rows, best, game.level);
      setTimeout(
        () => respond(move),
        Math.max(0, 520 - (performance.now() - since))
      );
    },
    null,
    error,
    Math.max(1, 9800 - (performance.now() - since))
  );
}
async function storeFinal() {
  saving = true;
  $("again").disabled = true;
  $("history").disabled = true;
  try {
    await archive(game);
  } catch {
    notice(
      "\u5C65\u6B74\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u4FDD\u3057\u3066\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    );
    return;
  } finally {
    saving = false;
    $("history").disabled = false;
  }
  $("again").disabled = false;
}
function finish(winner, reason) {
  if (!ongoing()) return;
  epoch++;
  cpu.stop();
  stopAnalysis();
  game.finished = Date.now();
  game.result = !winner ? "\u5F15\u304D\u5206\u3051" : winner === game.side ? "\u52DD\u3061" : "\u8CA0\u3051";
  game.reason = reason;
  if (reason === "\u8A70\u307F" || reason === "\u5408\u6CD5\u624B\u306A\u3057")
    game.scores[index] = {
      unit: "end",
      text: reason,
      score: winner === "black" ? 1 : -1
    };
  save();
  const stored = storeFinal();
  if (screen !== "archive") openReview(game, index);
  else
    stored.then(() => {
      if (screen === "archive") historyView();
    });
}
function mark() {
  if (!ongoing()) return;
  const ply = game.moves.length;
  if (!game.marks.includes(ply)) {
    game.marks.push(ply);
    save();
  }
  flash("\u8981\u691C\u8A0E\u30FB" + ply + "\u624B\u76EE");
  renderInfo();
}
function flash(text, bad = false) {
  clearTimeout(flashTimer);
  $("flash").textContent = text;
  $("flash").className = bad ? "bad" : "";
  flashTimer = setTimeout(() => $("flash").textContent = "", 1300);
}
function normalized(row, ply) {
  return { ...row, score: row.score * (ply % 2 ? -1 : 1) };
}
function format(row) {
  if (!row) return "\u2014";
  if (row.unit === "end") return row.text;
  if (row.unit === "mate")
    return (row.score > 0 ? "\u5148\u624B" : "\u5F8C\u624B") + "\u306B\u8A70\u307F\u7B4B";
  return (row.score > 0 ? "+" : "") + row.score;
}
function scoreAt(ply) {
  return provisional[ply] || game.scores[ply] || game.drafts[ply];
}
function grade(ply) {
  if (ply < 1 || ply % 2 !== (game.side === "black" ? 1 : 0)) return;
  const before = scoreAt(ply - 1), after = scoreAt(ply);
  if (!before || !after) return;
  if (before.pv?.[0] === game.moves[ply - 1]) return "\u6700\u5584\u624B";
  const sign = game.side === "black" ? 1 : -1;
  const value = (row) => sign * (row.unit === "cp" ? row.score : Math.sign(row.score) * 1e5);
  const loss = value(before) - value(after);
  if (loss >= 300) return "\u60AA\u624B";
  if (loss >= 120) return "\u7591\u554F\u624B";
  if (loss <= 40 && loss >= -80) return "\u597D\u624B";
}
var flashed = -1;
function stopAnalysis() {
  evaluator.stop();
  searching = null;
}
function queueAnalysis() {
  if (!game || !ongoing() && screen !== "review") return;
  const missing = Array.from(
    { length: game.moves.length + 1 },
    (_, i2) => i2
  ).filter(
    (i2) => !game.scores[i2] && !failed.has(i2) && (ongoing() || i2 !== index)
  );
  const fresh = missing.find((i2) => !game.drafts[i2]);
  const ply = fresh ?? missing.at(-1);
  if (searching !== null) {
    if (fresh === void 0 || fresh === searching || !game.drafts[searching])
      return;
    stopAnalysis();
  }
  if (ply === void 0) return;
  searching = ply;
  function update(rows, complete) {
    const row = rows[0];
    if (row) {
      const result = normalized(row, ply);
      if (complete) {
        game.scores[ply] = result;
        delete game.drafts[ply];
        delete provisional[ply];
        if (ongoing()) save();
        else
          archive(game).catch(() => notice("\u89E3\u6790\u7D50\u679C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002"));
      } else {
        if (!game.drafts[ply] || result.depth >= game.drafts[ply].depth)
          provisional[ply] = result;
        if (result.depth >= 7 && !game.drafts[ply]) {
          game.drafts[ply] = result;
          if (ongoing()) save();
        }
      }
    }
    if (screen === "live" || screen === "review") renderInfo();
    if (screen === "live" && game.effects) {
      const mine = index % 2 === (game.side === "black" ? 1 : 0) ? index : index - 1;
      const verdict = grade(mine);
      if (verdict && mine > flashed && Math.min(scoreAt(mine - 1).depth, scoreAt(mine).depth) >= 7) {
        flashed = mine;
        flash(verdict, verdict === "\u60AA\u624B" || verdict === "\u7591\u554F\u624B");
      }
    }
    if (complete) {
      if (!row) failed.add(ply);
      searching = null;
    }
    queueAnalysis();
  }
  evaluator.run(
    positionCommand(ply),
    analysis,
    (r) => update(r, true),
    (r) => update(r, false),
    () => update([], true)
  );
}
function render() {
  drawBoard();
  if (screen === "setup") return;
  $("meta").textContent = description(game);
  $("turn").textContent = screen === "live" ? (human() ? "\u3042\u306A\u305F\u306E\u624B\u756A" : "CPU \u601D\u8003\u4E2D") + (record.position.checked ? " \u30FB \u738B\u624B" : "") : game.result + " \u30FB " + game.reason;
  $("ply").textContent = index + "\u624B\u76EE";
  if (screen === "review") {
    $("begin").disabled = $("prev").disabled = !index;
    $("end").disabled = $("next").disabled = index === game.moves.length;
    $("pins").replaceChildren(
      ...game.marks.map((i2) => button("\u2691 " + i2 + "\u624B\u76EE", "pin", () => seek(i2)))
    );
  }
  renderInfo();
}
function renderInfo() {
  const item = scoreAt(index);
  $("score").textContent = format(item);
  $("advantage").style.width = (item ? item.unit === "cp" ? 50 + 50 * Math.tanh(item.score / 1e3) : item.score > 0 ? 100 : 0 : 50) + "%";
  const marked = game.marks.includes(index);
  $("mark").classList.toggle("on", marked);
  $("mark").textContent = marked ? "\u2691 \u8981\u691C\u8A0E\u30FB\u8A18\u9332\u6E08\u307F" : "\u2691 \u8981\u691C\u8A0E";
  const judgement = grade(index);
  $("comment").textContent = (screen === "review" || game.effects) && judgement ? judgement : "";
  $("comment").className = ["\u60AA\u624B", "\u7591\u554F\u624B"].includes(judgement) ? "bad" : "";
  $("pending").textContent = game.scores[index] ? "" : failed.has(index) ? "\u672A\u53D6\u5F97" : item ? "\u66AB\u5B9A\u8A55\u4FA1" : "\u89E3\u6790\u4E2D";
  const list2 = $("moves");
  if (list2.dataset.id !== game.id || list2.childElementCount !== game.moves.length + 1 || list2.dataset.mode !== screen) {
    const p = new Position();
    const rows = [
      "\u958B\u59CB\u5C40\u9762",
      ...game.moves.map((usi) => {
        const m = p.createMoveByUSI(usi);
        const title = formatMove(p, m, { compatible: true });
        p.doMove(m);
        return title;
      })
    ];
    list2.replaceChildren(
      ...rows.map((title, i2) => {
        const el = button("", "item", () => seek(i2));
        el.disabled = screen !== "review";
        el.append(node("small", i2), node("b", title), node("span"));
        return el;
      })
    );
    list2.dataset.id = game.id;
    list2.dataset.mode = screen;
  }
  for (let i2 = 0; i2 < list2.children.length; i2++) {
    const row = list2.children[i2];
    row.classList.toggle("on", i2 === index);
    row.lastChild.textContent = (game.marks.includes(i2) ? "\u2691 " : "") + format(scoreAt(i2));
  }
  const active = list2.children[index];
  if (list2.dataset.active !== game.id + index + screen) {
    list2.scrollTop = active.offsetTop - list2.clientHeight / 2;
    list2.dataset.active = game.id + index + screen;
  }
}
function openReview(g, ply) {
  game = g;
  game.drafts ??= {};
  provisional = {};
  failed.clear();
  index = ply;
  record = buildRecord(g, ply);
  change("review");
  seek(ply);
}
function seek(ply) {
  if (screen !== "review") return;
  review.stop();
  index = ply;
  if (searching === ply) stopAnalysis();
  queueAnalysis();
  record = buildRecord(game, ply);
  render();
  const lines = $("lines");
  lines.textContent = "\u89E3\u6790\u4E2D\u2026";
  if (game.scores[ply]?.unit === "end") {
    lines.textContent = "\u7D42\u5C40";
    return;
  }
  function show(rows, final = false) {
    if (!rows.length) {
      if (final) {
        lines.textContent = "\u5019\u88DC\u624B\u306A\u3057";
        failed.add(ply);
        renderInfo();
      }
      return;
    }
    const result = normalized(rows[0], ply);
    if (!game.scores[ply]) provisional[ply] = result;
    if (final) {
      if (!game.scores[ply]) game.scores[ply] = result;
      delete game.drafts[ply];
      delete provisional[ply];
      archive(game).catch(() => notice("\u89E3\u6790\u7D50\u679C\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002"));
    }
    renderInfo();
    lines.replaceChildren(
      ...rows.map((row) => {
        const p = record.position.clone();
        const notation = [];
        for (const code of row.pv.slice(0, 8)) {
          const m = p.createMoveByUSI(code);
          if (!m || !p.isValidMove(m)) break;
          notation.push(formatMove(p, m, { compatible: true }));
          p.doMove(m);
        }
        const line = node("p");
        line.append(
          node("b", format(normalized(row, ply)) + "\u3000"),
          notation.join(" ")
        );
        return line;
      })
    );
  }
  review.run(
    positionCommand(ply),
    { ...analysis, count: 3 },
    (r) => show(r, true),
    (r) => show(r),
    () => {
      lines.textContent = "\u89E3\u6790\u5931\u6557\u3002\u5C40\u9762\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
    }
  );
}
async function historyView() {
  change("archive");
  const current = ongoing() ? game : null;
  const games = await list().catch(() => {
    notice("\u5C65\u6B74\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002");
    return [];
  });
  if (screen !== "archive") return;
  $("total").textContent = games.length + "\u5C40";
  const rows = games.map((g) => {
    const el = button("", "game", () => openReview(g, g.moves.length));
    el.append(node("b", g.result));
    const info = node("span", description(g));
    info.append(
      node("br"),
      node(
        "small",
        new Date(g.finished).toLocaleString("ja-JP") + " \u30FB " + g.moves.length + "\u624B \u30FB \u2691 " + g.marks.length
      )
    );
    if (current) el.disabled = true;
    el.append(info, node("span", "\u203A"));
    return el;
  });
  if (current)
    rows.unshift(
      button(
        "\u5BFE\u5C40\u306B\u623B\u308B\uFF08\u5BFE\u5C40\u7D42\u4E86\u5F8C\u306B\u5C65\u6B74\u3092\u518D\u751F\u3067\u304D\u307E\u3059\uFF09",
        "item",
        () => change("live")
      )
    );
  if (!games.length)
    rows.push(node("p", "\u7D42\u5C40\u3059\u308B\u3068\u3053\u3053\u306B\u68CB\u8B5C\u304C\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002"));
  $("games").replaceChildren(...rows);
}
$("home").onclick = () => ongoing() ? change("live") : setup();
$("history").onclick = historyView;
$("start").onclick = () => {
  flashed = -1;
  notice();
  start();
};
$("mark").onclick = mark;
$("resign").onclick = () => {
  if (confirm("\u6295\u4E86\u3057\u3066\u68CB\u8B5C\u3092\u4FDD\u5B58\u3057\u307E\u3059\u304B\uFF1F"))
    finish(reverseColor(game.side), "\u6295\u4E86");
};
$("black").onclick = () => orient("black");
$("white").onclick = () => orient("white");
$("again").onclick = setup;
$("begin").onclick = () => seek(0);
$("end").onclick = () => seek(game.moves.length);
$("prev").onclick = () => seek(index - 1);
$("next").onclick = () => seek(index + 1);
levels.forEach((text, i2) => $("level").add(new Option(text, String(i2))));
$("level").value = "3";
for (const [id, text] of [
  ["random", "\u30E9\u30F3\u30C0\u30E0\uFF08\u5BFE\u5C40\u3054\u3068\uFF09"],
  ...Object.entries(books),
  ["none", "\u5B9A\u8DE1\u306A\u3057"]
])
  $("book").add(new Option(text, id));
for (const [id, name] of Object.entries(extras))
  $("extra").add(new Option(name, id));
function setSource() {
  const file = downloads[$("extra").value];
  $("upstream").hidden = !file;
  if (file)
    $("upstream").href = "https://github.com/yaneurao/YaneuraOu/releases/download/" + file.path;
  $("importStatus").textContent = "";
}
$("extra").onchange = setSource;
setSource();
var extraIds = /* @__PURE__ */ new Set();
function addExtra(id) {
  if (extraIds.has(id)) return;
  extraIds.add(id);
  $("book").add(new Option(extras[id], id));
}
imported().then((ids) => ids.forEach(addExtra)).catch(() => {
  $("importStatus").textContent = "\u8FFD\u52A0\u5B9A\u8DE1\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3002";
});
$("db").onchange = async () => {
  const file = $("db").files[0];
  if (!file) return;
  const id = $("extra").value;
  $("start").disabled = true;
  $("db").disabled = true;
  $("extra").disabled = true;
  $("importStatus").textContent = "\u7AEF\u672B\u5185\u3067\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026";
  try {
    await importFile(id, file);
    addExtra(id);
    $("book").value = id;
    $("importStatus").textContent = extras[id] + "\u3092\u767B\u9332\u3057\u307E\u3057\u305F\u3002";
  } catch (error) {
    $("importStatus").textContent = error.message;
  } finally {
    $("start").disabled = false;
    $("extra").disabled = false;
    $("db").disabled = false;
    $("db").value = "";
  }
};
orient(side);
var previous = restore();
if (previous?.result) {
  game = previous;
  storeFinal();
  openReview(game, game.moves.length);
} else if (previous) resume(previous);
else setup();
$("download").disabled = true;
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(async () => {
    $("offline").textContent = "\u672C\u4F53\u3068AI\u306F\u30AA\u30D5\u30E9\u30A4\u30F3\u5229\u7528\u53EF\u80FD\u3002\u5B9A\u8DE1\u306F\u4F7F\u7528\u6642\u306B\u53D6\u5F97\u3057\u307E\u3059\u3002";
    $("download").disabled = false;
    if ((await (await caches.open("jyuku-books-v2")).keys()).length === 16)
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
