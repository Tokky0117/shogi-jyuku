# 並列探索版の対応ソース

2026-12-25 将棋塾用に変更。GPL v3。mt-source.zip は以下のソースとビルド手順を同梱する。
展開先で Emscripten 3.1.43、GNU make、Python 3 を用意し、`sh build-mt.sh` を実行する。
生成した mt.js、mt.worker.js、mt.wasm をこのディレクトリに置いてから本体をビルドする。

- [やねうら王](https://github.com/yaneurao/YaneuraOu/tree/2deff5b2995155ced8e09ad89387c9f209ecbf8e) の並列探索を使用。
- [単一スレッド版](https://github.com/NuthanNumarsh/yaneuraou-wasm-singlethread/tree/ed791a9af1c7402703e6a8090326b09ec5dacedc) から engine.cpp と eval/nnue/evaluate_nnue.cpp のWASM用修正（初期化処理、progress.binのパス）を適用。
- Makefile のスレッドプールは6、スタックは各8 MiB。Closure処理を省略。探索ロジックは変更していない。
