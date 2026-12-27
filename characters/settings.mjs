// Temporary editor settings, not a character asset format.
import { rivals } from "../app/rivals.js";
export const names = rivals.map(([name]) => name);
export const fields = {
  x: { label: "左右位置", min: -50, max: 50, step: 1, initial: 0, unit: "%" },
  y: { label: "上下位置", min: -50, max: 50, step: 1, initial: 0, unit: "%" },
  size: { label: "大きさ", min: 50, max: 180, step: 1, initial: 100, unit: "%" },
  angle: { label: "傾き", min: -30, max: 30, step: 1, initial: 0, unit: "°" },
  brightness: { label: "キャラの明るさ", min: 50, max: 150, step: 1, initial: 100, unit: "%" },
  room: { label: "背景の明るさ", min: 50, max: 150, step: 1, initial: 100, unit: "%" },
  zoom: { label: "終局時の拡大率", min: 50, max: 150, step: 1, initial: 100, unit: "%" },
};
export const defaults = () => ({
  ...Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.initial])),
  mirror: false,
});
export const fresh = () => Object.fromEntries(names.map(name => [name, defaults()]));
export const storageKey = "shogi-jyuku.character-studio.v1";
export function encode(settings) {
  return JSON.stringify({ format: "shogi-jyuku-character-adjustments", version: 1, characters: settings }, null, 2);
}
export function decode(raw) {
  const parsed = JSON.parse(raw);
  if (parsed?.format !== "shogi-jyuku-character-adjustments" || parsed.version !== 1 ||
      !parsed.characters || Object.keys(parsed.characters).length !== names.length) throw Error("未対応の設定形式です");
  const output = fresh();
  for (const name of names) {
    const value = parsed.characters[name];
    if (!value || typeof value.mirror !== "boolean") throw Error(name + "：設定が不正です");
    for (const [key, field] of Object.entries(fields)) {
      if (!Number.isInteger(value[key]) || value[key] < field.min || value[key] > field.max) {
        throw Error(name + "：" + field.label + "が範囲外です");
      }
      output[name][key] = value[key];
    }
    output[name].mirror = value.mirror;
  }
  return output;
}
