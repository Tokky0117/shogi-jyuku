# キャラクター管理 PWA v0.3

対象: `feature/characters`。正式版への設定反映は別途指示を受けて行う。

公開URL: https://tokky0117.github.io/shogi-jyuku/characters/

## 起動

```sh
npm ci
node characters/build.mjs
python3 -m http.server 8081 --directory dist-characters
```

http://localhost:8081/ を開く。iPhoneではSafariで公開URLを開き「ホーム画面に追加」する。初回オンライン起動で専用キャッシュを準備する。旧版が表示される場合はオンラインで開き直す。

## 管理機能

- 一覧からキャラクターを選択し、名前、属性、段位（初段〜六段）、傾向、型、イラスト、備考を変更する。画面下の保存を押すと端末内に保存する。
- 既存の8人の名前、傾向、型、イラストは `app/rivals.js`、`app/motion.js`、`app/opponents*.webp` から取り込む。属性・個別段位は未設定。提供された20人の情報を registered.json に登録し、20点の全身イラスト原本を illustrations/ に格納した。新規20人の段位・属性・備考・型は指定値から設定、傾向は未設定。v0.2の端末設定は旧8人の編集内容と型の表を保持して移行する。画像は28点から選択できる。
- 型の表は `REQUIREMENTS.md` の「画面3：型の表の確認・編集」からビルド時に初期値を生成する。表の30セルを編集・保存できる。
- 「現在の設定を出力」は全28人の保存済み情報、イラストIDと元素材のパス・スプライト位置、型の表をJSONにまとめる。コピーまたはファイル保存してAIエージェントへ共有する。未設定の段位・傾向はnull、属性・備考は空文字。
- 旧v0.1の対局プレビュー、表示調整、モーション再生は廃止。以前の調整設定は新形式に取り込まない。正式版・旧試作 `old/` は変更しない。

## 配信

`dist-characters/` の成果物のみを `gh-pages/characters/` に配置し、旧版の不要ファイルを削除する。対局アプリのルートは保持する。正式版の公開更新でもこのディレクトリを維持する。

## 検証

```sh
node --test characters/settings.test.mjs
python characters/browser-test.py
```

ブラウザテストにはPython PlaywrightとChromium、起動済みHTTPサーバーが必要。`APP_URL` と `BROWSER_PATH` で設定できる。
