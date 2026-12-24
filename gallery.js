// node_modules/tsshogi/dist/esm/color.mjs
var Color;
(function(Color2) {
  Color2["BLACK"] = "black";
  Color2["WHITE"] = "white";
})(Color || (Color = {}));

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
var HDirection;
(function(HDirection2) {
  HDirection2["LEFT"] = "left";
  HDirection2["NONE"] = "none";
  HDirection2["RIGHT"] = "right";
})(HDirection || (HDirection = {}));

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
  constructor(file, rank2) {
    this.file = file;
    this.rank = rank2;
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
  directionTo(square) {
    return vectorToDirectionAndDistance(square.x - this.x, square.y - this.y).direction;
  }
  /** 有効なマス目であるか判定します。 */
  get valid() {
    return this.file >= 1 && this.file <= 9 && this.rank >= 1 && this.rank <= 9;
  }
  /** 同じマス目か判定します。 */
  equals(square) {
    return !!square && this.file === square.file && this.rank === square.rank;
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
  static newByIndex(index) {
    return new _Square(9 - index % 9, Math.trunc(index / 9) + 1);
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
    const rank2 = usiRankToNumber(usi[1]);
    if (!file || !rank2) {
      return null;
    }
    return new _Square(file, rank2);
  }
};
for (let index = 0; index < 81; index += 1) {
  Square.all.push(Square.newByIndex(index));
}

// node_modules/tsshogi/dist/esm/move.mjs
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

// app/strategies.js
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
for (const start of ["7g7f", "2g2f"]) {
  const reply = start === "7g7f" ? "2g2f" : "7g7f";
  for (const third of ["2f2e", "6i7h", "4i5h"])
    lines.surprise.push(
      [start, "3c3d", reply, "2a3c", third, "3c4e"].join(" ")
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
function dress(target2, id, rank2) {
  if (!rivals[id]) {
    target2.replaceChildren();
    return;
  }
  const portrait = document.createElement("div");
  portrait.className = "actor sheet" + (id < 4 ? 1 : 2);
  portrait.style.setProperty("--col", id % 4 * 100 / 3 + "%");
  portrait.setAttribute("aria-hidden", "true");
  portrait.innerHTML = haori(id, rank2);
  target2.replaceChildren(portrait);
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
  const canvas2 = document.createElement("canvas"), w = canvas2.width = 312;
  canvas2.height = w * 4;
  const ctx = canvas2.getContext("2d", { willReadFrequently: true });
  const size = sprite.naturalWidth / 4;
  for (let y = 0; y < 4; y++) {
    let visit = function(i) {
      const p = i * 4;
      if (data[p + 3] && data[p] > 232 && data[p + 1] > 226 && data[p + 2] > 211) {
        data[p + 3] = 0;
        queue.push(i);
      }
    };
    ctx.drawImage(
      sprite,
      size * (id % 4) + 1,
      size * y + 1,
      size - 2,
      size - 2,
      0,
      y * w,
      w,
      w
    );
    const img = ctx.getImageData(0, y * w, w, w), data = img.data;
    const queue = [];
    for (let k = 0; k < w; k++) {
      visit(k);
      visit(w * k);
      visit(w * k + w - 1);
    }
    while (queue.length) {
      const i = queue.pop();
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
  alpha.drawImage(canvas2, 0, 0);
  alpha.globalCompositeOperation = "source-in";
  alpha.fillStyle = "white";
  alpha.fillRect(0, 0, w, w * 4);
  return { canvas: canvas2, mask: mask.toDataURL() };
}

// app/search.js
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
function face(c, img, a, m, blink) {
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
  const lid = Math.max(blink, m.lid);
  for (const side of [-1, 1]) {
    const mid = x + side * 28;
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
        mid - side * 12,
        y - 17,
        side * (m.worry * 13 - m.surprise * 3)
      );
      patch(2, left, y - 25, 40, 13, m.surprise, m.brow);
      patch(0, left, y - 24, 40, 14, m.worry, m.brow - 3 * m.worry);
      c.restore();
    }
    if (m.tears > 0.01) {
      c.save();
      c.globalAlpha = m.tears;
      c.translate(mid, y + 6);
      c.scale(side, 1);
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
async function model(id, rank2) {
  const cloth = new Image();
  cloth.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    haori(id, rank2).replace("<svg ", '<svg width="624" height="624" ')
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
  return (canvas2, m, blink) => {
    const c = canvas2.getContext("2d"), scale = canvas2.width / 312;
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
    face(c, img, a, m, blink);
    c.restore();
    c.save();
    rotate2(c, ...a.pivot, m.hair - m.angle * 0.27);
    c.clip(lock);
    c.drawImage(img, 0, 0);
    c.restore();
    c.restore();
    arm(c, m, rank2);
    c.restore();
  };
}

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
var styles = {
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
var release = {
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
    for (const key in rest) {
      const leave = this.end ? 1 : fade((gestureMs - age) / (release[key] || 740));
      const start = this.previous?.[key] ?? rest[key];
      const upper = start + (gesture[key] - start) * enter;
      rest[key] += (upper - rest[key]) * leave;
    }
    if (enter === 1) this.previous = null;
    return rest;
  }
};
function pulse(t, start, peak, finish) {
  return ease((t - start) / (peak - start)) * ease((finish - t) / (finish - peak));
}
function pose(type, state, t, age) {
  const { rate, breathe, sway, tilt } = styles[type];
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

// app/gallery.js
var $ = (id) => document.getElementById(id);
var stage = $("stage");
var target = $("backdrop");
var who = $("who");
var rank = $("rank");
var action = $("action");
var play = $("play");
var labels = {
  even: "\u901A\u5E38",
  behind: "\u52A3\u52E2",
  ahead: "\u512A\u52E2",
  good: "\u597D\u624B\u3078\u306E\u53CD\u5FDC",
  bad: "\u60AA\u624B\u3078\u306E\u53CD\u5FDC",
  win: "\u52DD\u5229",
  lose: "\u6557\u5317"
};
var params = new URLSearchParams(location.search);
function options(select, items, initial) {
  select.replaceChildren(
    ...items.map(([value, label]) => new Option(label, value))
  );
  if (items.some(([value]) => String(value) === initial))
    select.value = initial;
}
options(
  who,
  [...rivals.map(([name], i) => [i, name]), ["vrm", "3D\u8A66\u4F5C\uFF08VRM\uFF09"]],
  params.get("who")
);
options(
  rank,
  levels.map((level, i) => [i, level]),
  params.get("rank") || "3"
);
var paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
var frame;
var version = 0;
var last = 0;
var time = 0;
var canvas;
var draw;
var controller;
var currentPose;
var zoom = 1;
var vrmPreview;
var pending;
function tick(now) {
  frame = requestAnimationFrame(tick);
  if (last && now - last < 33) return;
  const dt = last ? Math.min(vrmPreview ? 1e3 : 100, now - last) : 0;
  last = now;
  time += dt;
  paint(dt);
}
function paint(dt) {
  if (vrmPreview) {
    vrmPreview.update(dt / 1e3);
    return;
  }
  const name = action.value;
  const phase = time % (draw ? 4100 : 3400);
  const blink = Math.max(0, 1 - Math.abs(phase - (draw ? 3350 : 2600)) / 90);
  if (draw) {
    const age = time - controller.at;
    const end = ["win", "lose"].includes(controller.event);
    const next = controller.sample(time);
    currentPose ??= next;
    const mix = 1 - Math.exp(-dt / (controller.event === "good" ? 70 : 105));
    for (const key in next)
      currentPose[key] += (next[key] - currentPose[key]) * mix;
    draw(canvas, currentPose, blink);
    const goal = end ? 1 + 0.12 * ease(age / 650) * ease((gestureMs - age) / 860) : 1;
    zoom += (goal - zoom) * mix;
    canvas.style.transform = "scale(" + zoom + ")";
    canvas.style.transformOrigin = "center 30%";
  } else {
    const expression = name !== "even" && phase < 1700 ? name === "good" ? "surprise" : "smile" : blink > 0.2 ? "blink" : "";
    stage.classList.toggle("surprise", expression === "surprise");
    stage.classList.toggle("smile", expression === "smile");
    stage.style.setProperty(
      "--face",
      { surprise: "66.6667%", smile: "100%", blink: "33.3333%" }[expression] || "0%"
    );
  }
}
function sync() {
  cancelAnimationFrame(frame);
  last = 0;
  const stopped = paused || document.hidden;
  stage.classList.toggle("paused", stopped);
  play.textContent = paused ? "\u518D\u751F" : "\u4E00\u6642\u505C\u6B62";
  if (!stopped) frame = requestAnimationFrame(tick);
}
async function reset() {
  const token = ++version, id = +who.value, level = +rank.value;
  const isVRM = who.value === "vrm";
  const pilot = isVRM || id < 3;
  pending?.abort();
  vrmPreview?.dispose();
  vrmPreview = null;
  controller = null;
  rank.disabled = isVRM;
  rank.closest("label").hidden = isVRM;
  $("settingsPanel").classList.toggle("vrm", isVRM);
  $("vrmCredits").hidden = !isVRM;
  $("vrmStatus").hidden = true;
  $("vrmRetry").hidden = true;
  play.disabled = false;
  $("buttons").hidden = !pilot;
  $("buttons").inert = true;
  $("legacy").hidden = pilot;
  $("settingsPanel").classList.toggle("pilot", pilot);
  const actions = pilot ? ["even", "behind", "ahead"] : ["even", "good", "bad"];
  options(
    action,
    actions.map((key) => [key, labels[key]]),
    params.get("action") && token === 1 ? params.get("action") : action.value
  );
  reflect();
  cancelAnimationFrame(frame);
  time = paused ? 750 : 0;
  zoom = 1;
  currentPose = draw = null;
  stage.className = "";
  stage.style.removeProperty("--face");
  dress(target, id, level);
  if (isVRM) {
    pending = new AbortController();
    const signal = pending.signal;
    $("vrmStatus").textContent = "3D\u30E2\u30C7\u30EB\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026";
    $("vrmStatus").hidden = false;
    play.disabled = true;
    const error = setTimeout(() => {
      if (token === version) pending?.abort();
    }, 45e3);
    try {
      const { createPreview } = await import("./vrm-demo.js");
      const preview = await createPreview(target, action.value, signal);
      if (token !== version) {
        preview.dispose();
        return;
      }
      vrmPreview = preview;
      if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {
      });
      $("vrmStatus").hidden = true;
      $("buttons").inert = false;
      play.disabled = false;
    } catch (err) {
      if (token !== version) return;
      console.warn("VRM preview:", err.message);
      $("vrmStatus").textContent = "3D\u30E2\u30C7\u30EB\u3092\u8868\u793A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F";
      $("vrmRetry").hidden = false;
      return;
    } finally {
      clearTimeout(error);
    }
  } else if (id < 3) {
    try {
      const renderer = await model(id, level);
      if (token !== version) return;
      controller = new Motion(id);
      controller.base = controller.candidate = action.value;
      draw = renderer;
      $("buttons").inert = false;
      canvas = document.createElement("canvas");
      canvas.width = canvas.height = 468;
      canvas.className = "actor puppet";
      target.replaceChildren(canvas);
    } catch {
      if (token !== version) return;
      target.textContent = "\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F";
      return;
    }
  } else stage.classList.add("moving");
  paint(0);
  sync();
}
function reflect() {
  for (const button of document.querySelectorAll("button[data-state]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.state === action.value)
    );
  history.replaceState(
    null,
    "",
    "?" + new URLSearchParams({
      who: who.value,
      rank: rank.value,
      action: action.value
    })
  );
}
for (const button of document.querySelectorAll("button[data-state]"))
  button.onclick = () => {
    action.value = button.dataset.state;
    if (vrmPreview) vrmPreview.setState(action.value, paused);
    else if (controller) controller.base = controller.candidate = action.value;
    reflect();
    if (paused) {
      currentPose = null;
      paint(0);
    }
  };
for (const button of document.querySelectorAll("button[data-reaction]"))
  button.onclick = () => {
    if (vrmPreview) vrmPreview.react(button.dataset.reaction);
    else if (controller) controller.react(button.dataset.reaction, time, true);
    else return;
    if (paused) {
      paused = false;
      sync();
    }
  };
for (const input of [who, rank, action]) input.onchange = reset;
play.onclick = () => {
  paused = !paused;
  sync();
};
$("vrmRetry").onclick = reset;
document.addEventListener("visibilitychange", sync);
reset();
