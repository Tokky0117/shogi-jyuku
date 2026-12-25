#!/bin/sh
# GPL-3.0. Run in the extracted mt-source directory with Emscripten 3.1.43.
set -eu
cd source
make -j6 tournament COMPILER=em++ TARGET_CPU=WASM PYTHON=python3 \
  YANEURAOU_EDITION=YANEURAOU_ENGINE_SFNN_ka2_4096_8_64_progress8 \
  TARGET=../mt.js EM_EXPORT_NAME=YaneuraOu_Mini EM_INITIAL_MEMORY_SIZE=134217728
