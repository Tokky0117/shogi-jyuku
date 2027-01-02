var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key4 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key4) && key4 !== except)
        __defProp(to, key4, { get: () => from[key4], enumerable: !(desc = __getOwnPropDesc(from, key4)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/howler/dist/howler.js
var require_howler = __commonJS({
  "node_modules/howler/dist/howler.js"(exports) {
    (function() {
      "use strict";
      var HowlerGlobal2 = function() {
        this.init();
      };
      HowlerGlobal2.prototype = {
        /**
         * Initialize the global Howler object.
         * @return {Howler}
         */
        init: function() {
          var self = this || Howler2;
          self._counter = 1e3;
          self._html5AudioPool = [];
          self.html5PoolSize = 10;
          self._codecs = {};
          self._howls = [];
          self._muted = false;
          self._volume = 1;
          self._canPlayEvent = "canplaythrough";
          self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
          self.masterGain = null;
          self.noAudio = false;
          self.usingWebAudio = true;
          self.autoSuspend = true;
          self.ctx = null;
          self.autoUnlock = true;
          self._setup();
          return self;
        },
        /**
         * Get/set the global volume for all sounds.
         * @param  {Float} vol Volume from 0.0 to 1.0.
         * @return {Howler/Float}     Returns self or current volume.
         */
        volume: function(vol) {
          var self = this || Howler2;
          vol = parseFloat(vol);
          if (!self.ctx) {
            setupAudioContext();
          }
          if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
            self._volume = vol;
            if (self._muted) {
              return self;
            }
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(vol, Howler2.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound2 = self._howls[i]._soundById(ids[j]);
                  if (sound2 && sound2._node) {
                    sound2._node.volume = sound2._volume * vol;
                  }
                }
              }
            }
            return self;
          }
          return self._volume;
        },
        /**
         * Handle muting and unmuting globally.
         * @param  {Boolean} muted Is muted or not.
         */
        mute: function(muted) {
          var self = this || Howler2;
          if (!self.ctx) {
            setupAudioContext();
          }
          self._muted = muted;
          if (self.usingWebAudio) {
            self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler2.ctx.currentTime);
          }
          for (var i = 0; i < self._howls.length; i++) {
            if (!self._howls[i]._webAudio) {
              var ids = self._howls[i]._getSoundIds();
              for (var j = 0; j < ids.length; j++) {
                var sound2 = self._howls[i]._soundById(ids[j]);
                if (sound2 && sound2._node) {
                  sound2._node.muted = muted ? true : sound2._muted;
                }
              }
            }
          }
          return self;
        },
        /**
         * Handle stopping all sounds globally.
         */
        stop: function() {
          var self = this || Howler2;
          for (var i = 0; i < self._howls.length; i++) {
            self._howls[i].stop();
          }
          return self;
        },
        /**
         * Unload and destroy all currently loaded Howl objects.
         * @return {Howler}
         */
        unload: function() {
          var self = this || Howler2;
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].unload();
          }
          if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
            self.ctx.close();
            self.ctx = null;
            setupAudioContext();
          }
          return self;
        },
        /**
         * Check for codec support of specific extension.
         * @param  {String} ext Audio file extention.
         * @return {Boolean}
         */
        codecs: function(ext) {
          return (this || Howler2)._codecs[ext.replace(/^x-/, "")];
        },
        /**
         * Setup various state values for global tracking.
         * @return {Howler}
         */
        _setup: function() {
          var self = this || Howler2;
          self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
          self._autoSuspend();
          if (!self.usingWebAudio) {
            if (typeof Audio !== "undefined") {
              try {
                var test = new Audio();
                if (typeof test.oncanplaythrough === "undefined") {
                  self._canPlayEvent = "canplay";
                }
              } catch (e) {
                self.noAudio = true;
              }
            } else {
              self.noAudio = true;
            }
          }
          try {
            var test = new Audio();
            if (test.muted) {
              self.noAudio = true;
            }
          } catch (e) {
          }
          if (!self.noAudio) {
            self._setupCodecs();
          }
          return self;
        },
        /**
         * Check for browser support for various codecs and cache the results.
         * @return {Howler}
         */
        _setupCodecs: function() {
          var self = this || Howler2;
          var audioTest = null;
          try {
            audioTest = typeof Audio !== "undefined" ? new Audio() : null;
          } catch (err) {
            return self;
          }
          if (!audioTest || typeof audioTest.canPlayType !== "function") {
            return self;
          }
          var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
          var ua = self._navigator ? self._navigator.userAgent : "";
          var checkOpera = ua.match(/OPR\/(\d+)/g);
          var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
          var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
          var safariVersion = ua.match(/Version\/(.*?) /);
          var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
          self._codecs = {
            mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
            mpeg: !!mpegTest,
            opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
            ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
            oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
            wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
            aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
            caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
            m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
            m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
            mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
            weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
            webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
            dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
            flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
          };
          return self;
        },
        /**
         * Some browsers/devices will only allow audio to be played after a user interaction.
         * Attempt to automatically unlock audio on the first user interaction.
         * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
         * @return {Howler}
         */
        _unlockAudio: function() {
          var self = this || Howler2;
          if (self._audioUnlocked || !self.ctx) {
            return;
          }
          self._audioUnlocked = false;
          self.autoUnlock = false;
          if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
            self._mobileUnloaded = true;
            self.unload();
          }
          self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
          var unlock = function(e) {
            while (self._html5AudioPool.length < self.html5PoolSize) {
              try {
                var audioNode = new Audio();
                audioNode._unlocked = true;
                self._releaseHtml5Audio(audioNode);
              } catch (e2) {
                self.noAudio = true;
                break;
              }
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound2 = self._howls[i]._soundById(ids[j]);
                  if (sound2 && sound2._node && !sound2._node._unlocked) {
                    sound2._node._unlocked = true;
                    sound2._node.load();
                  }
                }
              }
            }
            self._autoResume();
            var source = self.ctx.createBufferSource();
            source.buffer = self._scratchBuffer;
            source.connect(self.ctx.destination);
            if (typeof source.start === "undefined") {
              source.noteOn(0);
            } else {
              source.start(0);
            }
            if (typeof self.ctx.resume === "function") {
              self.ctx.resume();
            }
            source.onended = function() {
              source.disconnect(0);
              self._audioUnlocked = true;
              document.removeEventListener("touchstart", unlock, true);
              document.removeEventListener("touchend", unlock, true);
              document.removeEventListener("click", unlock, true);
              document.removeEventListener("keydown", unlock, true);
              for (var i2 = 0; i2 < self._howls.length; i2++) {
                self._howls[i2]._emit("unlock");
              }
            };
          };
          document.addEventListener("touchstart", unlock, true);
          document.addEventListener("touchend", unlock, true);
          document.addEventListener("click", unlock, true);
          document.addEventListener("keydown", unlock, true);
          return self;
        },
        /**
         * Get an unlocked HTML5 Audio object from the pool. If none are left,
         * return a new Audio object and throw a warning.
         * @return {Audio} HTML5 Audio object.
         */
        _obtainHtml5Audio: function() {
          var self = this || Howler2;
          if (self._html5AudioPool.length) {
            return self._html5AudioPool.pop();
          }
          var testPlay = new Audio().play();
          if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
            testPlay.catch(function() {
              console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
            });
          }
          return new Audio();
        },
        /**
         * Return an activated HTML5 Audio object to the pool.
         * @return {Howler}
         */
        _releaseHtml5Audio: function(audio) {
          var self = this || Howler2;
          if (audio._unlocked) {
            self._html5AudioPool.push(audio);
          }
          return self;
        },
        /**
         * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
         * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
         * @return {Howler}
         */
        _autoSuspend: function() {
          var self = this;
          if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler2.usingWebAudio) {
            return;
          }
          for (var i = 0; i < self._howls.length; i++) {
            if (self._howls[i]._webAudio) {
              for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                if (!self._howls[i]._sounds[j]._paused) {
                  return self;
                }
              }
            }
          }
          if (self._suspendTimer) {
            clearTimeout(self._suspendTimer);
          }
          self._suspendTimer = setTimeout(function() {
            if (!self.autoSuspend) {
              return;
            }
            self._suspendTimer = null;
            self.state = "suspending";
            var handleSuspension = function() {
              self.state = "suspended";
              if (self._resumeAfterSuspend) {
                delete self._resumeAfterSuspend;
                self._autoResume();
              }
            };
            self.ctx.suspend().then(handleSuspension, handleSuspension);
          }, 3e4);
          return self;
        },
        /**
         * Automatically resume the Web Audio AudioContext when a new sound is played.
         * @return {Howler}
         */
        _autoResume: function() {
          var self = this;
          if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler2.usingWebAudio) {
            return;
          }
          if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
            clearTimeout(self._suspendTimer);
            self._suspendTimer = null;
          } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
            self.ctx.resume().then(function() {
              self.state = "running";
              for (var i = 0; i < self._howls.length; i++) {
                self._howls[i]._emit("resume");
              }
            });
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            }
          } else if (self.state === "suspending") {
            self._resumeAfterSuspend = true;
          }
          return self;
        }
      };
      var Howler2 = new HowlerGlobal2();
      var Howl3 = function(o) {
        var self = this;
        if (!o.src || o.src.length === 0) {
          console.error("An array of source files must be passed with any new Howl.");
          return;
        }
        self.init(o);
      };
      Howl3.prototype = {
        /**
         * Initialize a new Howl group object.
         * @param  {Object} o Passed in properties for this group.
         * @return {Howl}
         */
        init: function(o) {
          var self = this;
          if (!Howler2.ctx) {
            setupAudioContext();
          }
          self._autoplay = o.autoplay || false;
          self._format = typeof o.format !== "string" ? o.format : [o.format];
          self._html5 = o.html5 || false;
          self._muted = o.mute || false;
          self._loop = o.loop || false;
          self._pool = o.pool || 5;
          self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
          self._rate = o.rate || 1;
          self._sprite = o.sprite || {};
          self._src = typeof o.src !== "string" ? o.src : [o.src];
          self._volume = o.volume !== void 0 ? o.volume : 1;
          self._xhr = {
            method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
            headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
            withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
          };
          self._duration = 0;
          self._state = "unloaded";
          self._sounds = [];
          self._endTimers = {};
          self._queue = [];
          self._playLock = false;
          self._onend = o.onend ? [{ fn: o.onend }] : [];
          self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
          self._onload = o.onload ? [{ fn: o.onload }] : [];
          self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
          self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
          self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
          self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
          self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
          self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
          self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
          self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
          self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
          self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
          self._onresume = [];
          self._webAudio = Howler2.usingWebAudio && !self._html5;
          if (typeof Howler2.ctx !== "undefined" && Howler2.ctx && Howler2.autoUnlock) {
            Howler2._unlockAudio();
          }
          Howler2._howls.push(self);
          if (self._autoplay) {
            self._queue.push({
              event: "play",
              action: function() {
                self.play();
              }
            });
          }
          if (self._preload && self._preload !== "none") {
            self.load();
          }
          return self;
        },
        /**
         * Load the audio file.
         * @return {Howler}
         */
        load: function() {
          var self = this;
          var url = null;
          if (Howler2.noAudio) {
            self._emit("loaderror", null, "No audio support.");
            return;
          }
          if (typeof self._src === "string") {
            self._src = [self._src];
          }
          for (var i = 0; i < self._src.length; i++) {
            var ext, str;
            if (self._format && self._format[i]) {
              ext = self._format[i];
            } else {
              str = self._src[i];
              if (typeof str !== "string") {
                self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                continue;
              }
              ext = /^data:audio\/([^;,]+);/i.exec(str);
              if (!ext) {
                ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
              }
              if (ext) {
                ext = ext[1].toLowerCase();
              }
            }
            if (!ext) {
              console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
            }
            if (ext && Howler2.codecs(ext)) {
              url = self._src[i];
              break;
            }
          }
          if (!url) {
            self._emit("loaderror", null, "No codec support for selected audio sources.");
            return;
          }
          self._src = url;
          self._state = "loading";
          if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
            self._html5 = true;
            self._webAudio = false;
          }
          new Sound2(self);
          if (self._webAudio) {
            loadBuffer(self);
          }
          return self;
        },
        /**
         * Play a sound or resume previous playback.
         * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
         * @param  {Boolean} internal Internal Use: true prevents event firing.
         * @return {Number}          Sound ID.
         */
        play: function(sprite, internal) {
          var self = this;
          var id = null;
          if (typeof sprite === "number") {
            id = sprite;
            sprite = null;
          } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
            return null;
          } else if (typeof sprite === "undefined") {
            sprite = "__default";
            if (!self._playLock) {
              var num = 0;
              for (var i = 0; i < self._sounds.length; i++) {
                if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                  num++;
                  id = self._sounds[i]._id;
                }
              }
              if (num === 1) {
                sprite = null;
              } else {
                id = null;
              }
            }
          }
          var sound2 = id ? self._soundById(id) : self._inactiveSound();
          if (!sound2) {
            return null;
          }
          if (id && !sprite) {
            sprite = sound2._sprite || "__default";
          }
          if (self._state !== "loaded") {
            sound2._sprite = sprite;
            sound2._ended = false;
            var soundId = sound2._id;
            self._queue.push({
              event: "play",
              action: function() {
                self.play(soundId);
              }
            });
            return soundId;
          }
          if (id && !sound2._paused) {
            if (!internal) {
              self._loadQueue("play");
            }
            return sound2._id;
          }
          if (self._webAudio) {
            Howler2._autoResume();
          }
          var seek2 = Math.max(0, sound2._seek > 0 ? sound2._seek : self._sprite[sprite][0] / 1e3);
          var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek2);
          var timeout = duration * 1e3 / Math.abs(sound2._rate);
          var start2 = self._sprite[sprite][0] / 1e3;
          var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
          sound2._sprite = sprite;
          sound2._ended = false;
          var setParams = function() {
            sound2._paused = false;
            sound2._seek = seek2;
            sound2._start = start2;
            sound2._stop = stop;
            sound2._loop = !!(sound2._loop || self._sprite[sprite][2]);
          };
          if (seek2 >= stop) {
            self._ended(sound2);
            return;
          }
          var node2 = sound2._node;
          if (self._webAudio) {
            var playWebAudio = function() {
              self._playLock = false;
              setParams();
              self._refreshBuffer(sound2);
              var vol = sound2._muted || self._muted ? 0 : sound2._volume;
              node2.gain.setValueAtTime(vol, Howler2.ctx.currentTime);
              sound2._playStart = Howler2.ctx.currentTime;
              if (typeof node2.bufferSource.start === "undefined") {
                sound2._loop ? node2.bufferSource.noteGrainOn(0, seek2, 86400) : node2.bufferSource.noteGrainOn(0, seek2, duration);
              } else {
                sound2._loop ? node2.bufferSource.start(0, seek2, 86400) : node2.bufferSource.start(0, seek2, duration);
              }
              if (timeout !== Infinity) {
                self._endTimers[sound2._id] = setTimeout(self._ended.bind(self, sound2), timeout);
              }
              if (!internal) {
                setTimeout(function() {
                  self._emit("play", sound2._id);
                  self._loadQueue();
                }, 0);
              }
            };
            if (Howler2.state === "running" && Howler2.ctx.state !== "interrupted") {
              playWebAudio();
            } else {
              self._playLock = true;
              self.once("resume", playWebAudio);
              self._clearTimer(sound2._id);
            }
          } else {
            var playHtml5 = function() {
              node2.currentTime = seek2;
              node2.muted = sound2._muted || self._muted || Howler2._muted || node2.muted;
              node2.volume = sound2._volume * Howler2.volume();
              node2.playbackRate = sound2._rate;
              try {
                var play2 = node2.play();
                if (play2 && typeof Promise !== "undefined" && (play2 instanceof Promise || typeof play2.then === "function")) {
                  self._playLock = true;
                  setParams();
                  play2.then(function() {
                    self._playLock = false;
                    node2._unlocked = true;
                    if (!internal) {
                      self._emit("play", sound2._id);
                    } else {
                      self._loadQueue();
                    }
                  }).catch(function() {
                    self._playLock = false;
                    self._emit("playerror", sound2._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    sound2._ended = true;
                    sound2._paused = true;
                  });
                } else if (!internal) {
                  self._playLock = false;
                  setParams();
                  self._emit("play", sound2._id);
                }
                node2.playbackRate = sound2._rate;
                if (node2.paused) {
                  self._emit("playerror", sound2._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                  return;
                }
                if (sprite !== "__default" || sound2._loop) {
                  self._endTimers[sound2._id] = setTimeout(self._ended.bind(self, sound2), timeout);
                } else {
                  self._endTimers[sound2._id] = function() {
                    self._ended(sound2);
                    node2.removeEventListener("ended", self._endTimers[sound2._id], false);
                  };
                  node2.addEventListener("ended", self._endTimers[sound2._id], false);
                }
              } catch (err) {
                self._emit("playerror", sound2._id, err);
              }
            };
            if (node2.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
              node2.src = self._src;
              node2.load();
            }
            var loadedNoReadyState = window && window.ejecta || !node2.readyState && Howler2._navigator.isCocoonJS;
            if (node2.readyState >= 3 || loadedNoReadyState) {
              playHtml5();
            } else {
              self._playLock = true;
              self._state = "loading";
              var listener = function() {
                self._state = "loaded";
                playHtml5();
                node2.removeEventListener(Howler2._canPlayEvent, listener, false);
              };
              node2.addEventListener(Howler2._canPlayEvent, listener, false);
              self._clearTimer(sound2._id);
            }
          }
          return sound2._id;
        },
        /**
         * Pause playback and save current position.
         * @param  {Number} id The sound ID (empty to pause all in group).
         * @return {Howl}
         */
        pause: function(id) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "pause",
              action: function() {
                self.pause(id);
              }
            });
            return self;
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            self._clearTimer(ids[i]);
            var sound2 = self._soundById(ids[i]);
            if (sound2 && !sound2._paused) {
              sound2._seek = self.seek(ids[i]);
              sound2._rateSeek = 0;
              sound2._paused = true;
              self._stopFade(ids[i]);
              if (sound2._node) {
                if (self._webAudio) {
                  if (!sound2._node.bufferSource) {
                    continue;
                  }
                  if (typeof sound2._node.bufferSource.stop === "undefined") {
                    sound2._node.bufferSource.noteOff(0);
                  } else {
                    sound2._node.bufferSource.stop(0);
                  }
                  self._cleanBuffer(sound2._node);
                } else if (!isNaN(sound2._node.duration) || sound2._node.duration === Infinity) {
                  sound2._node.pause();
                }
              }
            }
            if (!arguments[1]) {
              self._emit("pause", sound2 ? sound2._id : null);
            }
          }
          return self;
        },
        /**
         * Stop playback and reset to start.
         * @param  {Number} id The sound ID (empty to stop all in group).
         * @param  {Boolean} internal Internal Use: true prevents event firing.
         * @return {Howl}
         */
        stop: function(id, internal) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "stop",
              action: function() {
                self.stop(id);
              }
            });
            return self;
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            self._clearTimer(ids[i]);
            var sound2 = self._soundById(ids[i]);
            if (sound2) {
              sound2._seek = sound2._start || 0;
              sound2._rateSeek = 0;
              sound2._paused = true;
              sound2._ended = true;
              self._stopFade(ids[i]);
              if (sound2._node) {
                if (self._webAudio) {
                  if (sound2._node.bufferSource) {
                    if (typeof sound2._node.bufferSource.stop === "undefined") {
                      sound2._node.bufferSource.noteOff(0);
                    } else {
                      sound2._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound2._node);
                  }
                } else if (!isNaN(sound2._node.duration) || sound2._node.duration === Infinity) {
                  sound2._node.currentTime = sound2._start || 0;
                  sound2._node.pause();
                  if (sound2._node.duration === Infinity) {
                    self._clearSound(sound2._node);
                  }
                }
              }
              if (!internal) {
                self._emit("stop", sound2._id);
              }
            }
          }
          return self;
        },
        /**
         * Mute/unmute a single sound or all sounds in this Howl group.
         * @param  {Boolean} muted Set to true to mute and false to unmute.
         * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
         * @return {Howl}
         */
        mute: function(muted, id) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "mute",
              action: function() {
                self.mute(muted, id);
              }
            });
            return self;
          }
          if (typeof id === "undefined") {
            if (typeof muted === "boolean") {
              self._muted = muted;
            } else {
              return self._muted;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound2 = self._soundById(ids[i]);
            if (sound2) {
              sound2._muted = muted;
              if (sound2._interval) {
                self._stopFade(sound2._id);
              }
              if (self._webAudio && sound2._node) {
                sound2._node.gain.setValueAtTime(muted ? 0 : sound2._volume, Howler2.ctx.currentTime);
              } else if (sound2._node) {
                sound2._node.muted = Howler2._muted ? true : muted;
              }
              self._emit("mute", sound2._id);
            }
          }
          return self;
        },
        /**
         * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
         *   volume() -> Returns the group's volume value.
         *   volume(id) -> Returns the sound id's current volume.
         *   volume(vol) -> Sets the volume of all sounds in this Howl group.
         *   volume(vol, id) -> Sets the volume of passed sound id.
         * @return {Howl/Number} Returns self or current volume.
         */
        volume: function() {
          var self = this;
          var args = arguments;
          var vol, id;
          if (args.length === 0) {
            return self._volume;
          } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
            var ids = self._getSoundIds();
            var index2 = ids.indexOf(args[0]);
            if (index2 >= 0) {
              id = parseInt(args[0], 10);
            } else {
              vol = parseFloat(args[0]);
            }
          } else if (args.length >= 2) {
            vol = parseFloat(args[0]);
            id = parseInt(args[1], 10);
          }
          var sound2;
          if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "volume",
                action: function() {
                  self.volume.apply(self, args);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              self._volume = vol;
            }
            id = self._getSoundIds(id);
            for (var i = 0; i < id.length; i++) {
              sound2 = self._soundById(id[i]);
              if (sound2) {
                sound2._volume = vol;
                if (!args[2]) {
                  self._stopFade(id[i]);
                }
                if (self._webAudio && sound2._node && !sound2._muted) {
                  sound2._node.gain.setValueAtTime(vol, Howler2.ctx.currentTime);
                } else if (sound2._node && !sound2._muted) {
                  sound2._node.volume = vol * Howler2.volume();
                }
                self._emit("volume", sound2._id);
              }
            }
          } else {
            sound2 = id ? self._soundById(id) : self._sounds[0];
            return sound2 ? sound2._volume : 0;
          }
          return self;
        },
        /**
         * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
         * @param  {Number} from The value to fade from (0.0 to 1.0).
         * @param  {Number} to   The volume to fade to (0.0 to 1.0).
         * @param  {Number} len  Time in milliseconds to fade.
         * @param  {Number} id   The sound id (omit to fade all sounds).
         * @return {Howl}
         */
        fade: function(from, to, len, id) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "fade",
              action: function() {
                self.fade(from, to, len, id);
              }
            });
            return self;
          }
          from = Math.min(Math.max(0, parseFloat(from)), 1);
          to = Math.min(Math.max(0, parseFloat(to)), 1);
          len = parseFloat(len);
          self.volume(from, id);
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound2 = self._soundById(ids[i]);
            if (sound2) {
              if (!id) {
                self._stopFade(ids[i]);
              }
              if (self._webAudio && !sound2._muted) {
                var currentTime = Howler2.ctx.currentTime;
                var end = currentTime + len / 1e3;
                sound2._volume = from;
                sound2._node.gain.setValueAtTime(from, currentTime);
                sound2._node.gain.linearRampToValueAtTime(to, end);
              }
              self._startFadeInterval(sound2, from, to, len, ids[i], typeof id === "undefined");
            }
          }
          return self;
        },
        /**
         * Starts the internal interval to fade a sound.
         * @param  {Object} sound Reference to sound to fade.
         * @param  {Number} from The value to fade from (0.0 to 1.0).
         * @param  {Number} to   The volume to fade to (0.0 to 1.0).
         * @param  {Number} len  Time in milliseconds to fade.
         * @param  {Number} id   The sound id to fade.
         * @param  {Boolean} isGroup   If true, set the volume on the group.
         */
        _startFadeInterval: function(sound2, from, to, len, id, isGroup) {
          var self = this;
          var vol = from;
          var diff = to - from;
          var steps = Math.abs(diff / 0.01);
          var stepLen = Math.max(4, steps > 0 ? len / steps : len);
          var lastTick = Date.now();
          sound2._fadeTo = to;
          sound2._interval = setInterval(function() {
            var tick = (Date.now() - lastTick) / len;
            lastTick = Date.now();
            vol += diff * tick;
            vol = Math.round(vol * 100) / 100;
            if (diff < 0) {
              vol = Math.max(to, vol);
            } else {
              vol = Math.min(to, vol);
            }
            if (self._webAudio) {
              sound2._volume = vol;
            } else {
              self.volume(vol, sound2._id, true);
            }
            if (isGroup) {
              self._volume = vol;
            }
            if (to < from && vol <= to || to > from && vol >= to) {
              clearInterval(sound2._interval);
              sound2._interval = null;
              sound2._fadeTo = null;
              self.volume(to, sound2._id);
              self._emit("fade", sound2._id);
            }
          }, stepLen);
        },
        /**
         * Internal method that stops the currently playing fade when
         * a new fade starts, volume is changed or the sound is stopped.
         * @param  {Number} id The sound id.
         * @return {Howl}
         */
        _stopFade: function(id) {
          var self = this;
          var sound2 = self._soundById(id);
          if (sound2 && sound2._interval) {
            if (self._webAudio) {
              sound2._node.gain.cancelScheduledValues(Howler2.ctx.currentTime);
            }
            clearInterval(sound2._interval);
            sound2._interval = null;
            self.volume(sound2._fadeTo, id);
            sound2._fadeTo = null;
            self._emit("fade", id);
          }
          return self;
        },
        /**
         * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
         *   loop() -> Returns the group's loop value.
         *   loop(id) -> Returns the sound id's loop value.
         *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
         *   loop(loop, id) -> Sets the loop value of passed sound id.
         * @return {Howl/Boolean} Returns self or current loop value.
         */
        loop: function() {
          var self = this;
          var args = arguments;
          var loop, id, sound2;
          if (args.length === 0) {
            return self._loop;
          } else if (args.length === 1) {
            if (typeof args[0] === "boolean") {
              loop = args[0];
              self._loop = loop;
            } else {
              sound2 = self._soundById(parseInt(args[0], 10));
              return sound2 ? sound2._loop : false;
            }
          } else if (args.length === 2) {
            loop = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound2 = self._soundById(ids[i]);
            if (sound2) {
              sound2._loop = loop;
              if (self._webAudio && sound2._node && sound2._node.bufferSource) {
                sound2._node.bufferSource.loop = loop;
                if (loop) {
                  sound2._node.bufferSource.loopStart = sound2._start || 0;
                  sound2._node.bufferSource.loopEnd = sound2._stop;
                  if (self.playing(ids[i])) {
                    self.pause(ids[i], true);
                    self.play(ids[i], true);
                  }
                }
              }
            }
          }
          return self;
        },
        /**
         * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
         *   rate() -> Returns the first sound node's current playback rate.
         *   rate(id) -> Returns the sound id's current playback rate.
         *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
         *   rate(rate, id) -> Sets the playback rate of passed sound id.
         * @return {Howl/Number} Returns self or the current playback rate.
         */
        rate: function() {
          var self = this;
          var args = arguments;
          var rate, id;
          if (args.length === 0) {
            id = self._sounds[0]._id;
          } else if (args.length === 1) {
            var ids = self._getSoundIds();
            var index2 = ids.indexOf(args[0]);
            if (index2 >= 0) {
              id = parseInt(args[0], 10);
            } else {
              rate = parseFloat(args[0]);
            }
          } else if (args.length === 2) {
            rate = parseFloat(args[0]);
            id = parseInt(args[1], 10);
          }
          var sound2;
          if (typeof rate === "number") {
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "rate",
                action: function() {
                  self.rate.apply(self, args);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              self._rate = rate;
            }
            id = self._getSoundIds(id);
            for (var i = 0; i < id.length; i++) {
              sound2 = self._soundById(id[i]);
              if (sound2) {
                if (self.playing(id[i])) {
                  sound2._rateSeek = self.seek(id[i]);
                  sound2._playStart = self._webAudio ? Howler2.ctx.currentTime : sound2._playStart;
                }
                sound2._rate = rate;
                if (self._webAudio && sound2._node && sound2._node.bufferSource) {
                  sound2._node.bufferSource.playbackRate.setValueAtTime(rate, Howler2.ctx.currentTime);
                } else if (sound2._node) {
                  sound2._node.playbackRate = rate;
                }
                var seek2 = self.seek(id[i]);
                var duration = (self._sprite[sound2._sprite][0] + self._sprite[sound2._sprite][1]) / 1e3 - seek2;
                var timeout = duration * 1e3 / Math.abs(sound2._rate);
                if (self._endTimers[id[i]] || !sound2._paused) {
                  self._clearTimer(id[i]);
                  self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound2), timeout);
                }
                self._emit("rate", sound2._id);
              }
            }
          } else {
            sound2 = self._soundById(id);
            return sound2 ? sound2._rate : self._rate;
          }
          return self;
        },
        /**
         * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
         *   seek() -> Returns the first sound node's current seek position.
         *   seek(id) -> Returns the sound id's current seek position.
         *   seek(seek) -> Sets the seek position of the first sound node.
         *   seek(seek, id) -> Sets the seek position of passed sound id.
         * @return {Howl/Number} Returns self or the current seek position.
         */
        seek: function() {
          var self = this;
          var args = arguments;
          var seek2, id;
          if (args.length === 0) {
            if (self._sounds.length) {
              id = self._sounds[0]._id;
            }
          } else if (args.length === 1) {
            var ids = self._getSoundIds();
            var index2 = ids.indexOf(args[0]);
            if (index2 >= 0) {
              id = parseInt(args[0], 10);
            } else if (self._sounds.length) {
              id = self._sounds[0]._id;
              seek2 = parseFloat(args[0]);
            }
          } else if (args.length === 2) {
            seek2 = parseFloat(args[0]);
            id = parseInt(args[1], 10);
          }
          if (typeof id === "undefined") {
            return 0;
          }
          if (typeof seek2 === "number" && (self._state !== "loaded" || self._playLock)) {
            self._queue.push({
              event: "seek",
              action: function() {
                self.seek.apply(self, args);
              }
            });
            return self;
          }
          var sound2 = self._soundById(id);
          if (sound2) {
            if (typeof seek2 === "number" && seek2 >= 0) {
              var playing = self.playing(id);
              if (playing) {
                self.pause(id, true);
              }
              sound2._seek = seek2;
              sound2._ended = false;
              self._clearTimer(id);
              if (!self._webAudio && sound2._node && !isNaN(sound2._node.duration)) {
                sound2._node.currentTime = seek2;
              }
              var seekAndEmit = function() {
                if (playing) {
                  self.play(id, true);
                }
                self._emit("seek", id);
              };
              if (playing && !self._webAudio) {
                var emitSeek = function() {
                  if (!self._playLock) {
                    seekAndEmit();
                  } else {
                    setTimeout(emitSeek, 0);
                  }
                };
                setTimeout(emitSeek, 0);
              } else {
                seekAndEmit();
              }
            } else {
              if (self._webAudio) {
                var realTime = self.playing(id) ? Howler2.ctx.currentTime - sound2._playStart : 0;
                var rateSeek = sound2._rateSeek ? sound2._rateSeek - sound2._seek : 0;
                return sound2._seek + (rateSeek + realTime * Math.abs(sound2._rate));
              } else {
                return sound2._node.currentTime;
              }
            }
          }
          return self;
        },
        /**
         * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
         * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
         * @return {Boolean} True if playing and false if not.
         */
        playing: function(id) {
          var self = this;
          if (typeof id === "number") {
            var sound2 = self._soundById(id);
            return sound2 ? !sound2._paused : false;
          }
          for (var i = 0; i < self._sounds.length; i++) {
            if (!self._sounds[i]._paused) {
              return true;
            }
          }
          return false;
        },
        /**
         * Get the duration of this sound. Passing a sound id will return the sprite duration.
         * @param  {Number} id The sound id to check. If none is passed, return full source duration.
         * @return {Number} Audio duration in seconds.
         */
        duration: function(id) {
          var self = this;
          var duration = self._duration;
          var sound2 = self._soundById(id);
          if (sound2) {
            duration = self._sprite[sound2._sprite][1] / 1e3;
          }
          return duration;
        },
        /**
         * Returns the current loaded state of this Howl.
         * @return {String} 'unloaded', 'loading', 'loaded'
         */
        state: function() {
          return this._state;
        },
        /**
         * Unload and destroy the current Howl object.
         * This will immediately stop all sound instances attached to this group.
         */
        unload: function() {
          var self = this;
          var sounds2 = self._sounds;
          for (var i = 0; i < sounds2.length; i++) {
            if (!sounds2[i]._paused) {
              self.stop(sounds2[i]._id);
            }
            if (!self._webAudio) {
              self._clearSound(sounds2[i]._node);
              sounds2[i]._node.removeEventListener("error", sounds2[i]._errorFn, false);
              sounds2[i]._node.removeEventListener(Howler2._canPlayEvent, sounds2[i]._loadFn, false);
              sounds2[i]._node.removeEventListener("ended", sounds2[i]._endFn, false);
              Howler2._releaseHtml5Audio(sounds2[i]._node);
            }
            delete sounds2[i]._node;
            self._clearTimer(sounds2[i]._id);
          }
          var index2 = Howler2._howls.indexOf(self);
          if (index2 >= 0) {
            Howler2._howls.splice(index2, 1);
          }
          var remCache = true;
          for (i = 0; i < Howler2._howls.length; i++) {
            if (Howler2._howls[i]._src === self._src || self._src.indexOf(Howler2._howls[i]._src) >= 0) {
              remCache = false;
              break;
            }
          }
          if (cache && remCache) {
            delete cache[self._src];
          }
          Howler2.noAudio = false;
          self._state = "unloaded";
          self._sounds = [];
          self = null;
          return null;
        },
        /**
         * Listen to a custom event.
         * @param  {String}   event Event name.
         * @param  {Function} fn    Listener to call.
         * @param  {Number}   id    (optional) Only listen to events for this sound.
         * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
         * @return {Howl}
         */
        on: function(event, fn, id, once) {
          var self = this;
          var events2 = self["_on" + event];
          if (typeof fn === "function") {
            events2.push(once ? { id, fn, once } : { id, fn });
          }
          return self;
        },
        /**
         * Remove a custom event. Call without parameters to remove all events.
         * @param  {String}   event Event name.
         * @param  {Function} fn    Listener to remove. Leave empty to remove all.
         * @param  {Number}   id    (optional) Only remove events for this sound.
         * @return {Howl}
         */
        off: function(event, fn, id) {
          var self = this;
          var events2 = self["_on" + event];
          var i = 0;
          if (typeof fn === "number") {
            id = fn;
            fn = null;
          }
          if (fn || id) {
            for (i = 0; i < events2.length; i++) {
              var isId = id === events2[i].id;
              if (fn === events2[i].fn && isId || !fn && isId) {
                events2.splice(i, 1);
                break;
              }
            }
          } else if (event) {
            self["_on" + event] = [];
          } else {
            var keys = Object.keys(self);
            for (i = 0; i < keys.length; i++) {
              if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                self[keys[i]] = [];
              }
            }
          }
          return self;
        },
        /**
         * Listen to a custom event and remove it once fired.
         * @param  {String}   event Event name.
         * @param  {Function} fn    Listener to call.
         * @param  {Number}   id    (optional) Only listen to events for this sound.
         * @return {Howl}
         */
        once: function(event, fn, id) {
          var self = this;
          self.on(event, fn, id, 1);
          return self;
        },
        /**
         * Emit all events of a specific type and pass the sound id.
         * @param  {String} event Event name.
         * @param  {Number} id    Sound ID.
         * @param  {Number} msg   Message to go with event.
         * @return {Howl}
         */
        _emit: function(event, id, msg) {
          var self = this;
          var events2 = self["_on" + event];
          for (var i = events2.length - 1; i >= 0; i--) {
            if (!events2[i].id || events2[i].id === id || event === "load") {
              setTimeout(function(fn) {
                fn.call(this, id, msg);
              }.bind(self, events2[i].fn), 0);
              if (events2[i].once) {
                self.off(event, events2[i].fn, events2[i].id);
              }
            }
          }
          self._loadQueue(event);
          return self;
        },
        /**
         * Queue of actions initiated before the sound has loaded.
         * These will be called in sequence, with the next only firing
         * after the previous has finished executing (even if async like play).
         * @return {Howl}
         */
        _loadQueue: function(event) {
          var self = this;
          if (self._queue.length > 0) {
            var task2 = self._queue[0];
            if (task2.event === event) {
              self._queue.shift();
              self._loadQueue();
            }
            if (!event) {
              task2.action();
            }
          }
          return self;
        },
        /**
         * Fired when playback ends at the end of the duration.
         * @param  {Sound} sound The sound object to work with.
         * @return {Howl}
         */
        _ended: function(sound2) {
          var self = this;
          var sprite = sound2._sprite;
          if (!self._webAudio && sound2._node && !sound2._node.paused && !sound2._node.ended && sound2._node.currentTime < sound2._stop) {
            setTimeout(self._ended.bind(self, sound2), 100);
            return self;
          }
          var loop = !!(sound2._loop || self._sprite[sprite][2]);
          self._emit("end", sound2._id);
          if (!self._webAudio && loop) {
            self.stop(sound2._id, true).play(sound2._id);
          }
          if (self._webAudio && loop) {
            self._emit("play", sound2._id);
            sound2._seek = sound2._start || 0;
            sound2._rateSeek = 0;
            sound2._playStart = Howler2.ctx.currentTime;
            var timeout = (sound2._stop - sound2._start) * 1e3 / Math.abs(sound2._rate);
            self._endTimers[sound2._id] = setTimeout(self._ended.bind(self, sound2), timeout);
          }
          if (self._webAudio && !loop) {
            sound2._paused = true;
            sound2._ended = true;
            sound2._seek = sound2._start || 0;
            sound2._rateSeek = 0;
            self._clearTimer(sound2._id);
            self._cleanBuffer(sound2._node);
            Howler2._autoSuspend();
          }
          if (!self._webAudio && !loop) {
            self.stop(sound2._id, true);
          }
          return self;
        },
        /**
         * Clear the end timer for a sound playback.
         * @param  {Number} id The sound ID.
         * @return {Howl}
         */
        _clearTimer: function(id) {
          var self = this;
          if (self._endTimers[id]) {
            if (typeof self._endTimers[id] !== "function") {
              clearTimeout(self._endTimers[id]);
            } else {
              var sound2 = self._soundById(id);
              if (sound2 && sound2._node) {
                sound2._node.removeEventListener("ended", self._endTimers[id], false);
              }
            }
            delete self._endTimers[id];
          }
          return self;
        },
        /**
         * Return the sound identified by this ID, or return null.
         * @param  {Number} id Sound ID
         * @return {Object}    Sound object or null.
         */
        _soundById: function(id) {
          var self = this;
          for (var i = 0; i < self._sounds.length; i++) {
            if (id === self._sounds[i]._id) {
              return self._sounds[i];
            }
          }
          return null;
        },
        /**
         * Return an inactive sound from the pool or create a new one.
         * @return {Sound} Sound playback object.
         */
        _inactiveSound: function() {
          var self = this;
          self._drain();
          for (var i = 0; i < self._sounds.length; i++) {
            if (self._sounds[i]._ended) {
              return self._sounds[i].reset();
            }
          }
          return new Sound2(self);
        },
        /**
         * Drain excess inactive sounds from the pool.
         */
        _drain: function() {
          var self = this;
          var limit = self._pool;
          var cnt = 0;
          var i = 0;
          if (self._sounds.length < limit) {
            return;
          }
          for (i = 0; i < self._sounds.length; i++) {
            if (self._sounds[i]._ended) {
              cnt++;
            }
          }
          for (i = self._sounds.length - 1; i >= 0; i--) {
            if (cnt <= limit) {
              return;
            }
            if (self._sounds[i]._ended) {
              if (self._webAudio && self._sounds[i]._node) {
                self._sounds[i]._node.disconnect(0);
              }
              self._sounds.splice(i, 1);
              cnt--;
            }
          }
        },
        /**
         * Get all ID's from the sounds pool.
         * @param  {Number} id Only return one ID if one is passed.
         * @return {Array}    Array of IDs.
         */
        _getSoundIds: function(id) {
          var self = this;
          if (typeof id === "undefined") {
            var ids = [];
            for (var i = 0; i < self._sounds.length; i++) {
              ids.push(self._sounds[i]._id);
            }
            return ids;
          } else {
            return [id];
          }
        },
        /**
         * Load the sound back into the buffer source.
         * @param  {Sound} sound The sound object to work with.
         * @return {Howl}
         */
        _refreshBuffer: function(sound2) {
          var self = this;
          sound2._node.bufferSource = Howler2.ctx.createBufferSource();
          sound2._node.bufferSource.buffer = cache[self._src];
          if (sound2._panner) {
            sound2._node.bufferSource.connect(sound2._panner);
          } else {
            sound2._node.bufferSource.connect(sound2._node);
          }
          sound2._node.bufferSource.loop = sound2._loop;
          if (sound2._loop) {
            sound2._node.bufferSource.loopStart = sound2._start || 0;
            sound2._node.bufferSource.loopEnd = sound2._stop || 0;
          }
          sound2._node.bufferSource.playbackRate.setValueAtTime(sound2._rate, Howler2.ctx.currentTime);
          return self;
        },
        /**
         * Prevent memory leaks by cleaning up the buffer source after playback.
         * @param  {Object} node Sound's audio node containing the buffer source.
         * @return {Howl}
         */
        _cleanBuffer: function(node2) {
          var self = this;
          var isIOS = Howler2._navigator && Howler2._navigator.vendor.indexOf("Apple") >= 0;
          if (!node2.bufferSource) {
            return self;
          }
          if (Howler2._scratchBuffer && node2.bufferSource) {
            node2.bufferSource.onended = null;
            node2.bufferSource.disconnect(0);
            if (isIOS) {
              try {
                node2.bufferSource.buffer = Howler2._scratchBuffer;
              } catch (e) {
              }
            }
          }
          node2.bufferSource = null;
          return self;
        },
        /**
         * Set the source to a 0-second silence to stop any downloading (except in IE).
         * @param  {Object} node Audio node to clear.
         */
        _clearSound: function(node2) {
          var checkIE = /MSIE |Trident\//.test(Howler2._navigator && Howler2._navigator.userAgent);
          if (!checkIE) {
            node2.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
          }
        }
      };
      var Sound2 = function(howl) {
        this._parent = howl;
        this.init();
      };
      Sound2.prototype = {
        /**
         * Initialize a new Sound object.
         * @return {Sound}
         */
        init: function() {
          var self = this;
          var parent = self._parent;
          self._muted = parent._muted;
          self._loop = parent._loop;
          self._volume = parent._volume;
          self._rate = parent._rate;
          self._seek = 0;
          self._paused = true;
          self._ended = true;
          self._sprite = "__default";
          self._id = ++Howler2._counter;
          parent._sounds.push(self);
          self.create();
          return self;
        },
        /**
         * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
         * @return {Sound}
         */
        create: function() {
          var self = this;
          var parent = self._parent;
          var volume = Howler2._muted || self._muted || self._parent._muted ? 0 : self._volume;
          if (parent._webAudio) {
            self._node = typeof Howler2.ctx.createGain === "undefined" ? Howler2.ctx.createGainNode() : Howler2.ctx.createGain();
            self._node.gain.setValueAtTime(volume, Howler2.ctx.currentTime);
            self._node.paused = true;
            self._node.connect(Howler2.masterGain);
          } else if (!Howler2.noAudio) {
            self._node = Howler2._obtainHtml5Audio();
            self._errorFn = self._errorListener.bind(self);
            self._node.addEventListener("error", self._errorFn, false);
            self._loadFn = self._loadListener.bind(self);
            self._node.addEventListener(Howler2._canPlayEvent, self._loadFn, false);
            self._endFn = self._endListener.bind(self);
            self._node.addEventListener("ended", self._endFn, false);
            self._node.src = parent._src;
            self._node.preload = parent._preload === true ? "auto" : parent._preload;
            self._node.volume = volume * Howler2.volume();
            self._node.load();
          }
          return self;
        },
        /**
         * Reset the parameters of this sound to the original state (for recycle).
         * @return {Sound}
         */
        reset: function() {
          var self = this;
          var parent = self._parent;
          self._muted = parent._muted;
          self._loop = parent._loop;
          self._volume = parent._volume;
          self._rate = parent._rate;
          self._seek = 0;
          self._rateSeek = 0;
          self._paused = true;
          self._ended = true;
          self._sprite = "__default";
          self._id = ++Howler2._counter;
          return self;
        },
        /**
         * HTML5 Audio error listener callback.
         */
        _errorListener: function() {
          var self = this;
          self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
          self._node.removeEventListener("error", self._errorFn, false);
        },
        /**
         * HTML5 Audio canplaythrough listener callback.
         */
        _loadListener: function() {
          var self = this;
          var parent = self._parent;
          parent._duration = Math.ceil(self._node.duration * 10) / 10;
          if (Object.keys(parent._sprite).length === 0) {
            parent._sprite = { __default: [0, parent._duration * 1e3] };
          }
          if (parent._state !== "loaded") {
            parent._state = "loaded";
            parent._emit("load");
            parent._loadQueue();
          }
          self._node.removeEventListener(Howler2._canPlayEvent, self._loadFn, false);
        },
        /**
         * HTML5 Audio ended listener callback.
         */
        _endListener: function() {
          var self = this;
          var parent = self._parent;
          if (parent._duration === Infinity) {
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (parent._sprite.__default[1] === Infinity) {
              parent._sprite.__default[1] = parent._duration * 1e3;
            }
            parent._ended(self);
          }
          self._node.removeEventListener("ended", self._endFn, false);
        }
      };
      var cache = {};
      var loadBuffer = function(self) {
        var url = self._src;
        if (cache[url]) {
          self._duration = cache[url].duration;
          loadSound(self);
          return;
        }
        if (/^data:[^;]+;base64,/.test(url)) {
          var data = atob(url.split(",")[1]);
          var dataView = new Uint8Array(data.length);
          for (var i = 0; i < data.length; ++i) {
            dataView[i] = data.charCodeAt(i);
          }
          decodeAudioData(dataView.buffer, self);
        } else {
          var xhr = new XMLHttpRequest();
          xhr.open(self._xhr.method, url, true);
          xhr.withCredentials = self._xhr.withCredentials;
          xhr.responseType = "arraybuffer";
          if (self._xhr.headers) {
            Object.keys(self._xhr.headers).forEach(function(key4) {
              xhr.setRequestHeader(key4, self._xhr.headers[key4]);
            });
          }
          xhr.onload = function() {
            var code = (xhr.status + "")[0];
            if (code !== "0" && code !== "2" && code !== "3") {
              self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
              return;
            }
            decodeAudioData(xhr.response, self);
          };
          xhr.onerror = function() {
            if (self._webAudio) {
              self._html5 = true;
              self._webAudio = false;
              self._sounds = [];
              delete cache[url];
              self.load();
            }
          };
          safeXhrSend(xhr);
        }
      };
      var safeXhrSend = function(xhr) {
        try {
          xhr.send();
        } catch (e) {
          xhr.onerror();
        }
      };
      var decodeAudioData = function(arraybuffer, self) {
        var error = function() {
          self._emit("loaderror", null, "Decoding audio data failed.");
        };
        var success = function(buffer) {
          if (buffer && self._sounds.length > 0) {
            cache[self._src] = buffer;
            loadSound(self, buffer);
          } else {
            error();
          }
        };
        if (typeof Promise !== "undefined" && Howler2.ctx.decodeAudioData.length === 1) {
          Howler2.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
        } else {
          Howler2.ctx.decodeAudioData(arraybuffer, success, error);
        }
      };
      var loadSound = function(self, buffer) {
        if (buffer && !self._duration) {
          self._duration = buffer.duration;
        }
        if (Object.keys(self._sprite).length === 0) {
          self._sprite = { __default: [0, self._duration * 1e3] };
        }
        if (self._state !== "loaded") {
          self._state = "loaded";
          self._emit("load");
          self._loadQueue();
        }
      };
      var setupAudioContext = function() {
        if (!Howler2.usingWebAudio) {
          return;
        }
        try {
          if (typeof AudioContext !== "undefined") {
            Howler2.ctx = new AudioContext();
          } else if (typeof webkitAudioContext !== "undefined") {
            Howler2.ctx = new webkitAudioContext();
          } else {
            Howler2.usingWebAudio = false;
          }
        } catch (e) {
          Howler2.usingWebAudio = false;
        }
        if (!Howler2.ctx) {
          Howler2.usingWebAudio = false;
        }
        var iOS = /iP(hone|od|ad)/.test(Howler2._navigator && Howler2._navigator.platform);
        var appVersion = Howler2._navigator && Howler2._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
        var version = appVersion ? parseInt(appVersion[1], 10) : null;
        if (iOS && version && version < 9) {
          var safari = /safari/.test(Howler2._navigator && Howler2._navigator.userAgent.toLowerCase());
          if (Howler2._navigator && !safari) {
            Howler2.usingWebAudio = false;
          }
        }
        if (Howler2.usingWebAudio) {
          Howler2.masterGain = typeof Howler2.ctx.createGain === "undefined" ? Howler2.ctx.createGainNode() : Howler2.ctx.createGain();
          Howler2.masterGain.gain.setValueAtTime(Howler2._muted ? 0 : Howler2._volume, Howler2.ctx.currentTime);
          Howler2.masterGain.connect(Howler2.ctx.destination);
        }
        Howler2._setup();
      };
      if (typeof define === "function" && define.amd) {
        define([], function() {
          return {
            Howler: Howler2,
            Howl: Howl3
          };
        });
      }
      if (typeof exports !== "undefined") {
        exports.Howler = Howler2;
        exports.Howl = Howl3;
      }
      if (typeof global !== "undefined") {
        global.HowlerGlobal = HowlerGlobal2;
        global.Howler = Howler2;
        global.Howl = Howl3;
        global.Sound = Sound2;
      } else if (typeof window !== "undefined") {
        window.HowlerGlobal = HowlerGlobal2;
        window.Howler = Howler2;
        window.Howl = Howl3;
        window.Sound = Sound2;
      }
    })();
    (function() {
      "use strict";
      HowlerGlobal.prototype._pos = [0, 0, 0];
      HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
      HowlerGlobal.prototype.stereo = function(pan) {
        var self = this;
        if (!self.ctx || !self.ctx.listener) {
          return self;
        }
        for (var i = self._howls.length - 1; i >= 0; i--) {
          self._howls[i].stereo(pan);
        }
        return self;
      };
      HowlerGlobal.prototype.pos = function(x, y, z) {
        var self = this;
        if (!self.ctx || !self.ctx.listener) {
          return self;
        }
        y = typeof y !== "number" ? self._pos[1] : y;
        z = typeof z !== "number" ? self._pos[2] : z;
        if (typeof x === "number") {
          self._pos = [x, y, z];
          if (typeof self.ctx.listener.positionX !== "undefined") {
            self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
            self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
            self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
          } else {
            self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
          }
        } else {
          return self._pos;
        }
        return self;
      };
      HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
        var self = this;
        if (!self.ctx || !self.ctx.listener) {
          return self;
        }
        var or = self._orientation;
        y = typeof y !== "number" ? or[1] : y;
        z = typeof z !== "number" ? or[2] : z;
        xUp = typeof xUp !== "number" ? or[3] : xUp;
        yUp = typeof yUp !== "number" ? or[4] : yUp;
        zUp = typeof zUp !== "number" ? or[5] : zUp;
        if (typeof x === "number") {
          self._orientation = [x, y, z, xUp, yUp, zUp];
          if (typeof self.ctx.listener.forwardX !== "undefined") {
            self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
          } else {
            self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
          }
        } else {
          return or;
        }
        return self;
      };
      Howl.prototype.init = /* @__PURE__ */ (function(_super) {
        return function(o) {
          var self = this;
          self._orientation = o.orientation || [1, 0, 0];
          self._stereo = o.stereo || null;
          self._pos = o.pos || null;
          self._pannerAttr = {
            coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
            coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
            coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
            distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
            maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
            panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
            refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
            rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
          };
          self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
          self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
          self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
          return _super.call(this, o);
        };
      })(Howl.prototype.init);
      Howl.prototype.stereo = function(pan, id) {
        var self = this;
        if (!self._webAudio) {
          return self;
        }
        if (self._state !== "loaded") {
          self._queue.push({
            event: "stereo",
            action: function() {
              self.stereo(pan, id);
            }
          });
          return self;
        }
        var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
        if (typeof id === "undefined") {
          if (typeof pan === "number") {
            self._stereo = pan;
            self._pos = [pan, 0, 0];
          } else {
            return self._stereo;
          }
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          var sound2 = self._soundById(ids[i]);
          if (sound2) {
            if (typeof pan === "number") {
              sound2._stereo = pan;
              sound2._pos = [pan, 0, 0];
              if (sound2._node) {
                sound2._pannerAttr.panningModel = "equalpower";
                if (!sound2._panner || !sound2._panner.pan) {
                  setupPanner(sound2, pannerType);
                }
                if (pannerType === "spatial") {
                  if (typeof sound2._panner.positionX !== "undefined") {
                    sound2._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                    sound2._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                    sound2._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                  } else {
                    sound2._panner.setPosition(pan, 0, 0);
                  }
                } else {
                  sound2._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                }
              }
              self._emit("stereo", sound2._id);
            } else {
              return sound2._stereo;
            }
          }
        }
        return self;
      };
      Howl.prototype.pos = function(x, y, z, id) {
        var self = this;
        if (!self._webAudio) {
          return self;
        }
        if (self._state !== "loaded") {
          self._queue.push({
            event: "pos",
            action: function() {
              self.pos(x, y, z, id);
            }
          });
          return self;
        }
        y = typeof y !== "number" ? 0 : y;
        z = typeof z !== "number" ? -0.5 : z;
        if (typeof id === "undefined") {
          if (typeof x === "number") {
            self._pos = [x, y, z];
          } else {
            return self._pos;
          }
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          var sound2 = self._soundById(ids[i]);
          if (sound2) {
            if (typeof x === "number") {
              sound2._pos = [x, y, z];
              if (sound2._node) {
                if (!sound2._panner || sound2._panner.pan) {
                  setupPanner(sound2, "spatial");
                }
                if (typeof sound2._panner.positionX !== "undefined") {
                  sound2._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                  sound2._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                  sound2._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                } else {
                  sound2._panner.setPosition(x, y, z);
                }
              }
              self._emit("pos", sound2._id);
            } else {
              return sound2._pos;
            }
          }
        }
        return self;
      };
      Howl.prototype.orientation = function(x, y, z, id) {
        var self = this;
        if (!self._webAudio) {
          return self;
        }
        if (self._state !== "loaded") {
          self._queue.push({
            event: "orientation",
            action: function() {
              self.orientation(x, y, z, id);
            }
          });
          return self;
        }
        y = typeof y !== "number" ? self._orientation[1] : y;
        z = typeof z !== "number" ? self._orientation[2] : z;
        if (typeof id === "undefined") {
          if (typeof x === "number") {
            self._orientation = [x, y, z];
          } else {
            return self._orientation;
          }
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          var sound2 = self._soundById(ids[i]);
          if (sound2) {
            if (typeof x === "number") {
              sound2._orientation = [x, y, z];
              if (sound2._node) {
                if (!sound2._panner) {
                  if (!sound2._pos) {
                    sound2._pos = self._pos || [0, 0, -0.5];
                  }
                  setupPanner(sound2, "spatial");
                }
                if (typeof sound2._panner.orientationX !== "undefined") {
                  sound2._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                  sound2._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                  sound2._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                } else {
                  sound2._panner.setOrientation(x, y, z);
                }
              }
              self._emit("orientation", sound2._id);
            } else {
              return sound2._orientation;
            }
          }
        }
        return self;
      };
      Howl.prototype.pannerAttr = function() {
        var self = this;
        var args = arguments;
        var o, id, sound2;
        if (!self._webAudio) {
          return self;
        }
        if (args.length === 0) {
          return self._pannerAttr;
        } else if (args.length === 1) {
          if (typeof args[0] === "object") {
            o = args[0];
            if (typeof id === "undefined") {
              if (!o.pannerAttr) {
                o.pannerAttr = {
                  coneInnerAngle: o.coneInnerAngle,
                  coneOuterAngle: o.coneOuterAngle,
                  coneOuterGain: o.coneOuterGain,
                  distanceModel: o.distanceModel,
                  maxDistance: o.maxDistance,
                  refDistance: o.refDistance,
                  rolloffFactor: o.rolloffFactor,
                  panningModel: o.panningModel
                };
              }
              self._pannerAttr = {
                coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
              };
            }
          } else {
            sound2 = self._soundById(parseInt(args[0], 10));
            return sound2 ? sound2._pannerAttr : self._pannerAttr;
          }
        } else if (args.length === 2) {
          o = args[0];
          id = parseInt(args[1], 10);
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          sound2 = self._soundById(ids[i]);
          if (sound2) {
            var pa = sound2._pannerAttr;
            pa = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
            };
            var panner = sound2._panner;
            if (!panner) {
              if (!sound2._pos) {
                sound2._pos = self._pos || [0, 0, -0.5];
              }
              setupPanner(sound2, "spatial");
              panner = sound2._panner;
            }
            panner.coneInnerAngle = pa.coneInnerAngle;
            panner.coneOuterAngle = pa.coneOuterAngle;
            panner.coneOuterGain = pa.coneOuterGain;
            panner.distanceModel = pa.distanceModel;
            panner.maxDistance = pa.maxDistance;
            panner.refDistance = pa.refDistance;
            panner.rolloffFactor = pa.rolloffFactor;
            panner.panningModel = pa.panningModel;
          }
        }
        return self;
      };
      Sound.prototype.init = /* @__PURE__ */ (function(_super) {
        return function() {
          var self = this;
          var parent = self._parent;
          self._orientation = parent._orientation;
          self._stereo = parent._stereo;
          self._pos = parent._pos;
          self._pannerAttr = parent._pannerAttr;
          _super.call(this);
          if (self._stereo) {
            parent.stereo(self._stereo);
          } else if (self._pos) {
            parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
          }
        };
      })(Sound.prototype.init);
      Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
        return function() {
          var self = this;
          var parent = self._parent;
          self._orientation = parent._orientation;
          self._stereo = parent._stereo;
          self._pos = parent._pos;
          self._pannerAttr = parent._pannerAttr;
          if (self._stereo) {
            parent.stereo(self._stereo);
          } else if (self._pos) {
            parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
          } else if (self._panner) {
            self._panner.disconnect(0);
            self._panner = void 0;
            parent._refreshBuffer(self);
          }
          return _super.call(this);
        };
      })(Sound.prototype.reset);
      var setupPanner = function(sound2, type) {
        type = type || "spatial";
        if (type === "spatial") {
          sound2._panner = Howler.ctx.createPanner();
          sound2._panner.coneInnerAngle = sound2._pannerAttr.coneInnerAngle;
          sound2._panner.coneOuterAngle = sound2._pannerAttr.coneOuterAngle;
          sound2._panner.coneOuterGain = sound2._pannerAttr.coneOuterGain;
          sound2._panner.distanceModel = sound2._pannerAttr.distanceModel;
          sound2._panner.maxDistance = sound2._pannerAttr.maxDistance;
          sound2._panner.refDistance = sound2._pannerAttr.refDistance;
          sound2._panner.rolloffFactor = sound2._pannerAttr.rolloffFactor;
          sound2._panner.panningModel = sound2._pannerAttr.panningModel;
          if (typeof sound2._panner.positionX !== "undefined") {
            sound2._panner.positionX.setValueAtTime(sound2._pos[0], Howler.ctx.currentTime);
            sound2._panner.positionY.setValueAtTime(sound2._pos[1], Howler.ctx.currentTime);
            sound2._panner.positionZ.setValueAtTime(sound2._pos[2], Howler.ctx.currentTime);
          } else {
            sound2._panner.setPosition(sound2._pos[0], sound2._pos[1], sound2._pos[2]);
          }
          if (typeof sound2._panner.orientationX !== "undefined") {
            sound2._panner.orientationX.setValueAtTime(sound2._orientation[0], Howler.ctx.currentTime);
            sound2._panner.orientationY.setValueAtTime(sound2._orientation[1], Howler.ctx.currentTime);
            sound2._panner.orientationZ.setValueAtTime(sound2._orientation[2], Howler.ctx.currentTime);
          } else {
            sound2._panner.setOrientation(sound2._orientation[0], sound2._orientation[1], sound2._orientation[2]);
          }
        } else {
          sound2._panner = Howler.ctx.createStereoPanner();
          sound2._panner.pan.setValueAtTime(sound2._stereo, Howler.ctx.currentTime);
        }
        sound2._panner.connect(sound2._node);
        if (!sound2._paused) {
          sound2._parent.pause(sound2._id, true).play(sound2._id, true);
        }
      };
    })();
  }
});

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
  getStandardMetadata(key4) {
    return this.standard.get(key4);
  }
  /**
   * 定義済みのメタデータを設定します。
   * @param key
   * @param value
   */
  setStandardMetadata(key4, value2) {
    if (value2) {
      this.standard.set(key4, value2);
    } else {
      this.standard.delete(key4);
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
  getCustomMetadata(key4) {
    return this.custom.get(key4);
  }
  /**
   * カスタムメタデータを設定します。
   * @param key
   * @param value
   */
  setCustomMetadata(key4, value2) {
    if (value2) {
      this.custom.set(key4, value2);
    } else {
      this.custom.delete(key4);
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
    for (const key4 of Object.values(RecordMetadataKey)) {
      const value2 = this.metadata.getStandardMetadata(key4);
      if (value2) {
        subtree.metadata.setStandardMetadata(key4, value2);
      }
    }
    for (const key4 of this.metadata.customMetadataKeys) {
      const value2 = this.metadata.getCustomMetadata(key4);
      if (value2) {
        subtree.metadata.setCustomMetadata(key4, value2);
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
function styleFor(id, random3 = Math.random) {
  return id === 7 ? styles[Math.floor(random3() * 3)] : ["best", "attack", "defense", "best", "attack", "defense", "attack"][id] ?? "best";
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
    { app: "v0.12.0", userAgent: navigator.userAgent, events },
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
      const field = (key4) => Number(data.match(new RegExp(" " + key4 + " ([0-9]+)"))?.[1] ?? NaN);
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

// app/feedback.js
var import_howler = __toESM(require_howler(), 1);
var key2 = "jyuku:profile";
var profile = {};
try {
  profile = JSON.parse(localStorage.getItem(key2)) || {};
} catch {
}
var playerName = () => profile.name?.trim() || "\u3042\u306A\u305F";
var portrait = () => "avatar" + (profile.avatar || 0) + ".webp";
var sounds;
function sound(name, volume = 1) {
  if (!profile.sound || document.hidden) return;
  sounds ??= new import_howler.Howl({ src: ["tones.mp3"], sprite: {
    move: [0, 260],
    capture: [500, 260],
    click: [1e3, 210],
    wind: [1500, 345],
    drum: [2e3, 900],
    victory: [3e3, 1880],
    defeat: [5e3, 1950]
  } });
  const id = sounds.play(name);
  sounds.volume(volume, id);
}
function silence() {
  sounds?.stop();
}
function setupFeedback() {
  const input = document.getElementById("playerName");
  const toggle = document.getElementById("sound");
  const avatars = [...document.querySelectorAll("#avatars button")];
  const save2 = () => {
    try {
      localStorage.setItem(key2, JSON.stringify(profile));
    } catch {
      document.getElementById("profileError").hidden = false;
    }
  };
  input.value = profile.name || "";
  input.oninput = () => {
    profile.name = input.value;
    save2();
  };
  toggle.checked = !!profile.sound;
  toggle.onchange = () => {
    profile.sound = toggle.checked;
    save2();
    if (toggle.checked) sound("move");
    else silence();
  };
  const select2 = () => avatars.forEach((el, i) => el.setAttribute("aria-pressed", String(i === (profile.avatar || 0))));
  select2();
  avatars.forEach((el, i) => el.onclick = () => {
    profile.avatar = i;
    select2();
    save2();
  });
  let down;
  const clear = () => {
    down?.classList.remove("pressing");
    down = null;
  };
  document.addEventListener("pointerdown", (e) => {
    clear();
    const b = e.target.closest("button:enabled");
    if (!b || b.closest("#board,.cutin") || !e.isPrimary) return;
    down = b;
    b.classList.add("pressing");
  }, true);
  for (const event of ["pointerup", "pointercancel", "scroll"]) document.addEventListener(event, clear, true);
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", () => {
    clear();
    if (document.hidden) silence();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button:enabled");
    if (!b || b.closest("#board,.cutin,.hand,#lower,#upper")) return;
    if (b.matches("#next,#prev,.move,.pvMove")) sound("move", 0.4);
    else sound("click", 0.55);
  }, true);
}

// node_modules/gsap/gsap-core.js
function _assertThisInitialized(self) {
  if (self === void 0) {
    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
  }
  return self;
}
function _inheritsLoose(subClass, superClass) {
  subClass.prototype = Object.create(superClass.prototype);
  subClass.prototype.constructor = subClass;
  subClass.__proto__ = superClass;
}
var _config = {
  autoSleep: 120,
  force3D: "auto",
  nullTargetWarn: 1,
  units: {
    lineHeight: ""
  }
};
var _defaults = {
  duration: 0.5,
  overwrite: false,
  delay: 0
};
var _suppressOverwrites;
var _reverting;
var _context;
var _bigNum = 1e8;
var _tinyNum = 1 / _bigNum;
var _2PI = Math.PI * 2;
var _HALF_PI = _2PI / 4;
var _gsID = 0;
var _sqrt = Math.sqrt;
var _cos = Math.cos;
var _sin = Math.sin;
var _isString = function _isString2(value2) {
  return typeof value2 === "string";
};
var _isFunction = function _isFunction2(value2) {
  return typeof value2 === "function";
};
var _isNumber = function _isNumber2(value2) {
  return typeof value2 === "number";
};
var _isUndefined = function _isUndefined2(value2) {
  return typeof value2 === "undefined";
};
var _isObject = function _isObject2(value2) {
  return typeof value2 === "object";
};
var _isNotFalse = function _isNotFalse2(value2) {
  return value2 !== false;
};
var _windowExists = function _windowExists2() {
  return typeof window !== "undefined";
};
var _isFuncOrString = function _isFuncOrString2(value2) {
  return _isFunction(value2) || _isString(value2);
};
var _isTypedArray = typeof ArrayBuffer === "function" && ArrayBuffer.isView || function() {
};
var _isArray = Array.isArray;
var _strictNumExp = /(?:-?\.?\d|\.)+/gi;
var _numExp = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g;
var _numWithUnitExp = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g;
var _complexStringNumExp = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi;
var _relExp = /[+-]=-?[.\d]+/;
var _delimitedValueExp = /[^,'"\[\]\s]+/gi;
var _unitExp = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i;
var _globalTimeline;
var _win;
var _coreInitted;
var _doc;
var _globals = {};
var _installScope = {};
var _coreReady;
var _install = function _install2(scope) {
  return (_installScope = _merge(scope, _globals)) && gsap;
};
var _missingPlugin = function _missingPlugin2(property, value2) {
  return console.warn("Invalid property", property, "set to", value2, "Missing plugin? gsap.registerPlugin()");
};
var _warn = function _warn2(message, suppress) {
  return !suppress && console.warn(message);
};
var _addGlobal = function _addGlobal2(name, obj) {
  return name && (_globals[name] = obj) && _installScope && (_installScope[name] = obj) || _globals;
};
var _emptyFunc = function _emptyFunc2() {
  return 0;
};
var _startAtRevertConfig = {
  suppressEvents: true,
  isStart: true,
  kill: false
};
var _revertConfigNoKill = {
  suppressEvents: true,
  kill: false
};
var _revertConfig = {
  suppressEvents: true
};
var _reservedProps = {};
var _lazyTweens = [];
var _lazyLookup = {};
var _lastRenderedFrame;
var _plugins = {};
var _effects = {};
var _nextGCFrame = 30;
var _harnessPlugins = [];
var _callbackNames = "";
var _harness = function _harness2(targets) {
  var target = targets[0], harnessPlugin, i;
  _isObject(target) || _isFunction(target) || (targets = [targets]);
  if (!(harnessPlugin = (target._gsap || {}).harness)) {
    i = _harnessPlugins.length;
    while (i-- && !_harnessPlugins[i].targetTest(target)) {
    }
    harnessPlugin = _harnessPlugins[i];
  }
  i = targets.length;
  while (i--) {
    targets[i] && (targets[i]._gsap || (targets[i]._gsap = new GSCache(targets[i], harnessPlugin))) || targets.splice(i, 1);
  }
  return targets;
};
var _getCache = function _getCache2(target) {
  return target._gsap || _harness(toArray(target))[0]._gsap;
};
var _getProperty = function _getProperty2(target, property, v) {
  return (v = target[property]) && _isFunction(v) ? target[property]() : _isUndefined(v) && target.getAttribute && target.getAttribute(property) || v;
};
var _forEachName = function _forEachName2(names, func) {
  return (names = names.split(",")).forEach(func) || names;
};
var _round = function _round2(value2) {
  return Math.round(value2 * 1e5) / 1e5 || 0;
};
var _roundPrecise = function _roundPrecise2(value2) {
  return Math.round(value2 * 1e7) / 1e7 || 0;
};
var _parseRelative = function _parseRelative2(start2, value2) {
  var operator = value2.charAt(0), end = parseFloat(value2.substr(2));
  start2 = parseFloat(start2);
  return operator === "+" ? start2 + end : operator === "-" ? start2 - end : operator === "*" ? start2 * end : start2 / end;
};
var _arrayContainsAny = function _arrayContainsAny2(toSearch, toFind) {
  var l = toFind.length, i = 0;
  for (; toSearch.indexOf(toFind[i]) < 0 && ++i < l; ) {
  }
  return i < l;
};
var _lazyRender = function _lazyRender2() {
  var l = _lazyTweens.length, a = _lazyTweens.slice(0), i, tween;
  _lazyLookup = {};
  _lazyTweens.length = 0;
  for (i = 0; i < l; i++) {
    tween = a[i];
    tween && tween._lazy && (tween.render(tween._lazy[0], tween._lazy[1], true)._lazy = 0);
  }
};
var _isRevertWorthy = function _isRevertWorthy2(animation) {
  return !!(animation._initted || animation._startAt || animation.add);
};
var _lazySafeRender = function _lazySafeRender2(animation, time, suppressEvents, force) {
  _lazyTweens.length && !_reverting && _lazyRender();
  animation.render(time, suppressEvents, force || !!(_reverting && time < 0 && _isRevertWorthy(animation)));
  _lazyTweens.length && !_reverting && _lazyRender();
};
var _numericIfPossible = function _numericIfPossible2(value2) {
  var n = parseFloat(value2);
  return (n || n === 0) && (value2 + "").match(_delimitedValueExp).length < 2 ? n : _isString(value2) ? value2.trim() : value2;
};
var _passThrough = function _passThrough2(p) {
  return p;
};
var _setDefaults = function _setDefaults2(obj, defaults2) {
  for (var p in defaults2) {
    p in obj || (obj[p] = defaults2[p]);
  }
  return obj;
};
var _setKeyframeDefaults = function _setKeyframeDefaults2(excludeDuration) {
  return function(obj, defaults2) {
    for (var p in defaults2) {
      p in obj || p === "duration" && excludeDuration || p === "ease" || (obj[p] = defaults2[p]);
    }
  };
};
var _merge = function _merge2(base, toMerge) {
  for (var p in toMerge) {
    base[p] = toMerge[p];
  }
  return base;
};
var _mergeDeep = function _mergeDeep2(base, toMerge) {
  for (var p in toMerge) {
    p !== "__proto__" && p !== "constructor" && p !== "prototype" && (base[p] = _isObject(toMerge[p]) ? _mergeDeep2(base[p] || (base[p] = {}), toMerge[p]) : toMerge[p]);
  }
  return base;
};
var _copyExcluding = function _copyExcluding2(obj, excluding) {
  var copy = {}, p;
  for (p in obj) {
    p in excluding || (copy[p] = obj[p]);
  }
  return copy;
};
var _inheritDefaults = function _inheritDefaults2(vars) {
  var parent = vars.parent || _globalTimeline, func = vars.keyframes ? _setKeyframeDefaults(_isArray(vars.keyframes)) : _setDefaults;
  if (_isNotFalse(vars.inherit)) {
    while (parent) {
      func(vars, parent.vars.defaults);
      parent = parent.parent || parent._dp;
    }
  }
  return vars;
};
var _arraysMatch = function _arraysMatch2(a1, a2) {
  var i = a1.length, match = i === a2.length;
  while (match && i-- && a1[i] === a2[i]) {
  }
  return i < 0;
};
var _addLinkedListItem = function _addLinkedListItem2(parent, child, firstProp, lastProp, sortBy) {
  if (firstProp === void 0) {
    firstProp = "_first";
  }
  if (lastProp === void 0) {
    lastProp = "_last";
  }
  var prev = parent[lastProp], t;
  if (sortBy) {
    t = child[sortBy];
    while (prev && prev[sortBy] > t) {
      prev = prev._prev;
    }
  }
  if (prev) {
    child._next = prev._next;
    prev._next = child;
  } else {
    child._next = parent[firstProp];
    parent[firstProp] = child;
  }
  if (child._next) {
    child._next._prev = child;
  } else {
    parent[lastProp] = child;
  }
  child._prev = prev;
  child.parent = child._dp = parent;
  return child;
};
var _removeLinkedListItem = function _removeLinkedListItem2(parent, child, firstProp, lastProp) {
  if (firstProp === void 0) {
    firstProp = "_first";
  }
  if (lastProp === void 0) {
    lastProp = "_last";
  }
  var prev = child._prev, next = child._next;
  if (prev) {
    prev._next = next;
  } else if (parent[firstProp] === child) {
    parent[firstProp] = next;
  }
  if (next) {
    next._prev = prev;
  } else if (parent[lastProp] === child) {
    parent[lastProp] = prev;
  }
  child._next = child._prev = child.parent = null;
};
var _removeFromParent = function _removeFromParent2(child, onlyIfParentHasAutoRemove) {
  child.parent && (!onlyIfParentHasAutoRemove || child.parent.autoRemoveChildren) && child.parent.remove && child.parent.remove(child);
  child._act = 0;
};
var _uncache = function _uncache2(animation, child) {
  if (animation && (!child || child._end > animation._dur || child._start < 0)) {
    var a = animation;
    while (a) {
      a._dirty = 1;
      a = a.parent;
    }
  }
  return animation;
};
var _recacheAncestors = function _recacheAncestors2(animation) {
  var parent = animation.parent;
  while (parent && parent.parent) {
    parent._dirty = 1;
    parent.totalDuration();
    parent = parent.parent;
  }
  return animation;
};
var _rewindStartAt = function _rewindStartAt2(tween, totalTime, suppressEvents, force) {
  return tween._startAt && (_reverting ? tween._startAt.revert(_revertConfigNoKill) : tween.vars.immediateRender && !tween.vars.autoRevert || tween._startAt.render(totalTime, true, force));
};
var _hasNoPausedAncestors = function _hasNoPausedAncestors2(animation) {
  return !animation || animation._ts && _hasNoPausedAncestors2(animation.parent);
};
var _elapsedCycleDuration = function _elapsedCycleDuration2(animation) {
  return animation._repeat ? _animationCycle(animation._tTime, animation = animation.duration() + animation._rDelay) * animation : 0;
};
var _animationCycle = function _animationCycle2(tTime, cycleDuration) {
  var whole = Math.floor(tTime = _roundPrecise(tTime / cycleDuration));
  return tTime && whole === tTime ? whole - 1 : whole;
};
var _parentToChildTotalTime = function _parentToChildTotalTime2(parentTime, child) {
  return (parentTime - child._start) * child._ts + (child._ts >= 0 ? 0 : child._dirty ? child.totalDuration() : child._tDur);
};
var _setEnd = function _setEnd2(animation) {
  return animation._end = _roundPrecise(animation._start + (animation._tDur / Math.abs(animation._ts || animation._rts || _tinyNum) || 0));
};
var _alignPlayhead = function _alignPlayhead2(animation, totalTime) {
  var parent = animation._dp;
  if (parent && parent.smoothChildTiming && animation._ts) {
    animation._start = _roundPrecise(parent._time - (animation._ts > 0 ? totalTime / animation._ts : ((animation._dirty ? animation.totalDuration() : animation._tDur) - totalTime) / -animation._ts));
    _setEnd(animation);
    parent._dirty || _uncache(parent, animation);
  }
  return animation;
};
var _postAddChecks = function _postAddChecks2(timeline2, child) {
  var t;
  if (child._time || !child._dur && child._initted || child._start < timeline2._time && (child._dur || !child.add)) {
    t = _parentToChildTotalTime(timeline2.rawTime(), child);
    if (!child._dur || _clamp(0, child.totalDuration(), t) - child._tTime > _tinyNum) {
      child.render(t, true);
    }
  }
  if (_uncache(timeline2, child)._dp && timeline2._initted && timeline2._time >= timeline2._dur && timeline2._ts) {
    if (timeline2._dur < timeline2.duration()) {
      t = timeline2;
      while (t._dp) {
        t.rawTime() >= 0 && t.totalTime(t._tTime);
        t = t._dp;
      }
    }
    timeline2._zTime = -_tinyNum;
  }
};
var _addToTimeline = function _addToTimeline2(timeline2, child, position2, skipChecks) {
  child.parent && _removeFromParent(child);
  child._start = _roundPrecise((_isNumber(position2) ? position2 : position2 || timeline2 !== _globalTimeline ? _parsePosition(timeline2, position2, child) : timeline2._time) + child._delay);
  child._end = _roundPrecise(child._start + (child.totalDuration() / Math.abs(child.timeScale()) || 0));
  _addLinkedListItem(timeline2, child, "_first", "_last", timeline2._sort ? "_start" : 0);
  _isFromOrFromStart(child) || (timeline2._recent = child);
  skipChecks || _postAddChecks(timeline2, child);
  timeline2._ts < 0 && _alignPlayhead(timeline2, timeline2._tTime);
  return timeline2;
};
var _scrollTrigger = function _scrollTrigger2(animation, trigger) {
  return (_globals.ScrollTrigger || _missingPlugin("scrollTrigger", trigger)) && _globals.ScrollTrigger.create(trigger, animation);
};
var _attemptInitTween = function _attemptInitTween2(tween, time, force, suppressEvents, tTime) {
  _initTween(tween, time, tTime);
  if (!tween._initted) {
    return 1;
  }
  if (!force && tween._pt && !_reverting && (tween._dur && tween.vars.lazy !== false || !tween._dur && tween.vars.lazy) && _lastRenderedFrame !== _ticker.frame) {
    _lazyTweens.push(tween);
    tween._lazy = [tTime, suppressEvents];
    return 1;
  }
};
var _parentPlayheadIsBeforeStart = function _parentPlayheadIsBeforeStart2(_ref) {
  var parent = _ref.parent;
  return parent && parent._ts && parent._initted && !parent._lock && (parent.rawTime() < 0 || _parentPlayheadIsBeforeStart2(parent));
};
var _isFromOrFromStart = function _isFromOrFromStart2(_ref2) {
  var data = _ref2.data;
  return data === "isFromStart" || data === "isStart";
};
var _renderZeroDurationTween = function _renderZeroDurationTween2(tween, totalTime, suppressEvents, force) {
  var prevRatio = tween.ratio, ratio = totalTime < 0 || !totalTime && (!tween._start && _parentPlayheadIsBeforeStart(tween) && !(!tween._initted && _isFromOrFromStart(tween)) || (tween._ts < 0 || tween._dp._ts < 0) && !_isFromOrFromStart(tween)) ? 0 : 1, repeatDelay = tween._rDelay, tTime = 0, pt, iteration, prevIteration;
  if (repeatDelay && tween._repeat) {
    tTime = _clamp(0, tween._tDur, totalTime);
    iteration = _animationCycle(tTime, repeatDelay);
    tween._yoyo && iteration & 1 && (ratio = 1 - ratio);
    if (iteration !== _animationCycle(tween._tTime, repeatDelay)) {
      prevRatio = 1 - ratio;
      tween.vars.repeatRefresh && tween._initted && tween.invalidate();
    }
  }
  if (ratio !== prevRatio || _reverting || force || tween._zTime === _tinyNum || !totalTime && tween._zTime) {
    if (!tween._initted && _attemptInitTween(tween, totalTime, force, suppressEvents, tTime)) {
      return;
    }
    prevIteration = tween._zTime;
    tween._zTime = totalTime || (suppressEvents ? _tinyNum : 0);
    suppressEvents || (suppressEvents = totalTime && !prevIteration);
    tween.ratio = ratio;
    tween._from && (ratio = 1 - ratio);
    tween._time = 0;
    tween._tTime = tTime;
    pt = tween._pt;
    while (pt) {
      pt.r(ratio, pt.d);
      pt = pt._next;
    }
    totalTime < 0 && _rewindStartAt(tween, totalTime, suppressEvents, true);
    tween._onUpdate && !suppressEvents && _callback(tween, "onUpdate");
    tTime && tween._repeat && !suppressEvents && tween.parent && _callback(tween, "onRepeat");
    if ((totalTime >= tween._tDur || totalTime < 0) && tween.ratio === ratio) {
      ratio && _removeFromParent(tween, 1);
      if (!suppressEvents && !_reverting) {
        _callback(tween, ratio ? "onComplete" : "onReverseComplete", true);
        tween._prom && tween._prom();
      }
    }
  } else if (!tween._zTime) {
    tween._zTime = totalTime;
  }
};
var _findNextPauseTween = function _findNextPauseTween2(animation, prevTime, time) {
  var child;
  if (time > prevTime) {
    child = animation._first;
    while (child && child._start <= time) {
      if (child.data === "isPause" && child._start > prevTime) {
        return child;
      }
      child = child._next;
    }
  } else {
    child = animation._last;
    while (child && child._start >= time) {
      if (child.data === "isPause" && child._start < prevTime) {
        return child;
      }
      child = child._prev;
    }
  }
};
var _setDuration = function _setDuration2(animation, duration, skipUncache, leavePlayhead) {
  var repeat = animation._repeat, dur = _roundPrecise(duration) || 0, totalProgress = animation._tTime / animation._tDur;
  totalProgress && !leavePlayhead && (animation._time *= dur / animation._dur);
  animation._dur = dur;
  animation._tDur = !repeat ? dur : repeat < 0 ? 1e10 : _roundPrecise(dur * (repeat + 1) + animation._rDelay * repeat);
  totalProgress > 0 && !leavePlayhead && _alignPlayhead(animation, animation._tTime = animation._tDur * totalProgress);
  animation.parent && _setEnd(animation);
  skipUncache || _uncache(animation.parent, animation);
  return animation;
};
var _onUpdateTotalDuration = function _onUpdateTotalDuration2(animation) {
  return animation instanceof Timeline ? _uncache(animation) : _setDuration(animation, animation._dur);
};
var _zeroPosition = {
  _start: 0,
  endTime: _emptyFunc,
  totalDuration: _emptyFunc
};
var _parsePosition = function _parsePosition2(animation, position2, percentAnimation) {
  var labels = animation.labels, recent2 = animation._recent || _zeroPosition, clippedDuration = animation.duration() >= _bigNum ? recent2.endTime(false) : animation._dur, i, offset, isPercent;
  if (_isString(position2) && (isNaN(position2) || position2 in labels)) {
    offset = position2.charAt(0);
    isPercent = position2.substr(-1) === "%";
    i = position2.indexOf("=");
    if (offset === "<" || offset === ">") {
      i >= 0 && (position2 = position2.replace(/=/, ""));
      return (offset === "<" ? recent2._start : recent2.endTime(recent2._repeat >= 0)) + (parseFloat(position2.substr(1)) || 0) * (isPercent ? (i < 0 ? recent2 : percentAnimation).totalDuration() / 100 : 1);
    }
    if (i < 0) {
      position2 in labels || (labels[position2] = clippedDuration);
      return labels[position2];
    }
    offset = parseFloat(position2.charAt(i - 1) + position2.substr(i + 1));
    if (isPercent && percentAnimation) {
      offset = offset / 100 * (_isArray(percentAnimation) ? percentAnimation[0] : percentAnimation).totalDuration();
    }
    return i > 1 ? _parsePosition2(animation, position2.substr(0, i - 1), percentAnimation) + offset : clippedDuration + offset;
  }
  return position2 == null ? clippedDuration : +position2;
};
var _createTweenType = function _createTweenType2(type, params, timeline2) {
  var isLegacy = _isNumber(params[1]), varsIndex = (isLegacy ? 2 : 1) + (type < 2 ? 0 : 1), vars = params[varsIndex], irVars, parent;
  isLegacy && (vars.duration = params[1]);
  vars.parent = timeline2;
  if (type) {
    irVars = vars;
    parent = timeline2;
    while (parent && !("immediateRender" in irVars)) {
      irVars = parent.vars.defaults || {};
      parent = _isNotFalse(parent.vars.inherit) && parent.parent;
    }
    vars.immediateRender = _isNotFalse(irVars.immediateRender);
    type < 2 ? vars.runBackwards = 1 : vars.startAt = params[varsIndex - 1];
  }
  return new Tween(params[0], vars, params[varsIndex + 1]);
};
var _conditionalReturn = function _conditionalReturn2(value2, func) {
  return value2 || value2 === 0 ? func(value2) : func;
};
var _clamp = function _clamp2(min, max, value2) {
  return value2 < min ? min : value2 > max ? max : value2;
};
var getUnit = function getUnit2(value2, v) {
  return !_isString(value2) || !(v = _unitExp.exec(value2)) ? "" : v[1];
};
var clamp = function clamp2(min, max, value2) {
  return _conditionalReturn(value2, function(v) {
    return _clamp(min, max, v);
  });
};
var _slice = [].slice;
var _isArrayLike = function _isArrayLike2(value2, nonEmpty) {
  return value2 && _isObject(value2) && "length" in value2 && (!nonEmpty && !value2.length || value2.length - 1 in value2 && _isObject(value2[0])) && !value2.nodeType && value2 !== _win;
};
var _flatten = function _flatten2(ar, leaveStrings, accumulator) {
  if (accumulator === void 0) {
    accumulator = [];
  }
  return ar.forEach(function(value2) {
    var _accumulator;
    return _isString(value2) && !leaveStrings || _isArrayLike(value2, 1) ? (_accumulator = accumulator).push.apply(_accumulator, toArray(value2)) : accumulator.push(value2);
  }) || accumulator;
};
var toArray = function toArray2(value2, scope, leaveStrings) {
  return _context && !scope && _context.selector ? _context.selector(value2) : _isString(value2) && !leaveStrings && (_coreInitted || !_wake()) ? _slice.call((scope || _doc).querySelectorAll(value2), 0) : _isArray(value2) ? _flatten(value2, leaveStrings) : _isArrayLike(value2) ? _slice.call(value2, 0) : value2 ? [value2] : [];
};
var selector = function selector2(value2) {
  value2 = toArray(value2)[0] || _warn("Invalid scope") || {};
  return function(v) {
    var el = value2.current || value2.nativeElement || value2;
    return toArray(v, el.querySelectorAll ? el : el === value2 ? _warn("Invalid scope") || _doc.createElement("div") : value2);
  };
};
var shuffle = function shuffle2(a) {
  return a.sort(function() {
    return 0.5 - Math.random();
  });
};
var distribute = function distribute2(v) {
  if (_isFunction(v)) {
    return v;
  }
  var vars = _isObject(v) ? v : {
    each: v
  }, ease2 = _parseEase(vars.ease), from = vars.from || 0, base = parseFloat(vars.base) || 0, cache = {}, isDecimal = from > 0 && from < 1, ratios = isNaN(from) || isDecimal, axis = vars.axis, ratioX = from, ratioY = from;
  if (_isString(from)) {
    ratioX = ratioY = {
      center: 0.5,
      edges: 0.5,
      end: 1
    }[from] || 0;
  } else if (!isDecimal && ratios) {
    ratioX = from[0];
    ratioY = from[1];
  }
  return function(i, target, a) {
    var l = (a || vars).length, distances = cache[l], originX, originY, x, y, d, j, max, min, wrapAt;
    if (!distances) {
      wrapAt = vars.grid === "auto" ? 0 : (vars.grid || [1, _bigNum])[1];
      if (!wrapAt) {
        max = -_bigNum;
        while (max < (max = a[wrapAt++].getBoundingClientRect().left) && wrapAt < l) {
        }
        wrapAt < l && wrapAt--;
      }
      distances = cache[l] = [];
      originX = ratios ? Math.min(wrapAt, l) * ratioX - 0.5 : from % wrapAt;
      originY = wrapAt === _bigNum ? 0 : ratios ? l * ratioY / wrapAt - 0.5 : from / wrapAt | 0;
      max = 0;
      min = _bigNum;
      for (j = 0; j < l; j++) {
        x = j % wrapAt - originX;
        y = originY - (j / wrapAt | 0);
        distances[j] = d = !axis ? _sqrt(x * x + y * y) : Math.abs(axis === "y" ? y : x);
        d > max && (max = d);
        d < min && (min = d);
      }
      from === "random" && shuffle(distances);
      distances.max = max - min;
      distances.min = min;
      distances.v = l = (parseFloat(vars.amount) || parseFloat(vars.each) * (wrapAt > l ? l - 1 : !axis ? Math.max(wrapAt, l / wrapAt) : axis === "y" ? l / wrapAt : wrapAt) || 0) * (from === "edges" ? -1 : 1);
      distances.b = l < 0 ? base - l : base;
      distances.u = getUnit(vars.amount || vars.each) || 0;
      ease2 = ease2 && l < 0 ? _invertEase(ease2) : ease2;
    }
    l = (distances[i] - distances.min) / distances.max || 0;
    return _roundPrecise(distances.b + (ease2 ? ease2(l) : l) * distances.v) + distances.u;
  };
};
var _roundModifier = function _roundModifier2(v) {
  var p = Math.pow(10, ((v + "").split(".")[1] || "").length);
  return function(raw) {
    var n = _roundPrecise(Math.round(parseFloat(raw) / v) * v * p);
    return (n - n % 1) / p + (_isNumber(raw) ? 0 : getUnit(raw));
  };
};
var snap = function snap2(snapTo, value2) {
  var isArray = _isArray(snapTo), radius, is2D;
  if (!isArray && _isObject(snapTo)) {
    radius = isArray = snapTo.radius || _bigNum;
    if (snapTo.values) {
      snapTo = toArray(snapTo.values);
      if (is2D = !_isNumber(snapTo[0])) {
        radius *= radius;
      }
    } else {
      snapTo = _roundModifier(snapTo.increment);
    }
  }
  return _conditionalReturn(value2, !isArray ? _roundModifier(snapTo) : _isFunction(snapTo) ? function(raw) {
    is2D = snapTo(raw);
    return Math.abs(is2D - raw) <= radius ? is2D : raw;
  } : function(raw) {
    var x = parseFloat(is2D ? raw.x : raw), y = parseFloat(is2D ? raw.y : 0), min = _bigNum, closest = 0, i = snapTo.length, dx, dy;
    while (i--) {
      if (is2D) {
        dx = snapTo[i].x - x;
        dy = snapTo[i].y - y;
        dx = dx * dx + dy * dy;
      } else {
        dx = Math.abs(snapTo[i] - x);
      }
      if (dx < min) {
        min = dx;
        closest = i;
      }
    }
    closest = !radius || min <= radius ? snapTo[closest] : raw;
    return is2D || closest === raw || _isNumber(raw) ? closest : closest + getUnit(raw);
  });
};
var random = function random2(min, max, roundingIncrement, returnFunction) {
  return _conditionalReturn(_isArray(min) ? !max : roundingIncrement === true ? !!(roundingIncrement = 0) : !returnFunction, function() {
    return _isArray(min) ? min[~~(Math.random() * min.length)] : (roundingIncrement = roundingIncrement || 1e-5) && (returnFunction = roundingIncrement < 1 ? Math.pow(10, (roundingIncrement + "").length - 2) : 1) && Math.floor(Math.round((min - roundingIncrement / 2 + Math.random() * (max - min + roundingIncrement * 0.99)) / roundingIncrement) * roundingIncrement * returnFunction) / returnFunction;
  });
};
var pipe = function pipe2() {
  for (var _len = arguments.length, functions = new Array(_len), _key = 0; _key < _len; _key++) {
    functions[_key] = arguments[_key];
  }
  return function(value2) {
    return functions.reduce(function(v, f) {
      return f(v);
    }, value2);
  };
};
var unitize = function unitize2(func, unit) {
  return function(value2) {
    return func(parseFloat(value2)) + (unit || getUnit(value2));
  };
};
var normalize = function normalize2(min, max, value2) {
  return mapRange(min, max, 0, 1, value2);
};
var _wrapArray = function _wrapArray2(a, wrapper, value2) {
  return _conditionalReturn(value2, function(index2) {
    return a[~~wrapper(index2)];
  });
};
var wrap = function wrap2(min, max, value2) {
  var range = max - min;
  return _isArray(min) ? _wrapArray(min, wrap2(0, min.length), max) : _conditionalReturn(value2, function(value3) {
    return (range + (value3 - min) % range) % range + min;
  });
};
var wrapYoyo = function wrapYoyo2(min, max, value2) {
  var range = max - min, total = range * 2;
  return _isArray(min) ? _wrapArray(min, wrapYoyo2(0, min.length - 1), max) : _conditionalReturn(value2, function(value3) {
    value3 = (total + (value3 - min) % total) % total || 0;
    return min + (value3 > range ? total - value3 : value3);
  });
};
var _replaceRandom = function _replaceRandom2(value2) {
  var prev = 0, s = "", i, nums, end, isArray;
  while (~(i = value2.indexOf("random(", prev))) {
    end = value2.indexOf(")", i);
    isArray = value2.charAt(i + 7) === "[";
    nums = value2.substr(i + 7, end - i - 7).match(isArray ? _delimitedValueExp : _strictNumExp);
    s += value2.substr(prev, i - prev) + random(isArray ? nums : +nums[0], isArray ? 0 : +nums[1], +nums[2] || 1e-5);
    prev = end + 1;
  }
  return s + value2.substr(prev, value2.length - prev);
};
var mapRange = function mapRange2(inMin, inMax, outMin, outMax, value2) {
  var inRange = inMax - inMin, outRange = outMax - outMin;
  return _conditionalReturn(value2, function(value3) {
    return outMin + ((value3 - inMin) / inRange * outRange || 0);
  });
};
var interpolate = function interpolate2(start2, end, progress, mutate) {
  var func = isNaN(start2 + end) ? 0 : function(p2) {
    return (1 - p2) * start2 + p2 * end;
  };
  if (!func) {
    var isString = _isString(start2), master = {}, p, i, interpolators, l, il;
    progress === true && (mutate = 1) && (progress = null);
    if (isString) {
      start2 = {
        p: start2
      };
      end = {
        p: end
      };
    } else if (_isArray(start2) && !_isArray(end)) {
      interpolators = [];
      l = start2.length;
      il = l - 2;
      for (i = 1; i < l; i++) {
        interpolators.push(interpolate2(start2[i - 1], start2[i]));
      }
      l--;
      func = function func2(p2) {
        p2 *= l;
        var i2 = Math.min(il, ~~p2);
        return interpolators[i2](p2 - i2);
      };
      progress = end;
    } else if (!mutate) {
      start2 = _merge(_isArray(start2) ? [] : {}, start2);
    }
    if (!interpolators) {
      for (p in end) {
        _addPropTween.call(master, start2, p, "get", end[p]);
      }
      func = function func2(p2) {
        return _renderPropTweens(p2, master) || (isString ? start2.p : start2);
      };
    }
  }
  return _conditionalReturn(progress, func);
};
var _getLabelInDirection = function _getLabelInDirection2(timeline2, fromTime, backward) {
  var labels = timeline2.labels, min = _bigNum, p, distance, label2;
  for (p in labels) {
    distance = labels[p] - fromTime;
    if (distance < 0 === !!backward && distance && min > (distance = Math.abs(distance))) {
      label2 = p;
      min = distance;
    }
  }
  return label2;
};
var _callback = function _callback2(animation, type, executeLazyFirst) {
  var v = animation.vars, callback = v[type], prevContext = _context, context3 = animation._ctx, params, scope, result;
  if (!callback) {
    return;
  }
  params = v[type + "Params"];
  scope = v.callbackScope || animation;
  executeLazyFirst && _lazyTweens.length && _lazyRender();
  context3 && (_context = context3);
  result = params ? callback.apply(scope, params) : callback.call(scope);
  _context = prevContext;
  return result;
};
var _interrupt = function _interrupt2(animation) {
  _removeFromParent(animation);
  animation.scrollTrigger && animation.scrollTrigger.kill(!!_reverting);
  animation.progress() < 1 && _callback(animation, "onInterrupt");
  return animation;
};
var _quickTween;
var _registerPluginQueue = [];
var _createPlugin = function _createPlugin2(config3) {
  if (!config3) return;
  config3 = !config3.name && config3["default"] || config3;
  if (_windowExists() || config3.headless) {
    var name = config3.name, isFunc = _isFunction(config3), Plugin = name && !isFunc && config3.init ? function() {
      this._props = [];
    } : config3, instanceDefaults = {
      init: _emptyFunc,
      render: _renderPropTweens,
      add: _addPropTween,
      kill: _killPropTweensOf,
      modifier: _addPluginModifier,
      rawVars: 0
    }, statics = {
      targetTest: 0,
      get: 0,
      getSetter: _getSetter,
      aliases: {},
      register: 0
    };
    _wake();
    if (config3 !== Plugin) {
      if (_plugins[name]) {
        return;
      }
      _setDefaults(Plugin, _setDefaults(_copyExcluding(config3, instanceDefaults), statics));
      _merge(Plugin.prototype, _merge(instanceDefaults, _copyExcluding(config3, statics)));
      _plugins[Plugin.prop = name] = Plugin;
      if (config3.targetTest) {
        _harnessPlugins.push(Plugin);
        _reservedProps[name] = 1;
      }
      name = (name === "css" ? "CSS" : name.charAt(0).toUpperCase() + name.substr(1)) + "Plugin";
    }
    _addGlobal(name, Plugin);
    config3.register && config3.register(gsap, Plugin, PropTween);
  } else {
    _registerPluginQueue.push(config3);
  }
};
var _255 = 255;
var _colorLookup = {
  aqua: [0, _255, _255],
  lime: [0, _255, 0],
  silver: [192, 192, 192],
  black: [0, 0, 0],
  maroon: [128, 0, 0],
  teal: [0, 128, 128],
  blue: [0, 0, _255],
  navy: [0, 0, 128],
  white: [_255, _255, _255],
  olive: [128, 128, 0],
  yellow: [_255, _255, 0],
  orange: [_255, 165, 0],
  gray: [128, 128, 128],
  purple: [128, 0, 128],
  green: [0, 128, 0],
  red: [_255, 0, 0],
  pink: [_255, 192, 203],
  cyan: [0, _255, _255],
  transparent: [_255, _255, _255, 0]
};
var _hue = function _hue2(h, m1, m2) {
  h += h < 0 ? 1 : h > 1 ? -1 : 0;
  return (h * 6 < 1 ? m1 + (m2 - m1) * h * 6 : h < 0.5 ? m2 : h * 3 < 2 ? m1 + (m2 - m1) * (2 / 3 - h) * 6 : m1) * _255 + 0.5 | 0;
};
var splitColor = function splitColor2(v, toHSL, forceAlpha) {
  var a = !v ? _colorLookup.black : _isNumber(v) ? [v >> 16, v >> 8 & _255, v & _255] : 0, r, g, b, h, s, l, max, min, d, wasHSL;
  if (!a) {
    if (v.substr(-1) === ",") {
      v = v.substr(0, v.length - 1);
    }
    if (_colorLookup[v]) {
      a = _colorLookup[v];
    } else if (v.charAt(0) === "#") {
      if (v.length < 6) {
        r = v.charAt(1);
        g = v.charAt(2);
        b = v.charAt(3);
        v = "#" + r + r + g + g + b + b + (v.length === 5 ? v.charAt(4) + v.charAt(4) : "");
      }
      if (v.length === 9) {
        a = parseInt(v.substr(1, 6), 16);
        return [a >> 16, a >> 8 & _255, a & _255, parseInt(v.substr(7), 16) / 255];
      }
      v = parseInt(v.substr(1), 16);
      a = [v >> 16, v >> 8 & _255, v & _255];
    } else if (v.substr(0, 3) === "hsl") {
      a = wasHSL = v.match(_strictNumExp);
      if (!toHSL) {
        h = +a[0] % 360 / 360;
        s = +a[1] / 100;
        l = +a[2] / 100;
        g = l <= 0.5 ? l * (s + 1) : l + s - l * s;
        r = l * 2 - g;
        a.length > 3 && (a[3] *= 1);
        a[0] = _hue(h + 1 / 3, r, g);
        a[1] = _hue(h, r, g);
        a[2] = _hue(h - 1 / 3, r, g);
      } else if (~v.indexOf("=")) {
        a = v.match(_numExp);
        forceAlpha && a.length < 4 && (a[3] = 1);
        return a;
      }
    } else {
      a = v.match(_strictNumExp) || _colorLookup.transparent;
    }
    a = a.map(Number);
  }
  if (toHSL && !wasHSL) {
    r = a[0] / _255;
    g = a[1] / _255;
    b = a[2] / _255;
    max = Math.max(r, g, b);
    min = Math.min(r, g, b);
    l = (max + min) / 2;
    if (max === min) {
      h = s = 0;
    } else {
      d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    a[0] = ~~(h + 0.5);
    a[1] = ~~(s * 100 + 0.5);
    a[2] = ~~(l * 100 + 0.5);
  }
  forceAlpha && a.length < 4 && (a[3] = 1);
  return a;
};
var _colorOrderData = function _colorOrderData2(v) {
  var values2 = [], c = [], i = -1;
  v.split(_colorExp).forEach(function(v2) {
    var a = v2.match(_numWithUnitExp) || [];
    values2.push.apply(values2, a);
    c.push(i += a.length + 1);
  });
  values2.c = c;
  return values2;
};
var _formatColors = function _formatColors2(s, toHSL, orderMatchData) {
  var result = "", colors = (s + result).match(_colorExp), type = toHSL ? "hsla(" : "rgba(", i = 0, c, shell, d, l;
  if (!colors) {
    return s;
  }
  colors = colors.map(function(color) {
    return (color = splitColor(color, toHSL, 1)) && type + (toHSL ? color[0] + "," + color[1] + "%," + color[2] + "%," + color[3] : color.join(",")) + ")";
  });
  if (orderMatchData) {
    d = _colorOrderData(s);
    c = orderMatchData.c;
    if (c.join(result) !== d.c.join(result)) {
      shell = s.replace(_colorExp, "1").split(_numWithUnitExp);
      l = shell.length - 1;
      for (; i < l; i++) {
        result += shell[i] + (~c.indexOf(i) ? colors.shift() || type + "0,0,0,0)" : (d.length ? d : colors.length ? colors : orderMatchData).shift());
      }
    }
  }
  if (!shell) {
    shell = s.split(_colorExp);
    l = shell.length - 1;
    for (; i < l; i++) {
      result += shell[i] + colors[i];
    }
  }
  return result + shell[l];
};
var _colorExp = (function() {
  var s = "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b", p;
  for (p in _colorLookup) {
    s += "|" + p + "\\b";
  }
  return new RegExp(s + ")", "gi");
})();
var _hslExp = /hsl[a]?\(/;
var _colorStringFilter = function _colorStringFilter2(a) {
  var combined = a.join(" "), toHSL;
  _colorExp.lastIndex = 0;
  if (_colorExp.test(combined)) {
    toHSL = _hslExp.test(combined);
    a[1] = _formatColors(a[1], toHSL);
    a[0] = _formatColors(a[0], toHSL, _colorOrderData(a[1]));
    return true;
  }
};
var _tickerActive;
var _ticker = (function() {
  var _getTime = Date.now, _lagThreshold = 500, _adjustedLag = 33, _startTime = _getTime(), _lastUpdate = _startTime, _gap = 1e3 / 240, _nextTime = _gap, _listeners2 = [], _id, _req, _raf, _self, _delta, _i, _tick = function _tick2(v) {
    var elapsed = _getTime() - _lastUpdate, manual = v === true, overlap, dispatch, time, frame;
    (elapsed > _lagThreshold || elapsed < 0) && (_startTime += elapsed - _adjustedLag);
    _lastUpdate += elapsed;
    time = _lastUpdate - _startTime;
    overlap = time - _nextTime;
    if (overlap > 0 || manual) {
      frame = ++_self.frame;
      _delta = time - _self.time * 1e3;
      _self.time = time = time / 1e3;
      _nextTime += overlap + (overlap >= _gap ? 4 : _gap - overlap);
      dispatch = 1;
    }
    manual || (_id = _req(_tick2));
    if (dispatch) {
      for (_i = 0; _i < _listeners2.length; _i++) {
        _listeners2[_i](time, _delta, frame, v);
      }
    }
  };
  _self = {
    time: 0,
    frame: 0,
    tick: function tick() {
      _tick(true);
    },
    deltaRatio: function deltaRatio(fps) {
      return _delta / (1e3 / (fps || 60));
    },
    wake: function wake() {
      if (_coreReady) {
        if (!_coreInitted && _windowExists()) {
          _win = _coreInitted = window;
          _doc = _win.document || {};
          _globals.gsap = gsap;
          (_win.gsapVersions || (_win.gsapVersions = [])).push(gsap.version);
          _install(_installScope || _win.GreenSockGlobals || !_win.gsap && _win || {});
          _registerPluginQueue.forEach(_createPlugin);
        }
        _raf = typeof requestAnimationFrame !== "undefined" && requestAnimationFrame;
        _id && _self.sleep();
        _req = _raf || function(f) {
          return setTimeout(f, _nextTime - _self.time * 1e3 + 1 | 0);
        };
        _tickerActive = 1;
        _tick(2);
      }
    },
    sleep: function sleep() {
      (_raf ? cancelAnimationFrame : clearTimeout)(_id);
      _tickerActive = 0;
      _req = _emptyFunc;
    },
    lagSmoothing: function lagSmoothing(threshold, adjustedLag) {
      _lagThreshold = threshold || Infinity;
      _adjustedLag = Math.min(adjustedLag || 33, _lagThreshold);
    },
    fps: function fps(_fps) {
      _gap = 1e3 / (_fps || 240);
      _nextTime = _self.time * 1e3 + _gap;
    },
    add: function add(callback, once, prioritize) {
      var func = once ? function(t, d, f, v) {
        callback(t, d, f, v);
        _self.remove(func);
      } : callback;
      _self.remove(callback);
      _listeners2[prioritize ? "unshift" : "push"](func);
      _wake();
      return func;
    },
    remove: function remove(callback, i) {
      ~(i = _listeners2.indexOf(callback)) && _listeners2.splice(i, 1) && _i >= i && _i--;
    },
    _listeners: _listeners2
  };
  return _self;
})();
var _wake = function _wake2() {
  return !_tickerActive && _ticker.wake();
};
var _easeMap = {};
var _customEaseExp = /^[\d.\-M][\d.\-,\s]/;
var _quotesExp = /["']/g;
var _parseObjectInString = function _parseObjectInString2(value2) {
  var obj = {}, split = value2.substr(1, value2.length - 3).split(":"), key4 = split[0], i = 1, l = split.length, index2, val, parsedVal;
  for (; i < l; i++) {
    val = split[i];
    index2 = i !== l - 1 ? val.lastIndexOf(",") : val.length;
    parsedVal = val.substr(0, index2);
    obj[key4] = isNaN(parsedVal) ? parsedVal.replace(_quotesExp, "").trim() : +parsedVal;
    key4 = val.substr(index2 + 1).trim();
  }
  return obj;
};
var _valueInParentheses = function _valueInParentheses2(value2) {
  var open2 = value2.indexOf("(") + 1, close = value2.indexOf(")"), nested = value2.indexOf("(", open2);
  return value2.substring(open2, ~nested && nested < close ? value2.indexOf(")", close + 1) : close);
};
var _configEaseFromString = function _configEaseFromString2(name) {
  var split = (name + "").split("("), ease2 = _easeMap[split[0]];
  return ease2 && split.length > 1 && ease2.config ? ease2.config.apply(null, ~name.indexOf("{") ? [_parseObjectInString(split[1])] : _valueInParentheses(name).split(",").map(_numericIfPossible)) : _easeMap._CE && _customEaseExp.test(name) ? _easeMap._CE("", name) : ease2;
};
var _invertEase = function _invertEase2(ease2) {
  return function(p) {
    return 1 - ease2(1 - p);
  };
};
var _propagateYoyoEase = function _propagateYoyoEase2(timeline2, isYoyo) {
  var child = timeline2._first, ease2;
  while (child) {
    if (child instanceof Timeline) {
      _propagateYoyoEase2(child, isYoyo);
    } else if (child.vars.yoyoEase && (!child._yoyo || !child._repeat) && child._yoyo !== isYoyo) {
      if (child.timeline) {
        _propagateYoyoEase2(child.timeline, isYoyo);
      } else {
        ease2 = child._ease;
        child._ease = child._yEase;
        child._yEase = ease2;
        child._yoyo = isYoyo;
      }
    }
    child = child._next;
  }
};
var _parseEase = function _parseEase2(ease2, defaultEase) {
  return !ease2 ? defaultEase : (_isFunction(ease2) ? ease2 : _easeMap[ease2] || _configEaseFromString(ease2)) || defaultEase;
};
var _insertEase = function _insertEase2(names, easeIn, easeOut, easeInOut) {
  if (easeOut === void 0) {
    easeOut = function easeOut2(p) {
      return 1 - easeIn(1 - p);
    };
  }
  if (easeInOut === void 0) {
    easeInOut = function easeInOut2(p) {
      return p < 0.5 ? easeIn(p * 2) / 2 : 1 - easeIn((1 - p) * 2) / 2;
    };
  }
  var ease2 = {
    easeIn,
    easeOut,
    easeInOut
  }, lowercaseName;
  _forEachName(names, function(name) {
    _easeMap[name] = _globals[name] = ease2;
    _easeMap[lowercaseName = name.toLowerCase()] = easeOut;
    for (var p in ease2) {
      _easeMap[lowercaseName + (p === "easeIn" ? ".in" : p === "easeOut" ? ".out" : ".inOut")] = _easeMap[name + "." + p] = ease2[p];
    }
  });
  return ease2;
};
var _easeInOutFromOut = function _easeInOutFromOut2(easeOut) {
  return function(p) {
    return p < 0.5 ? (1 - easeOut(1 - p * 2)) / 2 : 0.5 + easeOut((p - 0.5) * 2) / 2;
  };
};
var _configElastic = function _configElastic2(type, amplitude, period) {
  var p1 = amplitude >= 1 ? amplitude : 1, p2 = (period || (type ? 0.3 : 0.45)) / (amplitude < 1 ? amplitude : 1), p3 = p2 / _2PI * (Math.asin(1 / p1) || 0), easeOut = function easeOut2(p) {
    return p === 1 ? 1 : p1 * Math.pow(2, -10 * p) * _sin((p - p3) * p2) + 1;
  }, ease2 = type === "out" ? easeOut : type === "in" ? function(p) {
    return 1 - easeOut(1 - p);
  } : _easeInOutFromOut(easeOut);
  p2 = _2PI / p2;
  ease2.config = function(amplitude2, period2) {
    return _configElastic2(type, amplitude2, period2);
  };
  return ease2;
};
var _configBack = function _configBack2(type, overshoot) {
  if (overshoot === void 0) {
    overshoot = 1.70158;
  }
  var easeOut = function easeOut2(p) {
    return p ? --p * p * ((overshoot + 1) * p + overshoot) + 1 : 0;
  }, ease2 = type === "out" ? easeOut : type === "in" ? function(p) {
    return 1 - easeOut(1 - p);
  } : _easeInOutFromOut(easeOut);
  ease2.config = function(overshoot2) {
    return _configBack2(type, overshoot2);
  };
  return ease2;
};
_forEachName("Linear,Quad,Cubic,Quart,Quint,Strong", function(name, i) {
  var power2 = i < 5 ? i + 1 : i;
  _insertEase(name + ",Power" + (power2 - 1), i ? function(p) {
    return Math.pow(p, power2);
  } : function(p) {
    return p;
  }, function(p) {
    return 1 - Math.pow(1 - p, power2);
  }, function(p) {
    return p < 0.5 ? Math.pow(p * 2, power2) / 2 : 1 - Math.pow((1 - p) * 2, power2) / 2;
  });
});
_easeMap.Linear.easeNone = _easeMap.none = _easeMap.Linear.easeIn;
_insertEase("Elastic", _configElastic("in"), _configElastic("out"), _configElastic());
(function(n, c) {
  var n1 = 1 / c, n2 = 2 * n1, n3 = 2.5 * n1, easeOut = function easeOut2(p) {
    return p < n1 ? n * p * p : p < n2 ? n * Math.pow(p - 1.5 / c, 2) + 0.75 : p < n3 ? n * (p -= 2.25 / c) * p + 0.9375 : n * Math.pow(p - 2.625 / c, 2) + 0.984375;
  };
  _insertEase("Bounce", function(p) {
    return 1 - easeOut(1 - p);
  }, easeOut);
})(7.5625, 2.75);
_insertEase("Expo", function(p) {
  return Math.pow(2, 10 * (p - 1)) * p + p * p * p * p * p * p * (1 - p);
});
_insertEase("Circ", function(p) {
  return -(_sqrt(1 - p * p) - 1);
});
_insertEase("Sine", function(p) {
  return p === 1 ? 1 : -_cos(p * _HALF_PI) + 1;
});
_insertEase("Back", _configBack("in"), _configBack("out"), _configBack());
_easeMap.SteppedEase = _easeMap.steps = _globals.SteppedEase = {
  config: function config(steps, immediateStart) {
    if (steps === void 0) {
      steps = 1;
    }
    var p1 = 1 / steps, p2 = steps + (immediateStart ? 0 : 1), p3 = immediateStart ? 1 : 0, max = 1 - _tinyNum;
    return function(p) {
      return ((p2 * _clamp(0, max, p) | 0) + p3) * p1;
    };
  }
};
_defaults.ease = _easeMap["quad.out"];
_forEachName("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt", function(name) {
  return _callbackNames += name + "," + name + "Params,";
});
var GSCache = function GSCache2(target, harness) {
  this.id = _gsID++;
  target._gsap = this;
  this.target = target;
  this.harness = harness;
  this.get = harness ? harness.get : _getProperty;
  this.set = harness ? harness.getSetter : _getSetter;
};
var Animation = /* @__PURE__ */ (function() {
  function Animation2(vars) {
    this.vars = vars;
    this._delay = +vars.delay || 0;
    if (this._repeat = vars.repeat === Infinity ? -2 : vars.repeat || 0) {
      this._rDelay = vars.repeatDelay || 0;
      this._yoyo = !!vars.yoyo || !!vars.yoyoEase;
    }
    this._ts = 1;
    _setDuration(this, +vars.duration, 1, 1);
    this.data = vars.data;
    if (_context) {
      this._ctx = _context;
      _context.data.push(this);
    }
    _tickerActive || _ticker.wake();
  }
  var _proto = Animation2.prototype;
  _proto.delay = function delay(value2) {
    if (value2 || value2 === 0) {
      this.parent && this.parent.smoothChildTiming && this.startTime(this._start + value2 - this._delay);
      this._delay = value2;
      return this;
    }
    return this._delay;
  };
  _proto.duration = function duration(value2) {
    return arguments.length ? this.totalDuration(this._repeat > 0 ? value2 + (value2 + this._rDelay) * this._repeat : value2) : this.totalDuration() && this._dur;
  };
  _proto.totalDuration = function totalDuration(value2) {
    if (!arguments.length) {
      return this._tDur;
    }
    this._dirty = 0;
    return _setDuration(this, this._repeat < 0 ? value2 : (value2 - this._repeat * this._rDelay) / (this._repeat + 1));
  };
  _proto.totalTime = function totalTime(_totalTime, suppressEvents) {
    _wake();
    if (!arguments.length) {
      return this._tTime;
    }
    var parent = this._dp;
    if (parent && parent.smoothChildTiming && this._ts) {
      _alignPlayhead(this, _totalTime);
      !parent._dp || parent.parent || _postAddChecks(parent, this);
      while (parent && parent.parent) {
        if (parent.parent._time !== parent._start + (parent._ts >= 0 ? parent._tTime / parent._ts : (parent.totalDuration() - parent._tTime) / -parent._ts)) {
          parent.totalTime(parent._tTime, true);
        }
        parent = parent.parent;
      }
      if (!this.parent && this._dp.autoRemoveChildren && (this._ts > 0 && _totalTime < this._tDur || this._ts < 0 && _totalTime > 0 || !this._tDur && !_totalTime)) {
        _addToTimeline(this._dp, this, this._start - this._delay);
      }
    }
    if (this._tTime !== _totalTime || !this._dur && !suppressEvents || this._initted && Math.abs(this._zTime) === _tinyNum || !_totalTime && !this._initted && (this.add || this._ptLookup)) {
      this._ts || (this._pTime = _totalTime);
      _lazySafeRender(this, _totalTime, suppressEvents);
    }
    return this;
  };
  _proto.time = function time(value2, suppressEvents) {
    return arguments.length ? this.totalTime(Math.min(this.totalDuration(), value2 + _elapsedCycleDuration(this)) % (this._dur + this._rDelay) || (value2 ? this._dur : 0), suppressEvents) : this._time;
  };
  _proto.totalProgress = function totalProgress(value2, suppressEvents) {
    return arguments.length ? this.totalTime(this.totalDuration() * value2, suppressEvents) : this.totalDuration() ? Math.min(1, this._tTime / this._tDur) : this.rawTime() >= 0 && this._initted ? 1 : 0;
  };
  _proto.progress = function progress(value2, suppressEvents) {
    return arguments.length ? this.totalTime(this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - value2 : value2) + _elapsedCycleDuration(this), suppressEvents) : this.duration() ? Math.min(1, this._time / this._dur) : this.rawTime() > 0 ? 1 : 0;
  };
  _proto.iteration = function iteration(value2, suppressEvents) {
    var cycleDuration = this.duration() + this._rDelay;
    return arguments.length ? this.totalTime(this._time + (value2 - 1) * cycleDuration, suppressEvents) : this._repeat ? _animationCycle(this._tTime, cycleDuration) + 1 : 1;
  };
  _proto.timeScale = function timeScale(value2, suppressEvents) {
    if (!arguments.length) {
      return this._rts === -_tinyNum ? 0 : this._rts;
    }
    if (this._rts === value2) {
      return this;
    }
    var tTime = this.parent && this._ts ? _parentToChildTotalTime(this.parent._time, this) : this._tTime;
    this._rts = +value2 || 0;
    this._ts = this._ps || value2 === -_tinyNum ? 0 : this._rts;
    this.totalTime(_clamp(-Math.abs(this._delay), this.totalDuration(), tTime), suppressEvents !== false);
    _setEnd(this);
    return _recacheAncestors(this);
  };
  _proto.paused = function paused(value2) {
    if (!arguments.length) {
      return this._ps;
    }
    if (this._ps !== value2) {
      this._ps = value2;
      if (value2) {
        this._pTime = this._tTime || Math.max(-this._delay, this.rawTime());
        this._ts = this._act = 0;
      } else {
        _wake();
        this._ts = this._rts;
        this.totalTime(this.parent && !this.parent.smoothChildTiming ? this.rawTime() : this._tTime || this._pTime, this.progress() === 1 && Math.abs(this._zTime) !== _tinyNum && (this._tTime -= _tinyNum));
      }
    }
    return this;
  };
  _proto.startTime = function startTime(value2) {
    if (arguments.length) {
      this._start = value2;
      var parent = this.parent || this._dp;
      parent && (parent._sort || !this.parent) && _addToTimeline(parent, this, value2 - this._delay);
      return this;
    }
    return this._start;
  };
  _proto.endTime = function endTime(includeRepeats) {
    return this._start + (_isNotFalse(includeRepeats) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
  };
  _proto.rawTime = function rawTime(wrapRepeats) {
    var parent = this.parent || this._dp;
    return !parent ? this._tTime : wrapRepeats && (!this._ts || this._repeat && this._time && this.totalProgress() < 1) ? this._tTime % (this._dur + this._rDelay) : !this._ts ? this._tTime : _parentToChildTotalTime(parent.rawTime(wrapRepeats), this);
  };
  _proto.revert = function revert(config3) {
    if (config3 === void 0) {
      config3 = _revertConfig;
    }
    var prevIsReverting = _reverting;
    _reverting = config3;
    if (_isRevertWorthy(this)) {
      this.timeline && this.timeline.revert(config3);
      this.totalTime(-0.01, config3.suppressEvents);
    }
    this.data !== "nested" && config3.kill !== false && this.kill();
    _reverting = prevIsReverting;
    return this;
  };
  _proto.globalTime = function globalTime(rawTime) {
    var animation = this, time = arguments.length ? rawTime : animation.rawTime();
    while (animation) {
      time = animation._start + time / (Math.abs(animation._ts) || 1);
      animation = animation._dp;
    }
    return !this.parent && this._sat ? this._sat.globalTime(rawTime) : time;
  };
  _proto.repeat = function repeat(value2) {
    if (arguments.length) {
      this._repeat = value2 === Infinity ? -2 : value2;
      return _onUpdateTotalDuration(this);
    }
    return this._repeat === -2 ? Infinity : this._repeat;
  };
  _proto.repeatDelay = function repeatDelay(value2) {
    if (arguments.length) {
      var time = this._time;
      this._rDelay = value2;
      _onUpdateTotalDuration(this);
      return time ? this.time(time) : this;
    }
    return this._rDelay;
  };
  _proto.yoyo = function yoyo(value2) {
    if (arguments.length) {
      this._yoyo = value2;
      return this;
    }
    return this._yoyo;
  };
  _proto.seek = function seek2(position2, suppressEvents) {
    return this.totalTime(_parsePosition(this, position2), _isNotFalse(suppressEvents));
  };
  _proto.restart = function restart(includeDelay, suppressEvents) {
    this.play().totalTime(includeDelay ? -this._delay : 0, _isNotFalse(suppressEvents));
    this._dur || (this._zTime = -_tinyNum);
    return this;
  };
  _proto.play = function play2(from, suppressEvents) {
    from != null && this.seek(from, suppressEvents);
    return this.reversed(false).paused(false);
  };
  _proto.reverse = function reverse(from, suppressEvents) {
    from != null && this.seek(from || this.totalDuration(), suppressEvents);
    return this.reversed(true).paused(false);
  };
  _proto.pause = function pause(atTime, suppressEvents) {
    atTime != null && this.seek(atTime, suppressEvents);
    return this.paused(true);
  };
  _proto.resume = function resume2() {
    return this.paused(false);
  };
  _proto.reversed = function reversed(value2) {
    if (arguments.length) {
      !!value2 !== this.reversed() && this.timeScale(-this._rts || (value2 ? -_tinyNum : 0));
      return this;
    }
    return this._rts < 0;
  };
  _proto.invalidate = function invalidate() {
    this._initted = this._act = 0;
    this._zTime = -_tinyNum;
    return this;
  };
  _proto.isActive = function isActive() {
    var parent = this.parent || this._dp, start2 = this._start, rawTime;
    return !!(!parent || this._ts && this._initted && parent.isActive() && (rawTime = parent.rawTime(true)) >= start2 && rawTime < this.endTime(true) - _tinyNum);
  };
  _proto.eventCallback = function eventCallback(type, callback, params) {
    var vars = this.vars;
    if (arguments.length > 1) {
      if (!callback) {
        delete vars[type];
      } else {
        vars[type] = callback;
        params && (vars[type + "Params"] = params);
        type === "onUpdate" && (this._onUpdate = callback);
      }
      return this;
    }
    return vars[type];
  };
  _proto.then = function then(onFulfilled) {
    var self = this;
    return new Promise(function(resolve) {
      var f = _isFunction(onFulfilled) ? onFulfilled : _passThrough, _resolve = function _resolve2() {
        var _then = self.then;
        self.then = null;
        _isFunction(f) && (f = f(self)) && (f.then || f === self) && (self.then = _then);
        resolve(f);
        self.then = _then;
      };
      if (self._initted && self.totalProgress() === 1 && self._ts >= 0 || !self._tTime && self._ts < 0) {
        _resolve();
      } else {
        self._prom = _resolve;
      }
    });
  };
  _proto.kill = function kill() {
    _interrupt(this);
  };
  return Animation2;
})();
_setDefaults(Animation.prototype, {
  _time: 0,
  _start: 0,
  _end: 0,
  _tTime: 0,
  _tDur: 0,
  _dirty: 0,
  _repeat: 0,
  _yoyo: false,
  parent: null,
  _initted: false,
  _rDelay: 0,
  _ts: 1,
  _dp: 0,
  ratio: 0,
  _zTime: -_tinyNum,
  _prom: 0,
  _ps: false,
  _rts: 1
});
var Timeline = /* @__PURE__ */ (function(_Animation) {
  _inheritsLoose(Timeline2, _Animation);
  function Timeline2(vars, position2) {
    var _this;
    if (vars === void 0) {
      vars = {};
    }
    _this = _Animation.call(this, vars) || this;
    _this.labels = {};
    _this.smoothChildTiming = !!vars.smoothChildTiming;
    _this.autoRemoveChildren = !!vars.autoRemoveChildren;
    _this._sort = _isNotFalse(vars.sortChildren);
    _globalTimeline && _addToTimeline(vars.parent || _globalTimeline, _assertThisInitialized(_this), position2);
    vars.reversed && _this.reverse();
    vars.paused && _this.paused(true);
    vars.scrollTrigger && _scrollTrigger(_assertThisInitialized(_this), vars.scrollTrigger);
    return _this;
  }
  var _proto2 = Timeline2.prototype;
  _proto2.to = function to(targets, vars, position2) {
    _createTweenType(0, arguments, this);
    return this;
  };
  _proto2.from = function from(targets, vars, position2) {
    _createTweenType(1, arguments, this);
    return this;
  };
  _proto2.fromTo = function fromTo(targets, fromVars, toVars, position2) {
    _createTweenType(2, arguments, this);
    return this;
  };
  _proto2.set = function set(targets, vars, position2) {
    vars.duration = 0;
    vars.parent = this;
    _inheritDefaults(vars).repeatDelay || (vars.repeat = 0);
    vars.immediateRender = !!vars.immediateRender;
    new Tween(targets, vars, _parsePosition(this, position2), 1);
    return this;
  };
  _proto2.call = function call(callback, params, position2) {
    return _addToTimeline(this, Tween.delayedCall(0, callback, params), position2);
  };
  _proto2.staggerTo = function staggerTo(targets, duration, vars, stagger, position2, onCompleteAll, onCompleteAllParams) {
    vars.duration = duration;
    vars.stagger = vars.stagger || stagger;
    vars.onComplete = onCompleteAll;
    vars.onCompleteParams = onCompleteAllParams;
    vars.parent = this;
    new Tween(targets, vars, _parsePosition(this, position2));
    return this;
  };
  _proto2.staggerFrom = function staggerFrom(targets, duration, vars, stagger, position2, onCompleteAll, onCompleteAllParams) {
    vars.runBackwards = 1;
    _inheritDefaults(vars).immediateRender = _isNotFalse(vars.immediateRender);
    return this.staggerTo(targets, duration, vars, stagger, position2, onCompleteAll, onCompleteAllParams);
  };
  _proto2.staggerFromTo = function staggerFromTo(targets, duration, fromVars, toVars, stagger, position2, onCompleteAll, onCompleteAllParams) {
    toVars.startAt = fromVars;
    _inheritDefaults(toVars).immediateRender = _isNotFalse(toVars.immediateRender);
    return this.staggerTo(targets, duration, toVars, stagger, position2, onCompleteAll, onCompleteAllParams);
  };
  _proto2.render = function render4(totalTime, suppressEvents, force) {
    var prevTime = this._time, tDur = this._dirty ? this.totalDuration() : this._tDur, dur = this._dur, tTime = totalTime <= 0 ? 0 : _roundPrecise(totalTime), crossingStart = this._zTime < 0 !== totalTime < 0 && (this._initted || !dur), time, child, next, iteration, cycleDuration, prevPaused, pauseTween, timeScale, prevStart, prevIteration, yoyo, isYoyo;
    this !== _globalTimeline && tTime > tDur && totalTime >= 0 && (tTime = tDur);
    if (tTime !== this._tTime || force || crossingStart) {
      if (prevTime !== this._time && dur) {
        tTime += this._time - prevTime;
        totalTime += this._time - prevTime;
      }
      time = tTime;
      prevStart = this._start;
      timeScale = this._ts;
      prevPaused = !timeScale;
      if (crossingStart) {
        dur || (prevTime = this._zTime);
        (totalTime || !suppressEvents) && (this._zTime = totalTime);
      }
      if (this._repeat) {
        yoyo = this._yoyo;
        cycleDuration = dur + this._rDelay;
        if (this._repeat < -1 && totalTime < 0) {
          return this.totalTime(cycleDuration * 100 + totalTime, suppressEvents, force);
        }
        time = _roundPrecise(tTime % cycleDuration);
        if (tTime === tDur) {
          iteration = this._repeat;
          time = dur;
        } else {
          prevIteration = _roundPrecise(tTime / cycleDuration);
          iteration = ~~prevIteration;
          if (iteration && iteration === prevIteration) {
            time = dur;
            iteration--;
          }
          time > dur && (time = dur);
        }
        prevIteration = _animationCycle(this._tTime, cycleDuration);
        !prevTime && this._tTime && prevIteration !== iteration && this._tTime - prevIteration * cycleDuration - this._dur <= 0 && (prevIteration = iteration);
        if (yoyo && iteration & 1) {
          time = dur - time;
          isYoyo = 1;
        }
        if (iteration !== prevIteration && !this._lock) {
          var rewinding = yoyo && prevIteration & 1, doesWrap = rewinding === (yoyo && iteration & 1);
          iteration < prevIteration && (rewinding = !rewinding);
          prevTime = rewinding ? 0 : tTime % dur ? dur : tTime;
          this._lock = 1;
          this.render(prevTime || (isYoyo ? 0 : _roundPrecise(iteration * cycleDuration)), suppressEvents, !dur)._lock = 0;
          this._tTime = tTime;
          !suppressEvents && this.parent && _callback(this, "onRepeat");
          this.vars.repeatRefresh && !isYoyo && (this.invalidate()._lock = 1);
          if (prevTime && prevTime !== this._time || prevPaused !== !this._ts || this.vars.onRepeat && !this.parent && !this._act) {
            return this;
          }
          dur = this._dur;
          tDur = this._tDur;
          if (doesWrap) {
            this._lock = 2;
            prevTime = rewinding ? dur : -1e-4;
            this.render(prevTime, true);
            this.vars.repeatRefresh && !isYoyo && this.invalidate();
          }
          this._lock = 0;
          if (!this._ts && !prevPaused) {
            return this;
          }
          _propagateYoyoEase(this, isYoyo);
        }
      }
      if (this._hasPause && !this._forcing && this._lock < 2) {
        pauseTween = _findNextPauseTween(this, _roundPrecise(prevTime), _roundPrecise(time));
        if (pauseTween) {
          tTime -= time - (time = pauseTween._start);
        }
      }
      this._tTime = tTime;
      this._time = time;
      this._act = !timeScale;
      if (!this._initted) {
        this._onUpdate = this.vars.onUpdate;
        this._initted = 1;
        this._zTime = totalTime;
        prevTime = 0;
      }
      if (!prevTime && tTime && !suppressEvents && !prevIteration) {
        _callback(this, "onStart");
        if (this._tTime !== tTime) {
          return this;
        }
      }
      if (time >= prevTime && totalTime >= 0) {
        child = this._first;
        while (child) {
          next = child._next;
          if ((child._act || time >= child._start) && child._ts && pauseTween !== child) {
            if (child.parent !== this) {
              return this.render(totalTime, suppressEvents, force);
            }
            child.render(child._ts > 0 ? (time - child._start) * child._ts : (child._dirty ? child.totalDuration() : child._tDur) + (time - child._start) * child._ts, suppressEvents, force);
            if (time !== this._time || !this._ts && !prevPaused) {
              pauseTween = 0;
              next && (tTime += this._zTime = -_tinyNum);
              break;
            }
          }
          child = next;
        }
      } else {
        child = this._last;
        var adjustedTime = totalTime < 0 ? totalTime : time;
        while (child) {
          next = child._prev;
          if ((child._act || adjustedTime <= child._end) && child._ts && pauseTween !== child) {
            if (child.parent !== this) {
              return this.render(totalTime, suppressEvents, force);
            }
            child.render(child._ts > 0 ? (adjustedTime - child._start) * child._ts : (child._dirty ? child.totalDuration() : child._tDur) + (adjustedTime - child._start) * child._ts, suppressEvents, force || _reverting && _isRevertWorthy(child));
            if (time !== this._time || !this._ts && !prevPaused) {
              pauseTween = 0;
              next && (tTime += this._zTime = adjustedTime ? -_tinyNum : _tinyNum);
              break;
            }
          }
          child = next;
        }
      }
      if (pauseTween && !suppressEvents) {
        this.pause();
        pauseTween.render(time >= prevTime ? 0 : -_tinyNum)._zTime = time >= prevTime ? 1 : -1;
        if (this._ts) {
          this._start = prevStart;
          _setEnd(this);
          return this.render(totalTime, suppressEvents, force);
        }
      }
      this._onUpdate && !suppressEvents && _callback(this, "onUpdate", true);
      if (tTime === tDur && this._tTime >= this.totalDuration() || !tTime && prevTime) {
        if (prevStart === this._start || Math.abs(timeScale) !== Math.abs(this._ts)) {
          if (!this._lock) {
            (totalTime || !dur) && (tTime === tDur && this._ts > 0 || !tTime && this._ts < 0) && _removeFromParent(this, 1);
            if (!suppressEvents && !(totalTime < 0 && !prevTime) && (tTime || prevTime || !tDur)) {
              _callback(this, tTime === tDur && totalTime >= 0 ? "onComplete" : "onReverseComplete", true);
              this._prom && !(tTime < tDur && this.timeScale() > 0) && this._prom();
            }
          }
        }
      }
    }
    return this;
  };
  _proto2.add = function add(child, position2) {
    var _this2 = this;
    _isNumber(position2) || (position2 = _parsePosition(this, position2, child));
    if (!(child instanceof Animation)) {
      if (_isArray(child)) {
        child.forEach(function(obj) {
          return _this2.add(obj, position2);
        });
        return this;
      }
      if (_isString(child)) {
        return this.addLabel(child, position2);
      }
      if (_isFunction(child)) {
        child = Tween.delayedCall(0, child);
      } else {
        return this;
      }
    }
    return this !== child ? _addToTimeline(this, child, position2) : this;
  };
  _proto2.getChildren = function getChildren(nested, tweens, timelines, ignoreBeforeTime) {
    if (nested === void 0) {
      nested = true;
    }
    if (tweens === void 0) {
      tweens = true;
    }
    if (timelines === void 0) {
      timelines = true;
    }
    if (ignoreBeforeTime === void 0) {
      ignoreBeforeTime = -_bigNum;
    }
    var a = [], child = this._first;
    while (child) {
      if (child._start >= ignoreBeforeTime) {
        if (child instanceof Tween) {
          tweens && a.push(child);
        } else {
          timelines && a.push(child);
          nested && a.push.apply(a, child.getChildren(true, tweens, timelines));
        }
      }
      child = child._next;
    }
    return a;
  };
  _proto2.getById = function getById2(id) {
    var animations = this.getChildren(1, 1, 1), i = animations.length;
    while (i--) {
      if (animations[i].vars.id === id) {
        return animations[i];
      }
    }
  };
  _proto2.remove = function remove(child) {
    if (_isString(child)) {
      return this.removeLabel(child);
    }
    if (_isFunction(child)) {
      return this.killTweensOf(child);
    }
    child.parent === this && _removeLinkedListItem(this, child);
    if (child === this._recent) {
      this._recent = this._last;
    }
    return _uncache(this);
  };
  _proto2.totalTime = function totalTime(_totalTime2, suppressEvents) {
    if (!arguments.length) {
      return this._tTime;
    }
    this._forcing = 1;
    if (!this._dp && this._ts) {
      this._start = _roundPrecise(_ticker.time - (this._ts > 0 ? _totalTime2 / this._ts : (this.totalDuration() - _totalTime2) / -this._ts));
    }
    _Animation.prototype.totalTime.call(this, _totalTime2, suppressEvents);
    this._forcing = 0;
    return this;
  };
  _proto2.addLabel = function addLabel(label2, position2) {
    this.labels[label2] = _parsePosition(this, position2);
    return this;
  };
  _proto2.removeLabel = function removeLabel(label2) {
    delete this.labels[label2];
    return this;
  };
  _proto2.addPause = function addPause(position2, callback, params) {
    var t = Tween.delayedCall(0, callback || _emptyFunc, params);
    t.data = "isPause";
    this._hasPause = 1;
    return _addToTimeline(this, t, _parsePosition(this, position2));
  };
  _proto2.removePause = function removePause(position2) {
    var child = this._first;
    position2 = _parsePosition(this, position2);
    while (child) {
      if (child._start === position2 && child.data === "isPause") {
        _removeFromParent(child);
      }
      child = child._next;
    }
  };
  _proto2.killTweensOf = function killTweensOf(targets, props, onlyActive) {
    var tweens = this.getTweensOf(targets, onlyActive), i = tweens.length;
    while (i--) {
      _overwritingTween !== tweens[i] && tweens[i].kill(targets, props);
    }
    return this;
  };
  _proto2.getTweensOf = function getTweensOf2(targets, onlyActive) {
    var a = [], parsedTargets = toArray(targets), child = this._first, isGlobalTime = _isNumber(onlyActive), children;
    while (child) {
      if (child instanceof Tween) {
        if (_arrayContainsAny(child._targets, parsedTargets) && (isGlobalTime ? (!_overwritingTween || child._initted && child._ts) && child.globalTime(0) <= onlyActive && child.globalTime(child.totalDuration()) > onlyActive : !onlyActive || child.isActive())) {
          a.push(child);
        }
      } else if ((children = child.getTweensOf(parsedTargets, onlyActive)).length) {
        a.push.apply(a, children);
      }
      child = child._next;
    }
    return a;
  };
  _proto2.tweenTo = function tweenTo(position2, vars) {
    vars = vars || {};
    var tl = this, endTime = _parsePosition(tl, position2), _vars = vars, startAt = _vars.startAt, _onStart = _vars.onStart, onStartParams = _vars.onStartParams, immediateRender = _vars.immediateRender, initted, tween = Tween.to(tl, _setDefaults({
      ease: vars.ease || "none",
      lazy: false,
      immediateRender: false,
      time: endTime,
      overwrite: "auto",
      duration: vars.duration || Math.abs((endTime - (startAt && "time" in startAt ? startAt.time : tl._time)) / tl.timeScale()) || _tinyNum,
      onStart: function onStart() {
        tl.pause();
        if (!initted) {
          var duration = vars.duration || Math.abs((endTime - (startAt && "time" in startAt ? startAt.time : tl._time)) / tl.timeScale());
          tween._dur !== duration && _setDuration(tween, duration, 0, 1).render(tween._time, true, true);
          initted = 1;
        }
        _onStart && _onStart.apply(tween, onStartParams || []);
      }
    }, vars));
    return immediateRender ? tween.render(0) : tween;
  };
  _proto2.tweenFromTo = function tweenFromTo(fromPosition, toPosition, vars) {
    return this.tweenTo(toPosition, _setDefaults({
      startAt: {
        time: _parsePosition(this, fromPosition)
      }
    }, vars));
  };
  _proto2.recent = function recent2() {
    return this._recent;
  };
  _proto2.nextLabel = function nextLabel(afterTime) {
    if (afterTime === void 0) {
      afterTime = this._time;
    }
    return _getLabelInDirection(this, _parsePosition(this, afterTime));
  };
  _proto2.previousLabel = function previousLabel(beforeTime) {
    if (beforeTime === void 0) {
      beforeTime = this._time;
    }
    return _getLabelInDirection(this, _parsePosition(this, beforeTime), 1);
  };
  _proto2.currentLabel = function currentLabel(value2) {
    return arguments.length ? this.seek(value2, true) : this.previousLabel(this._time + _tinyNum);
  };
  _proto2.shiftChildren = function shiftChildren(amount, adjustLabels, ignoreBeforeTime) {
    if (ignoreBeforeTime === void 0) {
      ignoreBeforeTime = 0;
    }
    var child = this._first, labels = this.labels, p;
    while (child) {
      if (child._start >= ignoreBeforeTime) {
        child._start += amount;
        child._end += amount;
      }
      child = child._next;
    }
    if (adjustLabels) {
      for (p in labels) {
        if (labels[p] >= ignoreBeforeTime) {
          labels[p] += amount;
        }
      }
    }
    return _uncache(this);
  };
  _proto2.invalidate = function invalidate(soft) {
    var child = this._first;
    this._lock = 0;
    while (child) {
      child.invalidate(soft);
      child = child._next;
    }
    return _Animation.prototype.invalidate.call(this, soft);
  };
  _proto2.clear = function clear(includeLabels) {
    if (includeLabels === void 0) {
      includeLabels = true;
    }
    var child = this._first, next;
    while (child) {
      next = child._next;
      this.remove(child);
      child = next;
    }
    this._dp && (this._time = this._tTime = this._pTime = 0);
    includeLabels && (this.labels = {});
    return _uncache(this);
  };
  _proto2.totalDuration = function totalDuration(value2) {
    var max = 0, self = this, child = self._last, prevStart = _bigNum, prev, start2, parent;
    if (arguments.length) {
      return self.timeScale((self._repeat < 0 ? self.duration() : self.totalDuration()) / (self.reversed() ? -value2 : value2));
    }
    if (self._dirty) {
      parent = self.parent;
      while (child) {
        prev = child._prev;
        child._dirty && child.totalDuration();
        start2 = child._start;
        if (start2 > prevStart && self._sort && child._ts && !self._lock) {
          self._lock = 1;
          _addToTimeline(self, child, start2 - child._delay, 1)._lock = 0;
        } else {
          prevStart = start2;
        }
        if (start2 < 0 && child._ts) {
          max -= start2;
          if (!parent && !self._dp || parent && parent.smoothChildTiming) {
            self._start += start2 / self._ts;
            self._time -= start2;
            self._tTime -= start2;
          }
          self.shiftChildren(-start2, false, -Infinity);
          prevStart = 0;
        }
        child._end > max && child._ts && (max = child._end);
        child = prev;
      }
      _setDuration(self, self === _globalTimeline && self._time > max ? self._time : max, 1, 1);
      self._dirty = 0;
    }
    return self._tDur;
  };
  Timeline2.updateRoot = function updateRoot(time) {
    if (_globalTimeline._ts) {
      _lazySafeRender(_globalTimeline, _parentToChildTotalTime(time, _globalTimeline));
      _lastRenderedFrame = _ticker.frame;
    }
    if (_ticker.frame >= _nextGCFrame) {
      _nextGCFrame += _config.autoSleep || 120;
      var child = _globalTimeline._first;
      if (!child || !child._ts) {
        if (_config.autoSleep && _ticker._listeners.length < 2) {
          while (child && !child._ts) {
            child = child._next;
          }
          child || _ticker.sleep();
        }
      }
    }
  };
  return Timeline2;
})(Animation);
_setDefaults(Timeline.prototype, {
  _lock: 0,
  _hasPause: 0,
  _forcing: 0
});
var _addComplexStringPropTween = function _addComplexStringPropTween2(target, prop, start2, end, setter, stringFilter, funcParam) {
  var pt = new PropTween(this._pt, target, prop, 0, 1, _renderComplexString, null, setter), index2 = 0, matchIndex = 0, result, startNums, color, endNum, chunk, startNum, hasRandom, a;
  pt.b = start2;
  pt.e = end;
  start2 += "";
  end += "";
  if (hasRandom = ~end.indexOf("random(")) {
    end = _replaceRandom(end);
  }
  if (stringFilter) {
    a = [start2, end];
    stringFilter(a, target, prop);
    start2 = a[0];
    end = a[1];
  }
  startNums = start2.match(_complexStringNumExp) || [];
  while (result = _complexStringNumExp.exec(end)) {
    endNum = result[0];
    chunk = end.substring(index2, result.index);
    if (color) {
      color = (color + 1) % 5;
    } else if (chunk.substr(-5) === "rgba(") {
      color = 1;
    }
    if (endNum !== startNums[matchIndex++]) {
      startNum = parseFloat(startNums[matchIndex - 1]) || 0;
      pt._pt = {
        _next: pt._pt,
        p: chunk || matchIndex === 1 ? chunk : ",",
        //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
        s: startNum,
        c: endNum.charAt(1) === "=" ? _parseRelative(startNum, endNum) - startNum : parseFloat(endNum) - startNum,
        m: color && color < 4 ? Math.round : 0
      };
      index2 = _complexStringNumExp.lastIndex;
    }
  }
  pt.c = index2 < end.length ? end.substring(index2, end.length) : "";
  pt.fp = funcParam;
  if (_relExp.test(end) || hasRandom) {
    pt.e = 0;
  }
  this._pt = pt;
  return pt;
};
var _addPropTween = function _addPropTween2(target, prop, start2, end, index2, targets, modifier, stringFilter, funcParam, optional) {
  _isFunction(end) && (end = end(index2 || 0, target, targets));
  var currentValue = target[prop], parsedStart = start2 !== "get" ? start2 : !_isFunction(currentValue) ? currentValue : funcParam ? target[prop.indexOf("set") || !_isFunction(target["get" + prop.substr(3)]) ? prop : "get" + prop.substr(3)](funcParam) : target[prop](), setter = !_isFunction(currentValue) ? _setterPlain : funcParam ? _setterFuncWithParam : _setterFunc, pt;
  if (_isString(end)) {
    if (~end.indexOf("random(")) {
      end = _replaceRandom(end);
    }
    if (end.charAt(1) === "=") {
      pt = _parseRelative(parsedStart, end) + (getUnit(parsedStart) || 0);
      if (pt || pt === 0) {
        end = pt;
      }
    }
  }
  if (!optional || parsedStart !== end || _forceAllPropTweens) {
    if (!isNaN(parsedStart * end) && end !== "") {
      pt = new PropTween(this._pt, target, prop, +parsedStart || 0, end - (parsedStart || 0), typeof currentValue === "boolean" ? _renderBoolean : _renderPlain, 0, setter);
      funcParam && (pt.fp = funcParam);
      modifier && pt.modifier(modifier, this, target);
      return this._pt = pt;
    }
    !currentValue && !(prop in target) && _missingPlugin(prop, end);
    return _addComplexStringPropTween.call(this, target, prop, parsedStart, end, setter, stringFilter || _config.stringFilter, funcParam);
  }
};
var _processVars = function _processVars2(vars, index2, target, targets, tween) {
  _isFunction(vars) && (vars = _parseFuncOrString(vars, tween, index2, target, targets));
  if (!_isObject(vars) || vars.style && vars.nodeType || _isArray(vars) || _isTypedArray(vars)) {
    return _isString(vars) ? _parseFuncOrString(vars, tween, index2, target, targets) : vars;
  }
  var copy = {}, p;
  for (p in vars) {
    copy[p] = _parseFuncOrString(vars[p], tween, index2, target, targets);
  }
  return copy;
};
var _checkPlugin = function _checkPlugin2(property, vars, tween, index2, target, targets) {
  var plugin, pt, ptLookup, i;
  if (_plugins[property] && (plugin = new _plugins[property]()).init(target, plugin.rawVars ? vars[property] : _processVars(vars[property], index2, target, targets, tween), tween, index2, targets) !== false) {
    tween._pt = pt = new PropTween(tween._pt, target, property, 0, 1, plugin.render, plugin, 0, plugin.priority);
    if (tween !== _quickTween) {
      ptLookup = tween._ptLookup[tween._targets.indexOf(target)];
      i = plugin._props.length;
      while (i--) {
        ptLookup[plugin._props[i]] = pt;
      }
    }
  }
  return plugin;
};
var _overwritingTween;
var _forceAllPropTweens;
var _initTween = function _initTween2(tween, time, tTime) {
  var vars = tween.vars, ease2 = vars.ease, startAt = vars.startAt, immediateRender = vars.immediateRender, lazy = vars.lazy, onUpdate = vars.onUpdate, runBackwards = vars.runBackwards, yoyoEase = vars.yoyoEase, keyframes = vars.keyframes, autoRevert = vars.autoRevert, dur = tween._dur, prevStartAt = tween._startAt, targets = tween._targets, parent = tween.parent, fullTargets = parent && parent.data === "nested" ? parent.vars.targets : targets, autoOverwrite = tween._overwrite === "auto" && !_suppressOverwrites, tl = tween.timeline, cleanVars, i, p, pt, target, hasPriority, gsData, harness, plugin, ptLookup, index2, harnessVars, overwritten;
  tl && (!keyframes || !ease2) && (ease2 = "none");
  tween._ease = _parseEase(ease2, _defaults.ease);
  tween._yEase = yoyoEase ? _invertEase(_parseEase(yoyoEase === true ? ease2 : yoyoEase, _defaults.ease)) : 0;
  if (yoyoEase && tween._yoyo && !tween._repeat) {
    yoyoEase = tween._yEase;
    tween._yEase = tween._ease;
    tween._ease = yoyoEase;
  }
  tween._from = !tl && !!vars.runBackwards;
  if (!tl || keyframes && !vars.stagger) {
    harness = targets[0] ? _getCache(targets[0]).harness : 0;
    harnessVars = harness && vars[harness.prop];
    cleanVars = _copyExcluding(vars, _reservedProps);
    if (prevStartAt) {
      prevStartAt._zTime < 0 && prevStartAt.progress(1);
      time < 0 && runBackwards && immediateRender && !autoRevert ? prevStartAt.render(-1, true) : prevStartAt.revert(runBackwards && dur ? _revertConfigNoKill : _startAtRevertConfig);
      prevStartAt._lazy = 0;
    }
    if (startAt) {
      _removeFromParent(tween._startAt = Tween.set(targets, _setDefaults({
        data: "isStart",
        overwrite: false,
        parent,
        immediateRender: true,
        lazy: !prevStartAt && _isNotFalse(lazy),
        startAt: null,
        delay: 0,
        onUpdate: onUpdate && function() {
          return _callback(tween, "onUpdate");
        },
        stagger: 0
      }, startAt)));
      tween._startAt._dp = 0;
      tween._startAt._sat = tween;
      time < 0 && (_reverting || !immediateRender && !autoRevert) && tween._startAt.revert(_revertConfigNoKill);
      if (immediateRender) {
        if (dur && time <= 0 && tTime <= 0) {
          time && (tween._zTime = time);
          return;
        }
      }
    } else if (runBackwards && dur) {
      if (!prevStartAt) {
        time && (immediateRender = false);
        p = _setDefaults({
          overwrite: false,
          data: "isFromStart",
          //we tag the tween with as "isFromStart" so that if [inside a plugin] we need to only do something at the very END of a tween, we have a way of identifying this tween as merely the one that's setting the beginning values for a "from()" tween. For example, clearProps in CSSPlugin should only get applied at the very END of a tween and without this tag, from(...{height:100, clearProps:"height", delay:1}) would wipe the height at the beginning of the tween and after 1 second, it'd kick back in.
          lazy: immediateRender && !prevStartAt && _isNotFalse(lazy),
          immediateRender,
          //zero-duration tweens render immediately by default, but if we're not specifically instructed to render this tween immediately, we should skip this and merely _init() to record the starting values (rendering them immediately would push them to completion which is wasteful in that case - we'd have to render(-1) immediately after)
          stagger: 0,
          parent
          //ensures that nested tweens that had a stagger are handled properly, like gsap.from(".class", {y: gsap.utils.wrap([-100,100]), stagger: 0.5})
        }, cleanVars);
        harnessVars && (p[harness.prop] = harnessVars);
        _removeFromParent(tween._startAt = Tween.set(targets, p));
        tween._startAt._dp = 0;
        tween._startAt._sat = tween;
        time < 0 && (_reverting ? tween._startAt.revert(_revertConfigNoKill) : tween._startAt.render(-1, true));
        tween._zTime = time;
        if (!immediateRender) {
          _initTween2(tween._startAt, _tinyNum, _tinyNum);
        } else if (!time) {
          return;
        }
      }
    }
    tween._pt = tween._ptCache = 0;
    lazy = dur && _isNotFalse(lazy) || lazy && !dur;
    for (i = 0; i < targets.length; i++) {
      target = targets[i];
      gsData = target._gsap || _harness(targets)[i]._gsap;
      tween._ptLookup[i] = ptLookup = {};
      _lazyLookup[gsData.id] && _lazyTweens.length && _lazyRender();
      index2 = fullTargets === targets ? i : fullTargets.indexOf(target);
      if (harness && (plugin = new harness()).init(target, harnessVars || cleanVars, tween, index2, fullTargets) !== false) {
        tween._pt = pt = new PropTween(tween._pt, target, plugin.name, 0, 1, plugin.render, plugin, 0, plugin.priority);
        plugin._props.forEach(function(name) {
          ptLookup[name] = pt;
        });
        plugin.priority && (hasPriority = 1);
      }
      if (!harness || harnessVars) {
        for (p in cleanVars) {
          if (_plugins[p] && (plugin = _checkPlugin(p, cleanVars, tween, index2, target, fullTargets))) {
            plugin.priority && (hasPriority = 1);
          } else {
            ptLookup[p] = pt = _addPropTween.call(tween, target, p, "get", cleanVars[p], index2, fullTargets, 0, vars.stringFilter);
          }
        }
      }
      tween._op && tween._op[i] && tween.kill(target, tween._op[i]);
      if (autoOverwrite && tween._pt) {
        _overwritingTween = tween;
        _globalTimeline.killTweensOf(target, ptLookup, tween.globalTime(time));
        overwritten = !tween.parent;
        _overwritingTween = 0;
      }
      tween._pt && lazy && (_lazyLookup[gsData.id] = 1);
    }
    hasPriority && _sortPropTweensByPriority(tween);
    tween._onInit && tween._onInit(tween);
  }
  tween._onUpdate = onUpdate;
  tween._initted = (!tween._op || tween._pt) && !overwritten;
  keyframes && time <= 0 && tl.render(_bigNum, true, true);
};
var _updatePropTweens = function _updatePropTweens2(tween, property, value2, start2, startIsRelative, ratio, time, skipRecursion) {
  var ptCache = (tween._pt && tween._ptCache || (tween._ptCache = {}))[property], pt, rootPT, lookup2, i;
  if (!ptCache) {
    ptCache = tween._ptCache[property] = [];
    lookup2 = tween._ptLookup;
    i = tween._targets.length;
    while (i--) {
      pt = lookup2[i][property];
      if (pt && pt.d && pt.d._pt) {
        pt = pt.d._pt;
        while (pt && pt.p !== property && pt.fp !== property) {
          pt = pt._next;
        }
      }
      if (!pt) {
        _forceAllPropTweens = 1;
        tween.vars[property] = "+=0";
        _initTween(tween, time);
        _forceAllPropTweens = 0;
        return skipRecursion ? _warn(property + " not eligible for reset") : 1;
      }
      ptCache.push(pt);
    }
  }
  i = ptCache.length;
  while (i--) {
    rootPT = ptCache[i];
    pt = rootPT._pt || rootPT;
    pt.s = (start2 || start2 === 0) && !startIsRelative ? start2 : pt.s + (start2 || 0) + ratio * pt.c;
    pt.c = value2 - pt.s;
    rootPT.e && (rootPT.e = _round(value2) + getUnit(rootPT.e));
    rootPT.b && (rootPT.b = pt.s + getUnit(rootPT.b));
  }
};
var _addAliasesToVars = function _addAliasesToVars2(targets, vars) {
  var harness = targets[0] ? _getCache(targets[0]).harness : 0, propertyAliases = harness && harness.aliases, copy, p, i, aliases;
  if (!propertyAliases) {
    return vars;
  }
  copy = _merge({}, vars);
  for (p in propertyAliases) {
    if (p in copy) {
      aliases = propertyAliases[p].split(",");
      i = aliases.length;
      while (i--) {
        copy[aliases[i]] = copy[p];
      }
    }
  }
  return copy;
};
var _parseKeyframe = function _parseKeyframe2(prop, obj, allProps, easeEach) {
  var ease2 = obj.ease || easeEach || "power1.inOut", p, a;
  if (_isArray(obj)) {
    a = allProps[prop] || (allProps[prop] = []);
    obj.forEach(function(value2, i) {
      return a.push({
        t: i / (obj.length - 1) * 100,
        v: value2,
        e: ease2
      });
    });
  } else {
    for (p in obj) {
      a = allProps[p] || (allProps[p] = []);
      p === "ease" || a.push({
        t: parseFloat(prop),
        v: obj[p],
        e: ease2
      });
    }
  }
};
var _parseFuncOrString = function _parseFuncOrString2(value2, tween, i, target, targets) {
  return _isFunction(value2) ? value2.call(tween, i, target, targets) : _isString(value2) && ~value2.indexOf("random(") ? _replaceRandom(value2) : value2;
};
var _staggerTweenProps = _callbackNames + "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,autoRevert";
var _staggerPropsToSkip = {};
_forEachName(_staggerTweenProps + ",id,stagger,delay,duration,paused,scrollTrigger", function(name) {
  return _staggerPropsToSkip[name] = 1;
});
var Tween = /* @__PURE__ */ (function(_Animation2) {
  _inheritsLoose(Tween2, _Animation2);
  function Tween2(targets, vars, position2, skipInherit) {
    var _this3;
    if (typeof vars === "number") {
      position2.duration = vars;
      vars = position2;
      position2 = null;
    }
    _this3 = _Animation2.call(this, skipInherit ? vars : _inheritDefaults(vars)) || this;
    var _this3$vars = _this3.vars, duration = _this3$vars.duration, delay = _this3$vars.delay, immediateRender = _this3$vars.immediateRender, stagger = _this3$vars.stagger, overwrite = _this3$vars.overwrite, keyframes = _this3$vars.keyframes, defaults2 = _this3$vars.defaults, scrollTrigger = _this3$vars.scrollTrigger, yoyoEase = _this3$vars.yoyoEase, parent = vars.parent || _globalTimeline, parsedTargets = (_isArray(targets) || _isTypedArray(targets) ? _isNumber(targets[0]) : "length" in vars) ? [targets] : toArray(targets), tl, i, copy, l, p, curTarget, staggerFunc, staggerVarsToMerge;
    _this3._targets = parsedTargets.length ? _harness(parsedTargets) : _warn("GSAP target " + targets + " not found. https://gsap.com", !_config.nullTargetWarn) || [];
    _this3._ptLookup = [];
    _this3._overwrite = overwrite;
    if (keyframes || stagger || _isFuncOrString(duration) || _isFuncOrString(delay)) {
      vars = _this3.vars;
      tl = _this3.timeline = new Timeline({
        data: "nested",
        defaults: defaults2 || {},
        targets: parent && parent.data === "nested" ? parent.vars.targets : parsedTargets
      });
      tl.kill();
      tl.parent = tl._dp = _assertThisInitialized(_this3);
      tl._start = 0;
      if (stagger || _isFuncOrString(duration) || _isFuncOrString(delay)) {
        l = parsedTargets.length;
        staggerFunc = stagger && distribute(stagger);
        if (_isObject(stagger)) {
          for (p in stagger) {
            if (~_staggerTweenProps.indexOf(p)) {
              staggerVarsToMerge || (staggerVarsToMerge = {});
              staggerVarsToMerge[p] = stagger[p];
            }
          }
        }
        for (i = 0; i < l; i++) {
          copy = _copyExcluding(vars, _staggerPropsToSkip);
          copy.stagger = 0;
          yoyoEase && (copy.yoyoEase = yoyoEase);
          staggerVarsToMerge && _merge(copy, staggerVarsToMerge);
          curTarget = parsedTargets[i];
          copy.duration = +_parseFuncOrString(duration, _assertThisInitialized(_this3), i, curTarget, parsedTargets);
          copy.delay = (+_parseFuncOrString(delay, _assertThisInitialized(_this3), i, curTarget, parsedTargets) || 0) - _this3._delay;
          if (!stagger && l === 1 && copy.delay) {
            _this3._delay = delay = copy.delay;
            _this3._start += delay;
            copy.delay = 0;
          }
          tl.to(curTarget, copy, staggerFunc ? staggerFunc(i, curTarget, parsedTargets) : 0);
          tl._ease = _easeMap.none;
        }
        tl.duration() ? duration = delay = 0 : _this3.timeline = 0;
      } else if (keyframes) {
        _inheritDefaults(_setDefaults(tl.vars.defaults, {
          ease: "none"
        }));
        tl._ease = _parseEase(keyframes.ease || vars.ease || "none");
        var time = 0, a, kf, v;
        if (_isArray(keyframes)) {
          keyframes.forEach(function(frame) {
            return tl.to(parsedTargets, frame, ">");
          });
          tl.duration();
        } else {
          copy = {};
          for (p in keyframes) {
            p === "ease" || p === "easeEach" || _parseKeyframe(p, keyframes[p], copy, keyframes.easeEach);
          }
          for (p in copy) {
            a = copy[p].sort(function(a2, b) {
              return a2.t - b.t;
            });
            time = 0;
            for (i = 0; i < a.length; i++) {
              kf = a[i];
              v = {
                ease: kf.e,
                duration: (kf.t - (i ? a[i - 1].t : 0)) / 100 * duration
              };
              v[p] = kf.v;
              tl.to(parsedTargets, v, time);
              time += v.duration;
            }
          }
          tl.duration() < duration && tl.to({}, {
            duration: duration - tl.duration()
          });
        }
      }
      duration || _this3.duration(duration = tl.duration());
    } else {
      _this3.timeline = 0;
    }
    if (overwrite === true && !_suppressOverwrites) {
      _overwritingTween = _assertThisInitialized(_this3);
      _globalTimeline.killTweensOf(parsedTargets);
      _overwritingTween = 0;
    }
    _addToTimeline(parent, _assertThisInitialized(_this3), position2);
    vars.reversed && _this3.reverse();
    vars.paused && _this3.paused(true);
    if (immediateRender || !duration && !keyframes && _this3._start === _roundPrecise(parent._time) && _isNotFalse(immediateRender) && _hasNoPausedAncestors(_assertThisInitialized(_this3)) && parent.data !== "nested") {
      _this3._tTime = -_tinyNum;
      _this3.render(Math.max(0, -delay) || 0);
    }
    scrollTrigger && _scrollTrigger(_assertThisInitialized(_this3), scrollTrigger);
    return _this3;
  }
  var _proto3 = Tween2.prototype;
  _proto3.render = function render4(totalTime, suppressEvents, force) {
    var prevTime = this._time, tDur = this._tDur, dur = this._dur, isNegative = totalTime < 0, tTime = totalTime > tDur - _tinyNum && !isNegative ? tDur : totalTime < _tinyNum ? 0 : totalTime, time, pt, iteration, cycleDuration, prevIteration, isYoyo, ratio, timeline2, yoyoEase;
    if (!dur) {
      _renderZeroDurationTween(this, totalTime, suppressEvents, force);
    } else if (tTime !== this._tTime || !totalTime || force || !this._initted && this._tTime || this._startAt && this._zTime < 0 !== isNegative || this._lazy) {
      time = tTime;
      timeline2 = this.timeline;
      if (this._repeat) {
        cycleDuration = dur + this._rDelay;
        if (this._repeat < -1 && isNegative) {
          return this.totalTime(cycleDuration * 100 + totalTime, suppressEvents, force);
        }
        time = _roundPrecise(tTime % cycleDuration);
        if (tTime === tDur) {
          iteration = this._repeat;
          time = dur;
        } else {
          prevIteration = _roundPrecise(tTime / cycleDuration);
          iteration = ~~prevIteration;
          if (iteration && iteration === prevIteration) {
            time = dur;
            iteration--;
          } else if (time > dur) {
            time = dur;
          }
        }
        isYoyo = this._yoyo && iteration & 1;
        if (isYoyo) {
          yoyoEase = this._yEase;
          time = dur - time;
        }
        prevIteration = _animationCycle(this._tTime, cycleDuration);
        if (time === prevTime && !force && this._initted && iteration === prevIteration) {
          this._tTime = tTime;
          return this;
        }
        if (iteration !== prevIteration) {
          timeline2 && this._yEase && _propagateYoyoEase(timeline2, isYoyo);
          if (this.vars.repeatRefresh && !isYoyo && !this._lock && time !== cycleDuration && this._initted) {
            this._lock = force = 1;
            this.render(_roundPrecise(cycleDuration * iteration), true).invalidate()._lock = 0;
          }
        }
      }
      if (!this._initted) {
        if (_attemptInitTween(this, isNegative ? totalTime : time, force, suppressEvents, tTime)) {
          this._tTime = 0;
          return this;
        }
        if (prevTime !== this._time && !(force && this.vars.repeatRefresh && iteration !== prevIteration)) {
          return this;
        }
        if (dur !== this._dur) {
          return this.render(totalTime, suppressEvents, force);
        }
      }
      this._tTime = tTime;
      this._time = time;
      if (!this._act && this._ts) {
        this._act = 1;
        this._lazy = 0;
      }
      this.ratio = ratio = (yoyoEase || this._ease)(time / dur);
      if (this._from) {
        this.ratio = ratio = 1 - ratio;
      }
      if (!prevTime && tTime && !suppressEvents && !prevIteration) {
        _callback(this, "onStart");
        if (this._tTime !== tTime) {
          return this;
        }
      }
      pt = this._pt;
      while (pt) {
        pt.r(ratio, pt.d);
        pt = pt._next;
      }
      timeline2 && timeline2.render(totalTime < 0 ? totalTime : timeline2._dur * timeline2._ease(time / this._dur), suppressEvents, force) || this._startAt && (this._zTime = totalTime);
      if (this._onUpdate && !suppressEvents) {
        isNegative && _rewindStartAt(this, totalTime, suppressEvents, force);
        _callback(this, "onUpdate");
      }
      this._repeat && iteration !== prevIteration && this.vars.onRepeat && !suppressEvents && this.parent && _callback(this, "onRepeat");
      if ((tTime === this._tDur || !tTime) && this._tTime === tTime) {
        isNegative && !this._onUpdate && _rewindStartAt(this, totalTime, true, true);
        (totalTime || !dur) && (tTime === this._tDur && this._ts > 0 || !tTime && this._ts < 0) && _removeFromParent(this, 1);
        if (!suppressEvents && !(isNegative && !prevTime) && (tTime || prevTime || isYoyo)) {
          _callback(this, tTime === tDur ? "onComplete" : "onReverseComplete", true);
          this._prom && !(tTime < tDur && this.timeScale() > 0) && this._prom();
        }
      }
    }
    return this;
  };
  _proto3.targets = function targets() {
    return this._targets;
  };
  _proto3.invalidate = function invalidate(soft) {
    (!soft || !this.vars.runBackwards) && (this._startAt = 0);
    this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0;
    this._ptLookup = [];
    this.timeline && this.timeline.invalidate(soft);
    return _Animation2.prototype.invalidate.call(this, soft);
  };
  _proto3.resetTo = function resetTo(property, value2, start2, startIsRelative, skipRecursion) {
    _tickerActive || _ticker.wake();
    this._ts || this.play();
    var time = Math.min(this._dur, (this._dp._time - this._start) * this._ts), ratio;
    this._initted || _initTween(this, time);
    ratio = this._ease(time / this._dur);
    if (_updatePropTweens(this, property, value2, start2, startIsRelative, ratio, time, skipRecursion)) {
      return this.resetTo(property, value2, start2, startIsRelative, 1);
    }
    _alignPlayhead(this, 0);
    this.parent || _addLinkedListItem(this._dp, this, "_first", "_last", this._dp._sort ? "_start" : 0);
    return this.render(0);
  };
  _proto3.kill = function kill(targets, vars) {
    if (vars === void 0) {
      vars = "all";
    }
    if (!targets && (!vars || vars === "all")) {
      this._lazy = this._pt = 0;
      this.parent ? _interrupt(this) : this.scrollTrigger && this.scrollTrigger.kill(!!_reverting);
      return this;
    }
    if (this.timeline) {
      var tDur = this.timeline.totalDuration();
      this.timeline.killTweensOf(targets, vars, _overwritingTween && _overwritingTween.vars.overwrite !== true)._first || _interrupt(this);
      this.parent && tDur !== this.timeline.totalDuration() && _setDuration(this, this._dur * this.timeline._tDur / tDur, 0, 1);
      return this;
    }
    var parsedTargets = this._targets, killingTargets = targets ? toArray(targets) : parsedTargets, propTweenLookup = this._ptLookup, firstPT = this._pt, overwrittenProps, curLookup, curOverwriteProps, props, p, pt, i;
    if ((!vars || vars === "all") && _arraysMatch(parsedTargets, killingTargets)) {
      vars === "all" && (this._pt = 0);
      return _interrupt(this);
    }
    overwrittenProps = this._op = this._op || [];
    if (vars !== "all") {
      if (_isString(vars)) {
        p = {};
        _forEachName(vars, function(name) {
          return p[name] = 1;
        });
        vars = p;
      }
      vars = _addAliasesToVars(parsedTargets, vars);
    }
    i = parsedTargets.length;
    while (i--) {
      if (~killingTargets.indexOf(parsedTargets[i])) {
        curLookup = propTweenLookup[i];
        if (vars === "all") {
          overwrittenProps[i] = vars;
          props = curLookup;
          curOverwriteProps = {};
        } else {
          curOverwriteProps = overwrittenProps[i] = overwrittenProps[i] || {};
          props = vars;
        }
        for (p in props) {
          pt = curLookup && curLookup[p];
          if (pt) {
            if (!("kill" in pt.d) || pt.d.kill(p) === true) {
              _removeLinkedListItem(this, pt, "_pt");
            }
            delete curLookup[p];
          }
          if (curOverwriteProps !== "all") {
            curOverwriteProps[p] = 1;
          }
        }
      }
    }
    this._initted && !this._pt && firstPT && _interrupt(this);
    return this;
  };
  Tween2.to = function to(targets, vars) {
    return new Tween2(targets, vars, arguments[2]);
  };
  Tween2.from = function from(targets, vars) {
    return _createTweenType(1, arguments);
  };
  Tween2.delayedCall = function delayedCall(delay, callback, params, scope) {
    return new Tween2(callback, 0, {
      immediateRender: false,
      lazy: false,
      overwrite: false,
      delay,
      onComplete: callback,
      onReverseComplete: callback,
      onCompleteParams: params,
      onReverseCompleteParams: params,
      callbackScope: scope
    });
  };
  Tween2.fromTo = function fromTo(targets, fromVars, toVars) {
    return _createTweenType(2, arguments);
  };
  Tween2.set = function set(targets, vars) {
    vars.duration = 0;
    vars.repeatDelay || (vars.repeat = 0);
    return new Tween2(targets, vars);
  };
  Tween2.killTweensOf = function killTweensOf(targets, props, onlyActive) {
    return _globalTimeline.killTweensOf(targets, props, onlyActive);
  };
  return Tween2;
})(Animation);
_setDefaults(Tween.prototype, {
  _targets: [],
  _lazy: 0,
  _startAt: 0,
  _op: 0,
  _onInit: 0
});
_forEachName("staggerTo,staggerFrom,staggerFromTo", function(name) {
  Tween[name] = function() {
    var tl = new Timeline(), params = _slice.call(arguments, 0);
    params.splice(name === "staggerFromTo" ? 5 : 4, 0, 0);
    return tl[name].apply(tl, params);
  };
});
var _setterPlain = function _setterPlain2(target, property, value2) {
  return target[property] = value2;
};
var _setterFunc = function _setterFunc2(target, property, value2) {
  return target[property](value2);
};
var _setterFuncWithParam = function _setterFuncWithParam2(target, property, value2, data) {
  return target[property](data.fp, value2);
};
var _setterAttribute = function _setterAttribute2(target, property, value2) {
  return target.setAttribute(property, value2);
};
var _getSetter = function _getSetter2(target, property) {
  return _isFunction(target[property]) ? _setterFunc : _isUndefined(target[property]) && target.setAttribute ? _setterAttribute : _setterPlain;
};
var _renderPlain = function _renderPlain2(ratio, data) {
  return data.set(data.t, data.p, Math.round((data.s + data.c * ratio) * 1e6) / 1e6, data);
};
var _renderBoolean = function _renderBoolean2(ratio, data) {
  return data.set(data.t, data.p, !!(data.s + data.c * ratio), data);
};
var _renderComplexString = function _renderComplexString2(ratio, data) {
  var pt = data._pt, s = "";
  if (!ratio && data.b) {
    s = data.b;
  } else if (ratio === 1 && data.e) {
    s = data.e;
  } else {
    while (pt) {
      s = pt.p + (pt.m ? pt.m(pt.s + pt.c * ratio) : Math.round((pt.s + pt.c * ratio) * 1e4) / 1e4) + s;
      pt = pt._next;
    }
    s += data.c;
  }
  data.set(data.t, data.p, s, data);
};
var _renderPropTweens = function _renderPropTweens2(ratio, data) {
  var pt = data._pt;
  while (pt) {
    pt.r(ratio, pt.d);
    pt = pt._next;
  }
};
var _addPluginModifier = function _addPluginModifier2(modifier, tween, target, property) {
  var pt = this._pt, next;
  while (pt) {
    next = pt._next;
    pt.p === property && pt.modifier(modifier, tween, target);
    pt = next;
  }
};
var _killPropTweensOf = function _killPropTweensOf2(property) {
  var pt = this._pt, hasNonDependentRemaining, next;
  while (pt) {
    next = pt._next;
    if (pt.p === property && !pt.op || pt.op === property) {
      _removeLinkedListItem(this, pt, "_pt");
    } else if (!pt.dep) {
      hasNonDependentRemaining = 1;
    }
    pt = next;
  }
  return !hasNonDependentRemaining;
};
var _setterWithModifier = function _setterWithModifier2(target, property, value2, data) {
  data.mSet(target, property, data.m.call(data.tween, value2, data.mt), data);
};
var _sortPropTweensByPriority = function _sortPropTweensByPriority2(parent) {
  var pt = parent._pt, next, pt2, first, last;
  while (pt) {
    next = pt._next;
    pt2 = first;
    while (pt2 && pt2.pr > pt.pr) {
      pt2 = pt2._next;
    }
    if (pt._prev = pt2 ? pt2._prev : last) {
      pt._prev._next = pt;
    } else {
      first = pt;
    }
    if (pt._next = pt2) {
      pt2._prev = pt;
    } else {
      last = pt;
    }
    pt = next;
  }
  parent._pt = first;
};
var PropTween = /* @__PURE__ */ (function() {
  function PropTween2(next, target, prop, start2, change2, renderer, data, setter, priority) {
    this.t = target;
    this.s = start2;
    this.c = change2;
    this.p = prop;
    this.r = renderer || _renderPlain;
    this.d = data || this;
    this.set = setter || _setterPlain;
    this.pr = priority || 0;
    this._next = next;
    if (next) {
      next._prev = this;
    }
  }
  var _proto4 = PropTween2.prototype;
  _proto4.modifier = function modifier(func, tween, target) {
    this.mSet = this.mSet || this.set;
    this.set = _setterWithModifier;
    this.m = func;
    this.mt = target;
    this.tween = tween;
  };
  return PropTween2;
})();
_forEachName(_callbackNames + "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger", function(name) {
  return _reservedProps[name] = 1;
});
_globals.TweenMax = _globals.TweenLite = Tween;
_globals.TimelineLite = _globals.TimelineMax = Timeline;
_globalTimeline = new Timeline({
  sortChildren: false,
  defaults: _defaults,
  autoRemoveChildren: true,
  id: "root",
  smoothChildTiming: true
});
_config.stringFilter = _colorStringFilter;
var _media = [];
var _listeners = {};
var _emptyArray = [];
var _lastMediaTime = 0;
var _contextID = 0;
var _dispatch = function _dispatch2(type) {
  return (_listeners[type] || _emptyArray).map(function(f) {
    return f();
  });
};
var _onMediaChange = function _onMediaChange2() {
  var time = Date.now(), matches = [];
  if (time - _lastMediaTime > 2) {
    _dispatch("matchMediaInit");
    _media.forEach(function(c) {
      var queries = c.queries, conditions = c.conditions, match, p, anyMatch, toggled;
      for (p in queries) {
        match = _win.matchMedia(queries[p]).matches;
        match && (anyMatch = 1);
        if (match !== conditions[p]) {
          conditions[p] = match;
          toggled = 1;
        }
      }
      if (toggled) {
        c.revert();
        anyMatch && matches.push(c);
      }
    });
    _dispatch("matchMediaRevert");
    matches.forEach(function(c) {
      return c.onMatch(c, function(func) {
        return c.add(null, func);
      });
    });
    _lastMediaTime = time;
    _dispatch("matchMedia");
  }
};
var Context = /* @__PURE__ */ (function() {
  function Context2(func, scope) {
    this.selector = scope && selector(scope);
    this.data = [];
    this._r = [];
    this.isReverted = false;
    this.id = _contextID++;
    func && this.add(func);
  }
  var _proto5 = Context2.prototype;
  _proto5.add = function add(name, func, scope) {
    if (_isFunction(name)) {
      scope = func;
      func = name;
      name = _isFunction;
    }
    var self = this, f = function f2() {
      var prev = _context, prevSelector = self.selector, result;
      prev && prev !== self && prev.data.push(self);
      scope && (self.selector = selector(scope));
      _context = self;
      result = func.apply(self, arguments);
      _isFunction(result) && self._r.push(result);
      _context = prev;
      self.selector = prevSelector;
      self.isReverted = false;
      return result;
    };
    self.last = f;
    return name === _isFunction ? f(self, function(func2) {
      return self.add(null, func2);
    }) : name ? self[name] = f : f;
  };
  _proto5.ignore = function ignore(func) {
    var prev = _context;
    _context = null;
    func(this);
    _context = prev;
  };
  _proto5.getTweens = function getTweens() {
    var a = [];
    this.data.forEach(function(e) {
      return e instanceof Context2 ? a.push.apply(a, e.getTweens()) : e instanceof Tween && !(e.parent && e.parent.data === "nested") && a.push(e);
    });
    return a;
  };
  _proto5.clear = function clear() {
    this._r.length = this.data.length = 0;
  };
  _proto5.kill = function kill(revert, matchMedia3) {
    var _this4 = this;
    if (revert) {
      (function() {
        var tweens = _this4.getTweens(), i2 = _this4.data.length, t;
        while (i2--) {
          t = _this4.data[i2];
          if (t.data === "isFlip") {
            t.revert();
            t.getChildren(true, true, false).forEach(function(tween) {
              return tweens.splice(tweens.indexOf(tween), 1);
            });
          }
        }
        tweens.map(function(t2) {
          return {
            g: t2._dur || t2._delay || t2._sat && !t2._sat.vars.immediateRender ? t2.globalTime(0) : -Infinity,
            t: t2
          };
        }).sort(function(a, b) {
          return b.g - a.g || -Infinity;
        }).forEach(function(o) {
          return o.t.revert(revert);
        });
        i2 = _this4.data.length;
        while (i2--) {
          t = _this4.data[i2];
          if (t instanceof Timeline) {
            if (t.data !== "nested") {
              t.scrollTrigger && t.scrollTrigger.revert();
              t.kill();
            }
          } else {
            !(t instanceof Tween) && t.revert && t.revert(revert);
          }
        }
        _this4._r.forEach(function(f) {
          return f(revert, _this4);
        });
        _this4.isReverted = true;
      })();
    } else {
      this.data.forEach(function(e) {
        return e.kill && e.kill();
      });
    }
    this.clear();
    if (matchMedia3) {
      var i = _media.length;
      while (i--) {
        _media[i].id === this.id && _media.splice(i, 1);
      }
    }
  };
  _proto5.revert = function revert(config3) {
    this.kill(config3 || {});
  };
  return Context2;
})();
var MatchMedia = /* @__PURE__ */ (function() {
  function MatchMedia2(scope) {
    this.contexts = [];
    this.scope = scope;
    _context && _context.data.push(this);
  }
  var _proto6 = MatchMedia2.prototype;
  _proto6.add = function add(conditions, func, scope) {
    _isObject(conditions) || (conditions = {
      matches: conditions
    });
    var context3 = new Context(0, scope || this.scope), cond = context3.conditions = {}, mq, p, active;
    _context && !context3.selector && (context3.selector = _context.selector);
    this.contexts.push(context3);
    func = context3.add("onMatch", func);
    context3.queries = conditions;
    for (p in conditions) {
      if (p === "all") {
        active = 1;
      } else {
        mq = _win.matchMedia(conditions[p]);
        if (mq) {
          _media.indexOf(context3) < 0 && _media.push(context3);
          (cond[p] = mq.matches) && (active = 1);
          mq.addListener ? mq.addListener(_onMediaChange) : mq.addEventListener("change", _onMediaChange);
        }
      }
    }
    active && func(context3, function(f) {
      return context3.add(null, f);
    });
    return this;
  };
  _proto6.revert = function revert(config3) {
    this.kill(config3 || {});
  };
  _proto6.kill = function kill(revert) {
    this.contexts.forEach(function(c) {
      return c.kill(revert, true);
    });
  };
  return MatchMedia2;
})();
var _gsap = {
  registerPlugin: function registerPlugin() {
    for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
      args[_key2] = arguments[_key2];
    }
    args.forEach(function(config3) {
      return _createPlugin(config3);
    });
  },
  timeline: function timeline(vars) {
    return new Timeline(vars);
  },
  getTweensOf: function getTweensOf(targets, onlyActive) {
    return _globalTimeline.getTweensOf(targets, onlyActive);
  },
  getProperty: function getProperty(target, property, unit, uncache) {
    _isString(target) && (target = toArray(target)[0]);
    var getter = _getCache(target || {}).get, format2 = unit ? _passThrough : _numericIfPossible;
    unit === "native" && (unit = "");
    return !target ? target : !property ? function(property2, unit2, uncache2) {
      return format2((_plugins[property2] && _plugins[property2].get || getter)(target, property2, unit2, uncache2));
    } : format2((_plugins[property] && _plugins[property].get || getter)(target, property, unit, uncache));
  },
  quickSetter: function quickSetter(target, property, unit) {
    target = toArray(target);
    if (target.length > 1) {
      var setters = target.map(function(t) {
        return gsap.quickSetter(t, property, unit);
      }), l = setters.length;
      return function(value2) {
        var i = l;
        while (i--) {
          setters[i](value2);
        }
      };
    }
    target = target[0] || {};
    var Plugin = _plugins[property], cache = _getCache(target), p = cache.harness && (cache.harness.aliases || {})[property] || property, setter = Plugin ? function(value2) {
      var p2 = new Plugin();
      _quickTween._pt = 0;
      p2.init(target, unit ? value2 + unit : value2, _quickTween, 0, [target]);
      p2.render(1, p2);
      _quickTween._pt && _renderPropTweens(1, _quickTween);
    } : cache.set(target, p);
    return Plugin ? setter : function(value2) {
      return setter(target, p, unit ? value2 + unit : value2, cache, 1);
    };
  },
  quickTo: function quickTo(target, property, vars) {
    var _setDefaults22;
    var tween = gsap.to(target, _setDefaults((_setDefaults22 = {}, _setDefaults22[property] = "+=0.1", _setDefaults22.paused = true, _setDefaults22.stagger = 0, _setDefaults22), vars || {})), func = function func2(value2, start2, startIsRelative) {
      return tween.resetTo(property, value2, start2, startIsRelative);
    };
    func.tween = tween;
    return func;
  },
  isTweening: function isTweening(targets) {
    return _globalTimeline.getTweensOf(targets, true).length > 0;
  },
  defaults: function defaults(value2) {
    value2 && value2.ease && (value2.ease = _parseEase(value2.ease, _defaults.ease));
    return _mergeDeep(_defaults, value2 || {});
  },
  config: function config2(value2) {
    return _mergeDeep(_config, value2 || {});
  },
  registerEffect: function registerEffect(_ref3) {
    var name = _ref3.name, effect = _ref3.effect, plugins = _ref3.plugins, defaults2 = _ref3.defaults, extendTimeline = _ref3.extendTimeline;
    (plugins || "").split(",").forEach(function(pluginName) {
      return pluginName && !_plugins[pluginName] && !_globals[pluginName] && _warn(name + " effect requires " + pluginName + " plugin.");
    });
    _effects[name] = function(targets, vars, tl) {
      return effect(toArray(targets), _setDefaults(vars || {}, defaults2), tl);
    };
    if (extendTimeline) {
      Timeline.prototype[name] = function(targets, vars, position2) {
        return this.add(_effects[name](targets, _isObject(vars) ? vars : (position2 = vars) && {}, this), position2);
      };
    }
  },
  registerEase: function registerEase(name, ease2) {
    _easeMap[name] = _parseEase(ease2);
  },
  parseEase: function parseEase(ease2, defaultEase) {
    return arguments.length ? _parseEase(ease2, defaultEase) : _easeMap;
  },
  getById: function getById(id) {
    return _globalTimeline.getById(id);
  },
  exportRoot: function exportRoot(vars, includeDelayedCalls) {
    if (vars === void 0) {
      vars = {};
    }
    var tl = new Timeline(vars), child, next;
    tl.smoothChildTiming = _isNotFalse(vars.smoothChildTiming);
    _globalTimeline.remove(tl);
    tl._dp = 0;
    tl._time = tl._tTime = _globalTimeline._time;
    child = _globalTimeline._first;
    while (child) {
      next = child._next;
      if (includeDelayedCalls || !(!child._dur && child instanceof Tween && child.vars.onComplete === child._targets[0])) {
        _addToTimeline(tl, child, child._start - child._delay);
      }
      child = next;
    }
    _addToTimeline(_globalTimeline, tl, 0);
    return tl;
  },
  context: function context(func, scope) {
    return func ? new Context(func, scope) : _context;
  },
  matchMedia: function matchMedia2(scope) {
    return new MatchMedia(scope);
  },
  matchMediaRefresh: function matchMediaRefresh() {
    return _media.forEach(function(c) {
      var cond = c.conditions, found, p;
      for (p in cond) {
        if (cond[p]) {
          cond[p] = false;
          found = 1;
        }
      }
      found && c.revert();
    }) || _onMediaChange();
  },
  addEventListener: function addEventListener(type, callback) {
    var a = _listeners[type] || (_listeners[type] = []);
    ~a.indexOf(callback) || a.push(callback);
  },
  removeEventListener: function removeEventListener(type, callback) {
    var a = _listeners[type], i = a && a.indexOf(callback);
    i >= 0 && a.splice(i, 1);
  },
  utils: {
    wrap,
    wrapYoyo,
    distribute,
    random,
    snap,
    normalize,
    getUnit,
    clamp,
    splitColor,
    toArray,
    selector,
    mapRange,
    pipe,
    unitize,
    interpolate,
    shuffle
  },
  install: _install,
  effects: _effects,
  ticker: _ticker,
  updateRoot: Timeline.updateRoot,
  plugins: _plugins,
  globalTimeline: _globalTimeline,
  core: {
    PropTween,
    globals: _addGlobal,
    Tween,
    Timeline,
    Animation,
    getCache: _getCache,
    _removeLinkedListItem,
    reverting: function reverting() {
      return _reverting;
    },
    context: function context2(toAdd) {
      if (toAdd && _context) {
        _context.data.push(toAdd);
        toAdd._ctx = _context;
      }
      return _context;
    },
    suppressOverwrites: function suppressOverwrites(value2) {
      return _suppressOverwrites = value2;
    }
  }
};
_forEachName("to,from,fromTo,delayedCall,set,killTweensOf", function(name) {
  return _gsap[name] = Tween[name];
});
_ticker.add(Timeline.updateRoot);
_quickTween = _gsap.to({}, {
  duration: 0
});
var _getPluginPropTween = function _getPluginPropTween2(plugin, prop) {
  var pt = plugin._pt;
  while (pt && pt.p !== prop && pt.op !== prop && pt.fp !== prop) {
    pt = pt._next;
  }
  return pt;
};
var _addModifiers = function _addModifiers2(tween, modifiers) {
  var targets = tween._targets, p, i, pt;
  for (p in modifiers) {
    i = targets.length;
    while (i--) {
      pt = tween._ptLookup[i][p];
      if (pt && (pt = pt.d)) {
        if (pt._pt) {
          pt = _getPluginPropTween(pt, p);
        }
        pt && pt.modifier && pt.modifier(modifiers[p], tween, targets[i], p);
      }
    }
  }
};
var _buildModifierPlugin = function _buildModifierPlugin2(name, modifier) {
  return {
    name,
    headless: 1,
    rawVars: 1,
    //don't pre-process function-based values or "random()" strings.
    init: function init5(target, vars, tween) {
      tween._onInit = function(tween2) {
        var temp, p;
        if (_isString(vars)) {
          temp = {};
          _forEachName(vars, function(name2) {
            return temp[name2] = 1;
          });
          vars = temp;
        }
        if (modifier) {
          temp = {};
          for (p in vars) {
            temp[p] = modifier(vars[p]);
          }
          vars = temp;
        }
        _addModifiers(tween2, vars);
      };
    }
  };
};
var gsap = _gsap.registerPlugin({
  name: "attr",
  init: function init(target, vars, tween, index2, targets) {
    var p, pt, v;
    this.tween = tween;
    for (p in vars) {
      v = target.getAttribute(p) || "";
      pt = this.add(target, "setAttribute", (v || 0) + "", vars[p], index2, targets, 0, 0, p);
      pt.op = p;
      pt.b = v;
      this._props.push(p);
    }
  },
  render: function render(ratio, data) {
    var pt = data._pt;
    while (pt) {
      _reverting ? pt.set(pt.t, pt.p, pt.b, pt) : pt.r(ratio, pt.d);
      pt = pt._next;
    }
  }
}, {
  name: "endArray",
  headless: 1,
  init: function init2(target, value2) {
    var i = value2.length;
    while (i--) {
      this.add(target, i, target[i] || 0, value2[i], 0, 0, 0, 0, 0, 1);
    }
  }
}, _buildModifierPlugin("roundProps", _roundModifier), _buildModifierPlugin("modifiers"), _buildModifierPlugin("snap", snap)) || _gsap;
Tween.version = Timeline.version = gsap.version = "3.13.0";
_coreReady = 1;
_windowExists() && _wake();
var Power0 = _easeMap.Power0;
var Power1 = _easeMap.Power1;
var Power2 = _easeMap.Power2;
var Power3 = _easeMap.Power3;
var Power4 = _easeMap.Power4;
var Linear = _easeMap.Linear;
var Quad = _easeMap.Quad;
var Cubic = _easeMap.Cubic;
var Quart = _easeMap.Quart;
var Quint = _easeMap.Quint;
var Strong = _easeMap.Strong;
var Elastic = _easeMap.Elastic;
var Back = _easeMap.Back;
var SteppedEase = _easeMap.SteppedEase;
var Bounce = _easeMap.Bounce;
var Sine = _easeMap.Sine;
var Expo = _easeMap.Expo;
var Circ = _easeMap.Circ;

// node_modules/gsap/CSSPlugin.js
var _win2;
var _doc2;
var _docElement;
var _pluginInitted;
var _tempDiv;
var _tempDivStyler;
var _recentSetterPlugin;
var _reverting2;
var _windowExists3 = function _windowExists4() {
  return typeof window !== "undefined";
};
var _transformProps = {};
var _RAD2DEG = 180 / Math.PI;
var _DEG2RAD = Math.PI / 180;
var _atan2 = Math.atan2;
var _bigNum2 = 1e8;
var _capsExp = /([A-Z])/g;
var _horizontalExp = /(left|right|width|margin|padding|x)/i;
var _complexExp = /[\s,\(]\S/;
var _propertyAliases = {
  autoAlpha: "opacity,visibility",
  scale: "scaleX,scaleY",
  alpha: "opacity"
};
var _renderCSSProp = function _renderCSSProp2(ratio, data) {
  return data.set(data.t, data.p, Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u, data);
};
var _renderPropWithEnd = function _renderPropWithEnd2(ratio, data) {
  return data.set(data.t, data.p, ratio === 1 ? data.e : Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u, data);
};
var _renderCSSPropWithBeginning = function _renderCSSPropWithBeginning2(ratio, data) {
  return data.set(data.t, data.p, ratio ? Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u : data.b, data);
};
var _renderRoundedCSSProp = function _renderRoundedCSSProp2(ratio, data) {
  var value2 = data.s + data.c * ratio;
  data.set(data.t, data.p, ~~(value2 + (value2 < 0 ? -0.5 : 0.5)) + data.u, data);
};
var _renderNonTweeningValue = function _renderNonTweeningValue2(ratio, data) {
  return data.set(data.t, data.p, ratio ? data.e : data.b, data);
};
var _renderNonTweeningValueOnlyAtEnd = function _renderNonTweeningValueOnlyAtEnd2(ratio, data) {
  return data.set(data.t, data.p, ratio !== 1 ? data.b : data.e, data);
};
var _setterCSSStyle = function _setterCSSStyle2(target, property, value2) {
  return target.style[property] = value2;
};
var _setterCSSProp = function _setterCSSProp2(target, property, value2) {
  return target.style.setProperty(property, value2);
};
var _setterTransform = function _setterTransform2(target, property, value2) {
  return target._gsap[property] = value2;
};
var _setterScale = function _setterScale2(target, property, value2) {
  return target._gsap.scaleX = target._gsap.scaleY = value2;
};
var _setterScaleWithRender = function _setterScaleWithRender2(target, property, value2, data, ratio) {
  var cache = target._gsap;
  cache.scaleX = cache.scaleY = value2;
  cache.renderTransform(ratio, cache);
};
var _setterTransformWithRender = function _setterTransformWithRender2(target, property, value2, data, ratio) {
  var cache = target._gsap;
  cache[property] = value2;
  cache.renderTransform(ratio, cache);
};
var _transformProp = "transform";
var _transformOriginProp = _transformProp + "Origin";
var _saveStyle = function _saveStyle2(property, isNotCSS) {
  var _this = this;
  var target = this.target, style = target.style, cache = target._gsap;
  if (property in _transformProps && style) {
    this.tfm = this.tfm || {};
    if (property !== "transform") {
      property = _propertyAliases[property] || property;
      ~property.indexOf(",") ? property.split(",").forEach(function(a) {
        return _this.tfm[a] = _get(target, a);
      }) : this.tfm[property] = cache.x ? cache[property] : _get(target, property);
      property === _transformOriginProp && (this.tfm.zOrigin = cache.zOrigin);
    } else {
      return _propertyAliases.transform.split(",").forEach(function(p) {
        return _saveStyle2.call(_this, p, isNotCSS);
      });
    }
    if (this.props.indexOf(_transformProp) >= 0) {
      return;
    }
    if (cache.svg) {
      this.svgo = target.getAttribute("data-svg-origin");
      this.props.push(_transformOriginProp, isNotCSS, "");
    }
    property = _transformProp;
  }
  (style || isNotCSS) && this.props.push(property, isNotCSS, style[property]);
};
var _removeIndependentTransforms = function _removeIndependentTransforms2(style) {
  if (style.translate) {
    style.removeProperty("translate");
    style.removeProperty("scale");
    style.removeProperty("rotate");
  }
};
var _revertStyle = function _revertStyle2() {
  var props = this.props, target = this.target, style = target.style, cache = target._gsap, i, p;
  for (i = 0; i < props.length; i += 3) {
    if (!props[i + 1]) {
      props[i + 2] ? style[props[i]] = props[i + 2] : style.removeProperty(props[i].substr(0, 2) === "--" ? props[i] : props[i].replace(_capsExp, "-$1").toLowerCase());
    } else if (props[i + 1] === 2) {
      target[props[i]](props[i + 2]);
    } else {
      target[props[i]] = props[i + 2];
    }
  }
  if (this.tfm) {
    for (p in this.tfm) {
      cache[p] = this.tfm[p];
    }
    if (cache.svg) {
      cache.renderTransform();
      target.setAttribute("data-svg-origin", this.svgo || "");
    }
    i = _reverting2();
    if ((!i || !i.isStart) && !style[_transformProp]) {
      _removeIndependentTransforms(style);
      if (cache.zOrigin && style[_transformOriginProp]) {
        style[_transformOriginProp] += " " + cache.zOrigin + "px";
        cache.zOrigin = 0;
        cache.renderTransform();
      }
      cache.uncache = 1;
    }
  }
};
var _getStyleSaver = function _getStyleSaver2(target, properties) {
  var saver = {
    target,
    props: [],
    revert: _revertStyle,
    save: _saveStyle
  };
  target._gsap || gsap.core.getCache(target);
  properties && target.style && target.nodeType && properties.split(",").forEach(function(p) {
    return saver.save(p);
  });
  return saver;
};
var _supports3D;
var _createElement = function _createElement2(type, ns) {
  var e = _doc2.createElementNS ? _doc2.createElementNS((ns || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"), type) : _doc2.createElement(type);
  return e && e.style ? e : _doc2.createElement(type);
};
var _getComputedProperty = function _getComputedProperty2(target, property, skipPrefixFallback) {
  var cs = getComputedStyle(target);
  return cs[property] || cs.getPropertyValue(property.replace(_capsExp, "-$1").toLowerCase()) || cs.getPropertyValue(property) || !skipPrefixFallback && _getComputedProperty2(target, _checkPropPrefix(property) || property, 1) || "";
};
var _prefixes = "O,Moz,ms,Ms,Webkit".split(",");
var _checkPropPrefix = function _checkPropPrefix2(property, element, preferPrefix) {
  var e = element || _tempDiv, s = e.style, i = 5;
  if (property in s && !preferPrefix) {
    return property;
  }
  property = property.charAt(0).toUpperCase() + property.substr(1);
  while (i-- && !(_prefixes[i] + property in s)) {
  }
  return i < 0 ? null : (i === 3 ? "ms" : i >= 0 ? _prefixes[i] : "") + property;
};
var _initCore = function _initCore2() {
  if (_windowExists3() && window.document) {
    _win2 = window;
    _doc2 = _win2.document;
    _docElement = _doc2.documentElement;
    _tempDiv = _createElement("div") || {
      style: {}
    };
    _tempDivStyler = _createElement("div");
    _transformProp = _checkPropPrefix(_transformProp);
    _transformOriginProp = _transformProp + "Origin";
    _tempDiv.style.cssText = "border-width:0;line-height:0;position:absolute;padding:0";
    _supports3D = !!_checkPropPrefix("perspective");
    _reverting2 = gsap.core.reverting;
    _pluginInitted = 1;
  }
};
var _getReparentedCloneBBox = function _getReparentedCloneBBox2(target) {
  var owner2 = target.ownerSVGElement, svg = _createElement("svg", owner2 && owner2.getAttribute("xmlns") || "http://www.w3.org/2000/svg"), clone = target.cloneNode(true), bbox;
  clone.style.display = "block";
  svg.appendChild(clone);
  _docElement.appendChild(svg);
  try {
    bbox = clone.getBBox();
  } catch (e) {
  }
  svg.removeChild(clone);
  _docElement.removeChild(svg);
  return bbox;
};
var _getAttributeFallbacks = function _getAttributeFallbacks2(target, attributesArray) {
  var i = attributesArray.length;
  while (i--) {
    if (target.hasAttribute(attributesArray[i])) {
      return target.getAttribute(attributesArray[i]);
    }
  }
};
var _getBBox = function _getBBox2(target) {
  var bounds, cloned;
  try {
    bounds = target.getBBox();
  } catch (error) {
    bounds = _getReparentedCloneBBox(target);
    cloned = 1;
  }
  bounds && (bounds.width || bounds.height) || cloned || (bounds = _getReparentedCloneBBox(target));
  return bounds && !bounds.width && !bounds.x && !bounds.y ? {
    x: +_getAttributeFallbacks(target, ["x", "cx", "x1"]) || 0,
    y: +_getAttributeFallbacks(target, ["y", "cy", "y1"]) || 0,
    width: 0,
    height: 0
  } : bounds;
};
var _isSVG = function _isSVG2(e) {
  return !!(e.getCTM && (!e.parentNode || e.ownerSVGElement) && _getBBox(e));
};
var _removeProperty = function _removeProperty2(target, property) {
  if (property) {
    var style = target.style, first2Chars;
    if (property in _transformProps && property !== _transformOriginProp) {
      property = _transformProp;
    }
    if (style.removeProperty) {
      first2Chars = property.substr(0, 2);
      if (first2Chars === "ms" || property.substr(0, 6) === "webkit") {
        property = "-" + property;
      }
      style.removeProperty(first2Chars === "--" ? property : property.replace(_capsExp, "-$1").toLowerCase());
    } else {
      style.removeAttribute(property);
    }
  }
};
var _addNonTweeningPT = function _addNonTweeningPT2(plugin, target, property, beginning, end, onlySetAtEnd) {
  var pt = new PropTween(plugin._pt, target, property, 0, 1, onlySetAtEnd ? _renderNonTweeningValueOnlyAtEnd : _renderNonTweeningValue);
  plugin._pt = pt;
  pt.b = beginning;
  pt.e = end;
  plugin._props.push(property);
  return pt;
};
var _nonConvertibleUnits = {
  deg: 1,
  rad: 1,
  turn: 1
};
var _nonStandardLayouts = {
  grid: 1,
  flex: 1
};
var _convertToUnit = function _convertToUnit2(target, property, value2, unit) {
  var curValue = parseFloat(value2) || 0, curUnit = (value2 + "").trim().substr((curValue + "").length) || "px", style = _tempDiv.style, horizontal = _horizontalExp.test(property), isRootSVG = target.tagName.toLowerCase() === "svg", measureProperty = (isRootSVG ? "client" : "offset") + (horizontal ? "Width" : "Height"), amount = 100, toPixels = unit === "px", toPercent = unit === "%", px, parent, cache, isSVG;
  if (unit === curUnit || !curValue || _nonConvertibleUnits[unit] || _nonConvertibleUnits[curUnit]) {
    return curValue;
  }
  curUnit !== "px" && !toPixels && (curValue = _convertToUnit2(target, property, value2, "px"));
  isSVG = target.getCTM && _isSVG(target);
  if ((toPercent || curUnit === "%") && (_transformProps[property] || ~property.indexOf("adius"))) {
    px = isSVG ? target.getBBox()[horizontal ? "width" : "height"] : target[measureProperty];
    return _round(toPercent ? curValue / px * amount : curValue / 100 * px);
  }
  style[horizontal ? "width" : "height"] = amount + (toPixels ? curUnit : unit);
  parent = unit !== "rem" && ~property.indexOf("adius") || unit === "em" && target.appendChild && !isRootSVG ? target : target.parentNode;
  if (isSVG) {
    parent = (target.ownerSVGElement || {}).parentNode;
  }
  if (!parent || parent === _doc2 || !parent.appendChild) {
    parent = _doc2.body;
  }
  cache = parent._gsap;
  if (cache && toPercent && cache.width && horizontal && cache.time === _ticker.time && !cache.uncache) {
    return _round(curValue / cache.width * amount);
  } else {
    if (toPercent && (property === "height" || property === "width")) {
      var v = target.style[property];
      target.style[property] = amount + unit;
      px = target[measureProperty];
      v ? target.style[property] = v : _removeProperty(target, property);
    } else {
      (toPercent || curUnit === "%") && !_nonStandardLayouts[_getComputedProperty(parent, "display")] && (style.position = _getComputedProperty(target, "position"));
      parent === target && (style.position = "static");
      parent.appendChild(_tempDiv);
      px = _tempDiv[measureProperty];
      parent.removeChild(_tempDiv);
      style.position = "absolute";
    }
    if (horizontal && toPercent) {
      cache = _getCache(parent);
      cache.time = _ticker.time;
      cache.width = parent[measureProperty];
    }
  }
  return _round(toPixels ? px * curValue / amount : px && curValue ? amount / px * curValue : 0);
};
var _get = function _get2(target, property, unit, uncache) {
  var value2;
  _pluginInitted || _initCore();
  if (property in _propertyAliases && property !== "transform") {
    property = _propertyAliases[property];
    if (~property.indexOf(",")) {
      property = property.split(",")[0];
    }
  }
  if (_transformProps[property] && property !== "transform") {
    value2 = _parseTransform(target, uncache);
    value2 = property !== "transformOrigin" ? value2[property] : value2.svg ? value2.origin : _firstTwoOnly(_getComputedProperty(target, _transformOriginProp)) + " " + value2.zOrigin + "px";
  } else {
    value2 = target.style[property];
    if (!value2 || value2 === "auto" || uncache || ~(value2 + "").indexOf("calc(")) {
      value2 = _specialProps[property] && _specialProps[property](target, property, unit) || _getComputedProperty(target, property) || _getProperty(target, property) || (property === "opacity" ? 1 : 0);
    }
  }
  return unit && !~(value2 + "").trim().indexOf(" ") ? _convertToUnit(target, property, value2, unit) + unit : value2;
};
var _tweenComplexCSSString = function _tweenComplexCSSString2(target, prop, start2, end) {
  if (!start2 || start2 === "none") {
    var p = _checkPropPrefix(prop, target, 1), s = p && _getComputedProperty(target, p, 1);
    if (s && s !== start2) {
      prop = p;
      start2 = s;
    } else if (prop === "borderColor") {
      start2 = _getComputedProperty(target, "borderTopColor");
    }
  }
  var pt = new PropTween(this._pt, target.style, prop, 0, 1, _renderComplexString), index2 = 0, matchIndex = 0, a, result, startValues, startNum, color, startValue, endValue, endNum, chunk, endUnit, startUnit, endValues;
  pt.b = start2;
  pt.e = end;
  start2 += "";
  end += "";
  if (end.substring(0, 6) === "var(--") {
    end = _getComputedProperty(target, end.substring(4, end.indexOf(")")));
  }
  if (end === "auto") {
    startValue = target.style[prop];
    target.style[prop] = end;
    end = _getComputedProperty(target, prop) || end;
    startValue ? target.style[prop] = startValue : _removeProperty(target, prop);
  }
  a = [start2, end];
  _colorStringFilter(a);
  start2 = a[0];
  end = a[1];
  startValues = start2.match(_numWithUnitExp) || [];
  endValues = end.match(_numWithUnitExp) || [];
  if (endValues.length) {
    while (result = _numWithUnitExp.exec(end)) {
      endValue = result[0];
      chunk = end.substring(index2, result.index);
      if (color) {
        color = (color + 1) % 5;
      } else if (chunk.substr(-5) === "rgba(" || chunk.substr(-5) === "hsla(") {
        color = 1;
      }
      if (endValue !== (startValue = startValues[matchIndex++] || "")) {
        startNum = parseFloat(startValue) || 0;
        startUnit = startValue.substr((startNum + "").length);
        endValue.charAt(1) === "=" && (endValue = _parseRelative(startNum, endValue) + startUnit);
        endNum = parseFloat(endValue);
        endUnit = endValue.substr((endNum + "").length);
        index2 = _numWithUnitExp.lastIndex - endUnit.length;
        if (!endUnit) {
          endUnit = endUnit || _config.units[prop] || startUnit;
          if (index2 === end.length) {
            end += endUnit;
            pt.e += endUnit;
          }
        }
        if (startUnit !== endUnit) {
          startNum = _convertToUnit(target, prop, startValue, endUnit) || 0;
        }
        pt._pt = {
          _next: pt._pt,
          p: chunk || matchIndex === 1 ? chunk : ",",
          //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
          s: startNum,
          c: endNum - startNum,
          m: color && color < 4 || prop === "zIndex" ? Math.round : 0
        };
      }
    }
    pt.c = index2 < end.length ? end.substring(index2, end.length) : "";
  } else {
    pt.r = prop === "display" && end === "none" ? _renderNonTweeningValueOnlyAtEnd : _renderNonTweeningValue;
  }
  _relExp.test(end) && (pt.e = 0);
  this._pt = pt;
  return pt;
};
var _keywordToPercent = {
  top: "0%",
  bottom: "100%",
  left: "0%",
  right: "100%",
  center: "50%"
};
var _convertKeywordsToPercentages = function _convertKeywordsToPercentages2(value2) {
  var split = value2.split(" "), x = split[0], y = split[1] || "50%";
  if (x === "top" || x === "bottom" || y === "left" || y === "right") {
    value2 = x;
    x = y;
    y = value2;
  }
  split[0] = _keywordToPercent[x] || x;
  split[1] = _keywordToPercent[y] || y;
  return split.join(" ");
};
var _renderClearProps = function _renderClearProps2(ratio, data) {
  if (data.tween && data.tween._time === data.tween._dur) {
    var target = data.t, style = target.style, props = data.u, cache = target._gsap, prop, clearTransforms, i;
    if (props === "all" || props === true) {
      style.cssText = "";
      clearTransforms = 1;
    } else {
      props = props.split(",");
      i = props.length;
      while (--i > -1) {
        prop = props[i];
        if (_transformProps[prop]) {
          clearTransforms = 1;
          prop = prop === "transformOrigin" ? _transformOriginProp : _transformProp;
        }
        _removeProperty(target, prop);
      }
    }
    if (clearTransforms) {
      _removeProperty(target, _transformProp);
      if (cache) {
        cache.svg && target.removeAttribute("transform");
        style.scale = style.rotate = style.translate = "none";
        _parseTransform(target, 1);
        cache.uncache = 1;
        _removeIndependentTransforms(style);
      }
    }
  }
};
var _specialProps = {
  clearProps: function clearProps(plugin, target, property, endValue, tween) {
    if (tween.data !== "isFromStart") {
      var pt = plugin._pt = new PropTween(plugin._pt, target, property, 0, 0, _renderClearProps);
      pt.u = endValue;
      pt.pr = -10;
      pt.tween = tween;
      plugin._props.push(property);
      return 1;
    }
  }
  /* className feature (about 0.4kb gzipped).
  , className(plugin, target, property, endValue, tween) {
  	let _renderClassName = (ratio, data) => {
  			data.css.render(ratio, data.css);
  			if (!ratio || ratio === 1) {
  				let inline = data.rmv,
  					target = data.t,
  					p;
  				target.setAttribute("class", ratio ? data.e : data.b);
  				for (p in inline) {
  					_removeProperty(target, p);
  				}
  			}
  		},
  		_getAllStyles = (target) => {
  			let styles = {},
  				computed = getComputedStyle(target),
  				p;
  			for (p in computed) {
  				if (isNaN(p) && p !== "cssText" && p !== "length") {
  					styles[p] = computed[p];
  				}
  			}
  			_setDefaults(styles, _parseTransform(target, 1));
  			return styles;
  		},
  		startClassList = target.getAttribute("class"),
  		style = target.style,
  		cssText = style.cssText,
  		cache = target._gsap,
  		classPT = cache.classPT,
  		inlineToRemoveAtEnd = {},
  		data = {t:target, plugin:plugin, rmv:inlineToRemoveAtEnd, b:startClassList, e:(endValue.charAt(1) !== "=") ? endValue : startClassList.replace(new RegExp("(?:\\s|^)" + endValue.substr(2) + "(?![\\w-])"), "") + ((endValue.charAt(0) === "+") ? " " + endValue.substr(2) : "")},
  		changingVars = {},
  		startVars = _getAllStyles(target),
  		transformRelated = /(transform|perspective)/i,
  		endVars, p;
  	if (classPT) {
  		classPT.r(1, classPT.d);
  		_removeLinkedListItem(classPT.d.plugin, classPT, "_pt");
  	}
  	target.setAttribute("class", data.e);
  	endVars = _getAllStyles(target, true);
  	target.setAttribute("class", startClassList);
  	for (p in endVars) {
  		if (endVars[p] !== startVars[p] && !transformRelated.test(p)) {
  			changingVars[p] = endVars[p];
  			if (!style[p] && style[p] !== "0") {
  				inlineToRemoveAtEnd[p] = 1;
  			}
  		}
  	}
  	cache.classPT = plugin._pt = new PropTween(plugin._pt, target, "className", 0, 0, _renderClassName, data, 0, -11);
  	if (style.cssText !== cssText) { //only apply if things change. Otherwise, in cases like a background-image that's pulled dynamically, it could cause a refresh. See https://gsap.com/forums/topic/20368-possible-gsap-bug-switching-classnames-in-chrome/.
  		style.cssText = cssText; //we recorded cssText before we swapped classes and ran _getAllStyles() because in cases when a className tween is overwritten, we remove all the related tweening properties from that class change (otherwise class-specific stuff can't override properties we've directly set on the target's style object due to specificity).
  	}
  	_parseTransform(target, true); //to clear the caching of transforms
  	data.css = new gsap.plugins.css();
  	data.css.init(target, changingVars, tween);
  	plugin._props.push(...data.css._props);
  	return 1;
  }
  */
};
var _identity2DMatrix = [1, 0, 0, 1, 0, 0];
var _rotationalProperties = {};
var _isNullTransform = function _isNullTransform2(value2) {
  return value2 === "matrix(1, 0, 0, 1, 0, 0)" || value2 === "none" || !value2;
};
var _getComputedTransformMatrixAsArray = function _getComputedTransformMatrixAsArray2(target) {
  var matrixString = _getComputedProperty(target, _transformProp);
  return _isNullTransform(matrixString) ? _identity2DMatrix : matrixString.substr(7).match(_numExp).map(_round);
};
var _getMatrix = function _getMatrix2(target, force2D) {
  var cache = target._gsap || _getCache(target), style = target.style, matrix = _getComputedTransformMatrixAsArray(target), parent, nextSibling, temp, addedToDOM;
  if (cache.svg && target.getAttribute("transform")) {
    temp = target.transform.baseVal.consolidate().matrix;
    matrix = [temp.a, temp.b, temp.c, temp.d, temp.e, temp.f];
    return matrix.join(",") === "1,0,0,1,0,0" ? _identity2DMatrix : matrix;
  } else if (matrix === _identity2DMatrix && !target.offsetParent && target !== _docElement && !cache.svg) {
    temp = style.display;
    style.display = "block";
    parent = target.parentNode;
    if (!parent || !target.offsetParent && !target.getBoundingClientRect().width) {
      addedToDOM = 1;
      nextSibling = target.nextElementSibling;
      _docElement.appendChild(target);
    }
    matrix = _getComputedTransformMatrixAsArray(target);
    temp ? style.display = temp : _removeProperty(target, "display");
    if (addedToDOM) {
      nextSibling ? parent.insertBefore(target, nextSibling) : parent ? parent.appendChild(target) : _docElement.removeChild(target);
    }
  }
  return force2D && matrix.length > 6 ? [matrix[0], matrix[1], matrix[4], matrix[5], matrix[12], matrix[13]] : matrix;
};
var _applySVGOrigin = function _applySVGOrigin2(target, origin, originIsAbsolute, smooth, matrixArray, pluginToAddPropTweensTo) {
  var cache = target._gsap, matrix = matrixArray || _getMatrix(target, true), xOriginOld = cache.xOrigin || 0, yOriginOld = cache.yOrigin || 0, xOffsetOld = cache.xOffset || 0, yOffsetOld = cache.yOffset || 0, a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3], tx = matrix[4], ty = matrix[5], originSplit = origin.split(" "), xOrigin = parseFloat(originSplit[0]) || 0, yOrigin = parseFloat(originSplit[1]) || 0, bounds, determinant, x, y;
  if (!originIsAbsolute) {
    bounds = _getBBox(target);
    xOrigin = bounds.x + (~originSplit[0].indexOf("%") ? xOrigin / 100 * bounds.width : xOrigin);
    yOrigin = bounds.y + (~(originSplit[1] || originSplit[0]).indexOf("%") ? yOrigin / 100 * bounds.height : yOrigin);
  } else if (matrix !== _identity2DMatrix && (determinant = a * d - b * c)) {
    x = xOrigin * (d / determinant) + yOrigin * (-c / determinant) + (c * ty - d * tx) / determinant;
    y = xOrigin * (-b / determinant) + yOrigin * (a / determinant) - (a * ty - b * tx) / determinant;
    xOrigin = x;
    yOrigin = y;
  }
  if (smooth || smooth !== false && cache.smooth) {
    tx = xOrigin - xOriginOld;
    ty = yOrigin - yOriginOld;
    cache.xOffset = xOffsetOld + (tx * a + ty * c) - tx;
    cache.yOffset = yOffsetOld + (tx * b + ty * d) - ty;
  } else {
    cache.xOffset = cache.yOffset = 0;
  }
  cache.xOrigin = xOrigin;
  cache.yOrigin = yOrigin;
  cache.smooth = !!smooth;
  cache.origin = origin;
  cache.originIsAbsolute = !!originIsAbsolute;
  target.style[_transformOriginProp] = "0px 0px";
  if (pluginToAddPropTweensTo) {
    _addNonTweeningPT(pluginToAddPropTweensTo, cache, "xOrigin", xOriginOld, xOrigin);
    _addNonTweeningPT(pluginToAddPropTweensTo, cache, "yOrigin", yOriginOld, yOrigin);
    _addNonTweeningPT(pluginToAddPropTweensTo, cache, "xOffset", xOffsetOld, cache.xOffset);
    _addNonTweeningPT(pluginToAddPropTweensTo, cache, "yOffset", yOffsetOld, cache.yOffset);
  }
  target.setAttribute("data-svg-origin", xOrigin + " " + yOrigin);
};
var _parseTransform = function _parseTransform2(target, uncache) {
  var cache = target._gsap || new GSCache(target);
  if ("x" in cache && !uncache && !cache.uncache) {
    return cache;
  }
  var style = target.style, invertedScaleX = cache.scaleX < 0, px = "px", deg = "deg", cs = getComputedStyle(target), origin = _getComputedProperty(target, _transformOriginProp) || "0", x, y, z, scaleX, scaleY, rotation, rotationX, rotationY, skewX, skewY, perspective, xOrigin, yOrigin, matrix, angle, cos, sin, a, b, c, d, a12, a22, t1, t2, t3, a13, a23, a33, a42, a43, a32;
  x = y = z = rotation = rotationX = rotationY = skewX = skewY = perspective = 0;
  scaleX = scaleY = 1;
  cache.svg = !!(target.getCTM && _isSVG(target));
  if (cs.translate) {
    if (cs.translate !== "none" || cs.scale !== "none" || cs.rotate !== "none") {
      style[_transformProp] = (cs.translate !== "none" ? "translate3d(" + (cs.translate + " 0 0").split(" ").slice(0, 3).join(", ") + ") " : "") + (cs.rotate !== "none" ? "rotate(" + cs.rotate + ") " : "") + (cs.scale !== "none" ? "scale(" + cs.scale.split(" ").join(",") + ") " : "") + (cs[_transformProp] !== "none" ? cs[_transformProp] : "");
    }
    style.scale = style.rotate = style.translate = "none";
  }
  matrix = _getMatrix(target, cache.svg);
  if (cache.svg) {
    if (cache.uncache) {
      t2 = target.getBBox();
      origin = cache.xOrigin - t2.x + "px " + (cache.yOrigin - t2.y) + "px";
      t1 = "";
    } else {
      t1 = !uncache && target.getAttribute("data-svg-origin");
    }
    _applySVGOrigin(target, t1 || origin, !!t1 || cache.originIsAbsolute, cache.smooth !== false, matrix);
  }
  xOrigin = cache.xOrigin || 0;
  yOrigin = cache.yOrigin || 0;
  if (matrix !== _identity2DMatrix) {
    a = matrix[0];
    b = matrix[1];
    c = matrix[2];
    d = matrix[3];
    x = a12 = matrix[4];
    y = a22 = matrix[5];
    if (matrix.length === 6) {
      scaleX = Math.sqrt(a * a + b * b);
      scaleY = Math.sqrt(d * d + c * c);
      rotation = a || b ? _atan2(b, a) * _RAD2DEG : 0;
      skewX = c || d ? _atan2(c, d) * _RAD2DEG + rotation : 0;
      skewX && (scaleY *= Math.abs(Math.cos(skewX * _DEG2RAD)));
      if (cache.svg) {
        x -= xOrigin - (xOrigin * a + yOrigin * c);
        y -= yOrigin - (xOrigin * b + yOrigin * d);
      }
    } else {
      a32 = matrix[6];
      a42 = matrix[7];
      a13 = matrix[8];
      a23 = matrix[9];
      a33 = matrix[10];
      a43 = matrix[11];
      x = matrix[12];
      y = matrix[13];
      z = matrix[14];
      angle = _atan2(a32, a33);
      rotationX = angle * _RAD2DEG;
      if (angle) {
        cos = Math.cos(-angle);
        sin = Math.sin(-angle);
        t1 = a12 * cos + a13 * sin;
        t2 = a22 * cos + a23 * sin;
        t3 = a32 * cos + a33 * sin;
        a13 = a12 * -sin + a13 * cos;
        a23 = a22 * -sin + a23 * cos;
        a33 = a32 * -sin + a33 * cos;
        a43 = a42 * -sin + a43 * cos;
        a12 = t1;
        a22 = t2;
        a32 = t3;
      }
      angle = _atan2(-c, a33);
      rotationY = angle * _RAD2DEG;
      if (angle) {
        cos = Math.cos(-angle);
        sin = Math.sin(-angle);
        t1 = a * cos - a13 * sin;
        t2 = b * cos - a23 * sin;
        t3 = c * cos - a33 * sin;
        a43 = d * sin + a43 * cos;
        a = t1;
        b = t2;
        c = t3;
      }
      angle = _atan2(b, a);
      rotation = angle * _RAD2DEG;
      if (angle) {
        cos = Math.cos(angle);
        sin = Math.sin(angle);
        t1 = a * cos + b * sin;
        t2 = a12 * cos + a22 * sin;
        b = b * cos - a * sin;
        a22 = a22 * cos - a12 * sin;
        a = t1;
        a12 = t2;
      }
      if (rotationX && Math.abs(rotationX) + Math.abs(rotation) > 359.9) {
        rotationX = rotation = 0;
        rotationY = 180 - rotationY;
      }
      scaleX = _round(Math.sqrt(a * a + b * b + c * c));
      scaleY = _round(Math.sqrt(a22 * a22 + a32 * a32));
      angle = _atan2(a12, a22);
      skewX = Math.abs(angle) > 2e-4 ? angle * _RAD2DEG : 0;
      perspective = a43 ? 1 / (a43 < 0 ? -a43 : a43) : 0;
    }
    if (cache.svg) {
      t1 = target.getAttribute("transform");
      cache.forceCSS = target.setAttribute("transform", "") || !_isNullTransform(_getComputedProperty(target, _transformProp));
      t1 && target.setAttribute("transform", t1);
    }
  }
  if (Math.abs(skewX) > 90 && Math.abs(skewX) < 270) {
    if (invertedScaleX) {
      scaleX *= -1;
      skewX += rotation <= 0 ? 180 : -180;
      rotation += rotation <= 0 ? 180 : -180;
    } else {
      scaleY *= -1;
      skewX += skewX <= 0 ? 180 : -180;
    }
  }
  uncache = uncache || cache.uncache;
  cache.x = x - ((cache.xPercent = x && (!uncache && cache.xPercent || (Math.round(target.offsetWidth / 2) === Math.round(-x) ? -50 : 0))) ? target.offsetWidth * cache.xPercent / 100 : 0) + px;
  cache.y = y - ((cache.yPercent = y && (!uncache && cache.yPercent || (Math.round(target.offsetHeight / 2) === Math.round(-y) ? -50 : 0))) ? target.offsetHeight * cache.yPercent / 100 : 0) + px;
  cache.z = z + px;
  cache.scaleX = _round(scaleX);
  cache.scaleY = _round(scaleY);
  cache.rotation = _round(rotation) + deg;
  cache.rotationX = _round(rotationX) + deg;
  cache.rotationY = _round(rotationY) + deg;
  cache.skewX = skewX + deg;
  cache.skewY = skewY + deg;
  cache.transformPerspective = perspective + px;
  if (cache.zOrigin = parseFloat(origin.split(" ")[2]) || !uncache && cache.zOrigin || 0) {
    style[_transformOriginProp] = _firstTwoOnly(origin);
  }
  cache.xOffset = cache.yOffset = 0;
  cache.force3D = _config.force3D;
  cache.renderTransform = cache.svg ? _renderSVGTransforms : _supports3D ? _renderCSSTransforms : _renderNon3DTransforms;
  cache.uncache = 0;
  return cache;
};
var _firstTwoOnly = function _firstTwoOnly2(value2) {
  return (value2 = value2.split(" "))[0] + " " + value2[1];
};
var _addPxTranslate = function _addPxTranslate2(target, start2, value2) {
  var unit = getUnit(start2);
  return _round(parseFloat(start2) + parseFloat(_convertToUnit(target, "x", value2 + "px", unit))) + unit;
};
var _renderNon3DTransforms = function _renderNon3DTransforms2(ratio, cache) {
  cache.z = "0px";
  cache.rotationY = cache.rotationX = "0deg";
  cache.force3D = 0;
  _renderCSSTransforms(ratio, cache);
};
var _zeroDeg = "0deg";
var _zeroPx = "0px";
var _endParenthesis = ") ";
var _renderCSSTransforms = function _renderCSSTransforms2(ratio, cache) {
  var _ref = cache || this, xPercent = _ref.xPercent, yPercent = _ref.yPercent, x = _ref.x, y = _ref.y, z = _ref.z, rotation = _ref.rotation, rotationY = _ref.rotationY, rotationX = _ref.rotationX, skewX = _ref.skewX, skewY = _ref.skewY, scaleX = _ref.scaleX, scaleY = _ref.scaleY, transformPerspective = _ref.transformPerspective, force3D = _ref.force3D, target = _ref.target, zOrigin = _ref.zOrigin, transforms = "", use3D = force3D === "auto" && ratio && ratio !== 1 || force3D === true;
  if (zOrigin && (rotationX !== _zeroDeg || rotationY !== _zeroDeg)) {
    var angle = parseFloat(rotationY) * _DEG2RAD, a13 = Math.sin(angle), a33 = Math.cos(angle), cos;
    angle = parseFloat(rotationX) * _DEG2RAD;
    cos = Math.cos(angle);
    x = _addPxTranslate(target, x, a13 * cos * -zOrigin);
    y = _addPxTranslate(target, y, -Math.sin(angle) * -zOrigin);
    z = _addPxTranslate(target, z, a33 * cos * -zOrigin + zOrigin);
  }
  if (transformPerspective !== _zeroPx) {
    transforms += "perspective(" + transformPerspective + _endParenthesis;
  }
  if (xPercent || yPercent) {
    transforms += "translate(" + xPercent + "%, " + yPercent + "%) ";
  }
  if (use3D || x !== _zeroPx || y !== _zeroPx || z !== _zeroPx) {
    transforms += z !== _zeroPx || use3D ? "translate3d(" + x + ", " + y + ", " + z + ") " : "translate(" + x + ", " + y + _endParenthesis;
  }
  if (rotation !== _zeroDeg) {
    transforms += "rotate(" + rotation + _endParenthesis;
  }
  if (rotationY !== _zeroDeg) {
    transforms += "rotateY(" + rotationY + _endParenthesis;
  }
  if (rotationX !== _zeroDeg) {
    transforms += "rotateX(" + rotationX + _endParenthesis;
  }
  if (skewX !== _zeroDeg || skewY !== _zeroDeg) {
    transforms += "skew(" + skewX + ", " + skewY + _endParenthesis;
  }
  if (scaleX !== 1 || scaleY !== 1) {
    transforms += "scale(" + scaleX + ", " + scaleY + _endParenthesis;
  }
  target.style[_transformProp] = transforms || "translate(0, 0)";
};
var _renderSVGTransforms = function _renderSVGTransforms2(ratio, cache) {
  var _ref2 = cache || this, xPercent = _ref2.xPercent, yPercent = _ref2.yPercent, x = _ref2.x, y = _ref2.y, rotation = _ref2.rotation, skewX = _ref2.skewX, skewY = _ref2.skewY, scaleX = _ref2.scaleX, scaleY = _ref2.scaleY, target = _ref2.target, xOrigin = _ref2.xOrigin, yOrigin = _ref2.yOrigin, xOffset = _ref2.xOffset, yOffset = _ref2.yOffset, forceCSS = _ref2.forceCSS, tx = parseFloat(x), ty = parseFloat(y), a11, a21, a12, a22, temp;
  rotation = parseFloat(rotation);
  skewX = parseFloat(skewX);
  skewY = parseFloat(skewY);
  if (skewY) {
    skewY = parseFloat(skewY);
    skewX += skewY;
    rotation += skewY;
  }
  if (rotation || skewX) {
    rotation *= _DEG2RAD;
    skewX *= _DEG2RAD;
    a11 = Math.cos(rotation) * scaleX;
    a21 = Math.sin(rotation) * scaleX;
    a12 = Math.sin(rotation - skewX) * -scaleY;
    a22 = Math.cos(rotation - skewX) * scaleY;
    if (skewX) {
      skewY *= _DEG2RAD;
      temp = Math.tan(skewX - skewY);
      temp = Math.sqrt(1 + temp * temp);
      a12 *= temp;
      a22 *= temp;
      if (skewY) {
        temp = Math.tan(skewY);
        temp = Math.sqrt(1 + temp * temp);
        a11 *= temp;
        a21 *= temp;
      }
    }
    a11 = _round(a11);
    a21 = _round(a21);
    a12 = _round(a12);
    a22 = _round(a22);
  } else {
    a11 = scaleX;
    a22 = scaleY;
    a21 = a12 = 0;
  }
  if (tx && !~(x + "").indexOf("px") || ty && !~(y + "").indexOf("px")) {
    tx = _convertToUnit(target, "x", x, "px");
    ty = _convertToUnit(target, "y", y, "px");
  }
  if (xOrigin || yOrigin || xOffset || yOffset) {
    tx = _round(tx + xOrigin - (xOrigin * a11 + yOrigin * a12) + xOffset);
    ty = _round(ty + yOrigin - (xOrigin * a21 + yOrigin * a22) + yOffset);
  }
  if (xPercent || yPercent) {
    temp = target.getBBox();
    tx = _round(tx + xPercent / 100 * temp.width);
    ty = _round(ty + yPercent / 100 * temp.height);
  }
  temp = "matrix(" + a11 + "," + a21 + "," + a12 + "," + a22 + "," + tx + "," + ty + ")";
  target.setAttribute("transform", temp);
  forceCSS && (target.style[_transformProp] = temp);
};
var _addRotationalPropTween = function _addRotationalPropTween2(plugin, target, property, startNum, endValue) {
  var cap = 360, isString = _isString(endValue), endNum = parseFloat(endValue) * (isString && ~endValue.indexOf("rad") ? _RAD2DEG : 1), change2 = endNum - startNum, finalValue = startNum + change2 + "deg", direction, pt;
  if (isString) {
    direction = endValue.split("_")[1];
    if (direction === "short") {
      change2 %= cap;
      if (change2 !== change2 % (cap / 2)) {
        change2 += change2 < 0 ? cap : -cap;
      }
    }
    if (direction === "cw" && change2 < 0) {
      change2 = (change2 + cap * _bigNum2) % cap - ~~(change2 / cap) * cap;
    } else if (direction === "ccw" && change2 > 0) {
      change2 = (change2 - cap * _bigNum2) % cap - ~~(change2 / cap) * cap;
    }
  }
  plugin._pt = pt = new PropTween(plugin._pt, target, property, startNum, change2, _renderPropWithEnd);
  pt.e = finalValue;
  pt.u = "deg";
  plugin._props.push(property);
  return pt;
};
var _assign = function _assign2(target, source) {
  for (var p in source) {
    target[p] = source[p];
  }
  return target;
};
var _addRawTransformPTs = function _addRawTransformPTs2(plugin, transforms, target) {
  var startCache = _assign({}, target._gsap), exclude = "perspective,force3D,transformOrigin,svgOrigin", style = target.style, endCache, p, startValue, endValue, startNum, endNum, startUnit, endUnit;
  if (startCache.svg) {
    startValue = target.getAttribute("transform");
    target.setAttribute("transform", "");
    style[_transformProp] = transforms;
    endCache = _parseTransform(target, 1);
    _removeProperty(target, _transformProp);
    target.setAttribute("transform", startValue);
  } else {
    startValue = getComputedStyle(target)[_transformProp];
    style[_transformProp] = transforms;
    endCache = _parseTransform(target, 1);
    style[_transformProp] = startValue;
  }
  for (p in _transformProps) {
    startValue = startCache[p];
    endValue = endCache[p];
    if (startValue !== endValue && exclude.indexOf(p) < 0) {
      startUnit = getUnit(startValue);
      endUnit = getUnit(endValue);
      startNum = startUnit !== endUnit ? _convertToUnit(target, p, startValue, endUnit) : parseFloat(startValue);
      endNum = parseFloat(endValue);
      plugin._pt = new PropTween(plugin._pt, endCache, p, startNum, endNum - startNum, _renderCSSProp);
      plugin._pt.u = endUnit || 0;
      plugin._props.push(p);
    }
  }
  _assign(endCache, startCache);
};
_forEachName("padding,margin,Width,Radius", function(name, index2) {
  var t = "Top", r = "Right", b = "Bottom", l = "Left", props = (index2 < 3 ? [t, r, b, l] : [t + l, t + r, b + r, b + l]).map(function(side2) {
    return index2 < 2 ? name + side2 : "border" + side2 + name;
  });
  _specialProps[index2 > 1 ? "border" + name : name] = function(plugin, target, property, endValue, tween) {
    var a, vars;
    if (arguments.length < 4) {
      a = props.map(function(prop) {
        return _get(plugin, prop, property);
      });
      vars = a.join(" ");
      return vars.split(a[0]).length === 5 ? a[0] : vars;
    }
    a = (endValue + "").split(" ");
    vars = {};
    props.forEach(function(prop, i) {
      return vars[prop] = a[i] = a[i] || a[(i - 1) / 2 | 0];
    });
    plugin.init(target, vars, tween);
  };
});
var CSSPlugin = {
  name: "css",
  register: _initCore,
  targetTest: function targetTest(target) {
    return target.style && target.nodeType;
  },
  init: function init3(target, vars, tween, index2, targets) {
    var props = this._props, style = target.style, startAt = tween.vars.startAt, startValue, endValue, endNum, startNum, type, specialProp, p, startUnit, endUnit, relative, isTransformRelated, transformPropTween, cache, smooth, hasPriority, inlineProps;
    _pluginInitted || _initCore();
    this.styles = this.styles || _getStyleSaver(target);
    inlineProps = this.styles.props;
    this.tween = tween;
    for (p in vars) {
      if (p === "autoRound") {
        continue;
      }
      endValue = vars[p];
      if (_plugins[p] && _checkPlugin(p, vars, tween, index2, target, targets)) {
        continue;
      }
      type = typeof endValue;
      specialProp = _specialProps[p];
      if (type === "function") {
        endValue = endValue.call(tween, index2, target, targets);
        type = typeof endValue;
      }
      if (type === "string" && ~endValue.indexOf("random(")) {
        endValue = _replaceRandom(endValue);
      }
      if (specialProp) {
        specialProp(this, target, p, endValue, tween) && (hasPriority = 1);
      } else if (p.substr(0, 2) === "--") {
        startValue = (getComputedStyle(target).getPropertyValue(p) + "").trim();
        endValue += "";
        _colorExp.lastIndex = 0;
        if (!_colorExp.test(startValue)) {
          startUnit = getUnit(startValue);
          endUnit = getUnit(endValue);
        }
        endUnit ? startUnit !== endUnit && (startValue = _convertToUnit(target, p, startValue, endUnit) + endUnit) : startUnit && (endValue += startUnit);
        this.add(style, "setProperty", startValue, endValue, index2, targets, 0, 0, p);
        props.push(p);
        inlineProps.push(p, 0, style[p]);
      } else if (type !== "undefined") {
        if (startAt && p in startAt) {
          startValue = typeof startAt[p] === "function" ? startAt[p].call(tween, index2, target, targets) : startAt[p];
          _isString(startValue) && ~startValue.indexOf("random(") && (startValue = _replaceRandom(startValue));
          getUnit(startValue + "") || startValue === "auto" || (startValue += _config.units[p] || getUnit(_get(target, p)) || "");
          (startValue + "").charAt(1) === "=" && (startValue = _get(target, p));
        } else {
          startValue = _get(target, p);
        }
        startNum = parseFloat(startValue);
        relative = type === "string" && endValue.charAt(1) === "=" && endValue.substr(0, 2);
        relative && (endValue = endValue.substr(2));
        endNum = parseFloat(endValue);
        if (p in _propertyAliases) {
          if (p === "autoAlpha") {
            if (startNum === 1 && _get(target, "visibility") === "hidden" && endNum) {
              startNum = 0;
            }
            inlineProps.push("visibility", 0, style.visibility);
            _addNonTweeningPT(this, style, "visibility", startNum ? "inherit" : "hidden", endNum ? "inherit" : "hidden", !endNum);
          }
          if (p !== "scale" && p !== "transform") {
            p = _propertyAliases[p];
            ~p.indexOf(",") && (p = p.split(",")[0]);
          }
        }
        isTransformRelated = p in _transformProps;
        if (isTransformRelated) {
          this.styles.save(p);
          if (type === "string" && endValue.substring(0, 6) === "var(--") {
            endValue = _getComputedProperty(target, endValue.substring(4, endValue.indexOf(")")));
            endNum = parseFloat(endValue);
          }
          if (!transformPropTween) {
            cache = target._gsap;
            cache.renderTransform && !vars.parseTransform || _parseTransform(target, vars.parseTransform);
            smooth = vars.smoothOrigin !== false && cache.smooth;
            transformPropTween = this._pt = new PropTween(this._pt, style, _transformProp, 0, 1, cache.renderTransform, cache, 0, -1);
            transformPropTween.dep = 1;
          }
          if (p === "scale") {
            this._pt = new PropTween(this._pt, cache, "scaleY", cache.scaleY, (relative ? _parseRelative(cache.scaleY, relative + endNum) : endNum) - cache.scaleY || 0, _renderCSSProp);
            this._pt.u = 0;
            props.push("scaleY", p);
            p += "X";
          } else if (p === "transformOrigin") {
            inlineProps.push(_transformOriginProp, 0, style[_transformOriginProp]);
            endValue = _convertKeywordsToPercentages(endValue);
            if (cache.svg) {
              _applySVGOrigin(target, endValue, 0, smooth, 0, this);
            } else {
              endUnit = parseFloat(endValue.split(" ")[2]) || 0;
              endUnit !== cache.zOrigin && _addNonTweeningPT(this, cache, "zOrigin", cache.zOrigin, endUnit);
              _addNonTweeningPT(this, style, p, _firstTwoOnly(startValue), _firstTwoOnly(endValue));
            }
            continue;
          } else if (p === "svgOrigin") {
            _applySVGOrigin(target, endValue, 1, smooth, 0, this);
            continue;
          } else if (p in _rotationalProperties) {
            _addRotationalPropTween(this, cache, p, startNum, relative ? _parseRelative(startNum, relative + endValue) : endValue);
            continue;
          } else if (p === "smoothOrigin") {
            _addNonTweeningPT(this, cache, "smooth", cache.smooth, endValue);
            continue;
          } else if (p === "force3D") {
            cache[p] = endValue;
            continue;
          } else if (p === "transform") {
            _addRawTransformPTs(this, endValue, target);
            continue;
          }
        } else if (!(p in style)) {
          p = _checkPropPrefix(p) || p;
        }
        if (isTransformRelated || (endNum || endNum === 0) && (startNum || startNum === 0) && !_complexExp.test(endValue) && p in style) {
          startUnit = (startValue + "").substr((startNum + "").length);
          endNum || (endNum = 0);
          endUnit = getUnit(endValue) || (p in _config.units ? _config.units[p] : startUnit);
          startUnit !== endUnit && (startNum = _convertToUnit(target, p, startValue, endUnit));
          this._pt = new PropTween(this._pt, isTransformRelated ? cache : style, p, startNum, (relative ? _parseRelative(startNum, relative + endNum) : endNum) - startNum, !isTransformRelated && (endUnit === "px" || p === "zIndex") && vars.autoRound !== false ? _renderRoundedCSSProp : _renderCSSProp);
          this._pt.u = endUnit || 0;
          if (startUnit !== endUnit && endUnit !== "%") {
            this._pt.b = startValue;
            this._pt.r = _renderCSSPropWithBeginning;
          }
        } else if (!(p in style)) {
          if (p in target) {
            this.add(target, p, startValue || target[p], relative ? relative + endValue : endValue, index2, targets);
          } else if (p !== "parseTransform") {
            _missingPlugin(p, endValue);
            continue;
          }
        } else {
          _tweenComplexCSSString.call(this, target, p, startValue, relative ? relative + endValue : endValue);
        }
        isTransformRelated || (p in style ? inlineProps.push(p, 0, style[p]) : typeof target[p] === "function" ? inlineProps.push(p, 2, target[p]()) : inlineProps.push(p, 1, startValue || target[p]));
        props.push(p);
      }
    }
    hasPriority && _sortPropTweensByPriority(this);
  },
  render: function render2(ratio, data) {
    if (data.tween._time || !_reverting2()) {
      var pt = data._pt;
      while (pt) {
        pt.r(ratio, pt.d);
        pt = pt._next;
      }
    } else {
      data.styles.revert();
    }
  },
  get: _get,
  aliases: _propertyAliases,
  getSetter: function getSetter(target, property, plugin) {
    var p = _propertyAliases[property];
    p && p.indexOf(",") < 0 && (property = p);
    return property in _transformProps && property !== _transformOriginProp && (target._gsap.x || _get(target, "x")) ? plugin && _recentSetterPlugin === plugin ? property === "scale" ? _setterScale : _setterTransform : (_recentSetterPlugin = plugin || {}) && (property === "scale" ? _setterScaleWithRender : _setterTransformWithRender) : target.style && !_isUndefined(target.style[property]) ? _setterCSSStyle : ~property.indexOf("-") ? _setterCSSProp : _getSetter(target, property);
  },
  core: {
    _removeProperty,
    _getMatrix
  }
};
gsap.utils.checkPrefix = _checkPropPrefix;
gsap.core.getStyleSaver = _getStyleSaver;
(function(positionAndScale, rotation, others, aliases) {
  var all = _forEachName(positionAndScale + "," + rotation + "," + others, function(name) {
    _transformProps[name] = 1;
  });
  _forEachName(rotation, function(name) {
    _config.units[name] = "deg";
    _rotationalProperties[name] = 1;
  });
  _propertyAliases[all[13]] = positionAndScale + "," + rotation;
  _forEachName(aliases, function(name) {
    var split = name.split(":");
    _propertyAliases[split[1]] = all[split[0]];
  });
})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent", "rotation,rotationX,rotationY,skewX,skewY", "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective", "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");
_forEachName("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective", function(name) {
  _config.units[name] = "px";
});
gsap.registerPlugin(CSSPlugin);

// node_modules/gsap/index.js
var gsapWithCSS = gsap.registerPlugin(CSSPlugin) || gsap;
var TweenMaxWithCSS = gsapWithCSS.core.Tween;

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
  const portrait2 = document.createElement("div");
  portrait2.className = "actor sheet" + (id < 4 ? 1 : 2);
  portrait2.style.setProperty("--col", id % 4 * 100 / 3 + "%");
  portrait2.setAttribute("aria-hidden", "true");
  portrait2.innerHTML = haori(id, rank);
  target.replaceChildren(portrait2);
  parts(id).then(({ mask: src }) => {
    portrait2.style.setProperty("--mask", "url(" + src + ")");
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
function normalize3(g) {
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
  if (!raw || raw.version !== 2) return normalize3(raw);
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
var key3 = "jyuku:playing";
var restore = () => normalize3(JSON.parse(localStorage.getItem(key3) || "null"));
function discard(id) {
  if (restore()?.id === id) localStorage.removeItem(key3);
}
function snapshot(game2) {
  localStorage.setItem(key3, JSON.stringify(game2));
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
    if (restore()?.id === data.id) localStorage.removeItem(key3);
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
function present(kind, ms, render4) {
  skipCut();
  const overlay = document.createElement("button");
  overlay.type = "button";
  overlay.className = "cutin";
  const art = part(overlay, "cutArt " + kind);
  render4(art);
  overlay.title = "\u30BF\u30C3\u30D7\u3067\u30B9\u30AD\u30C3\u30D7";
  const table = document.getElementById("table");
  table.inert = true;
  document.body.append(overlay);
  const timeline2 = animateArt(art, kind);
  overlay.focus({ preventScroll: true });
  return new Promise((resolve) => {
    const timer2 = setTimeout(skipCut, ms);
    dismiss = () => {
      clearTimeout(timer2);
      timeline2.kill();
      silence();
      overlay.remove();
      table.inert = false;
      dismiss = null;
      resolve();
    };
    overlay.onclick = skipCut;
  });
}
function duel(g) {
  return present("duel", 2400, (art) => {
    const opponent2 = part(art, "duelOpponent");
    dress(opponent2, g.rival, g.level);
    part(art, "duelPlayer").style.backgroundImage = "url(" + portrait() + ")";
    part(art, "versus", "VS");
    const top = plate(art, rivals[g.rival]?.[0] ?? "CPU", g.side === "white");
    const bottom = plate(art, playerName(), g.side === "black");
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
  return present(kind, 2500 + delay, (art) => {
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
  const pillar = part(fx, "beam");
  const tl = gsapWithCSS.timeline({ onComplete: () => fx.remove() });
  const stone2 = cell.querySelector(".stone");
  if (stone2) tl.fromTo(stone2, { y: -4 }, { y: 0, duration: 0.065, ease: "power2.in", clearProps: "transform" }, 0);
  tl.fromTo(
    pillar,
    { scaleX: 0.12, scaleY: 0.12, opacity: 0 },
    { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.11 },
    0.045
  ).to(pillar, { opacity: 0, scaleX: 0.24, scaleY: 1.18, duration: 0.345, ease: "power2.out" }, 0.155);
  if (move.capturedPieceType) {
    const wave = part(fx, "wave");
    tl.fromTo(wave, { scale: 0.18, opacity: 1 }, { scale: 1.85, opacity: 0, duration: 0.38, ease: "power2.out" }, 0.06);
  }
}
function animateArt(art, kind) {
  const tl = gsapWithCSS.timeline({ delay: parseFloat(art.style.getPropertyValue("--delay") || 0) / 1e3 });
  const find = (name) => art.querySelector("." + name);
  if (kind === "duel") {
    const flash = part(art, "flash");
    tl.call(() => sound("wind"), [], 0).fromTo(flash, { scaleX: 0 }, { scaleX: 1, duration: 0.22 }, 0).to(flash, { opacity: 0, duration: 0.25 }, 0.21).from(find("duelOpponent"), { xPercent: -85, opacity: 0, duration: 0.52, ease: "power3.out" }, 0.15).from(find("duelPlayer"), { xPercent: 85, opacity: 0, duration: 0.52, ease: "power3.out" }, 0.21).from(art.querySelectorAll(".duelLabel"), { y: 12, opacity: 0, stagger: 0.07, duration: 0.25 }, 0.54).from(find("versus"), { scale: 2.2, opacity: 0, duration: 0.26, ease: "power3.in" }, 0.78).call(() => sound("drum", 0.68), [], 1.03).to(art, { opacity: 0, duration: 0.2 }, 2.2);
  } else if (kind !== "draw") {
    const win = kind === "victory";
    tl.call(() => sound(kind, 0.72), [], 0).fromTo(
      art,
      { backgroundPosition: "50% " + (win ? "0%" : "100%") },
      { backgroundPosition: "50% " + (win ? "100%" : "0%"), duration: 2.45, ease: "power2.out" },
      0
    );
    if (win) tl.fromTo(part(art, "glint"), { xPercent: -130 }, { xPercent: 400, duration: 0.8 }, 0.44);
    for (let i = 0; i < 18; i++) {
      const leaf = part(art, "leaf");
      leaf.style.left = i * 37 % 98 + "%";
      leaf.style.top = 8 + i * 23 % 86 + "%";
      tl.fromTo(leaf, { opacity: 0, rotation: i * 27 }, { opacity: 0.85, duration: 0.24 }, i * 0.042).to(leaf, { y: win ? -105 : 93, x: 20 * Math.sin(i), rotation: "+=145", opacity: 0, duration: 1.55 }, i * 0.042 + 0.24);
    }
  }
  return tl;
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
  const key4 = new DataView(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(bookKey(sfen))
    )
  );
  const n = key4.getUint8(0) >> 2;
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (recent.has(n)) return { data: recent.get(n), hash: key4.getBigUint64(0) };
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
    return { data, hash: key4.getBigUint64(0) };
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
var clamp3 = (t) => Math.max(0, Math.min(1, t));
function ease(t) {
  t = clamp3(t);
  return t * t * (3 - 2 * t);
}
function situation(score, previous) {
  if (score >= 300 || score > 180 && previous === "ahead") return "ahead";
  if (score <= -300 || score < -180 && previous === "behind") return "behind";
  return "even";
}
var fade = (t) => (1 - Math.cos(Math.PI * clamp3(t))) / 2;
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
    for (const key4 in rest) {
      const leave2 = this.end ? 1 : fade((gestureMs - age) / (release2[key4] || 740));
      const start2 = this.previous?.[key4] ?? rest[key4];
      const upper = start2 + (gesture[key4] - start2) * enter;
      rest[key4] += (upper - rest[key4]) * leave2;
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
  let render4, frame, disposed = false, last = -Infinity, nextBlink = performance.now() + 2200;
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
    for (const key4 in pose2) pose2[key4] += (targetPose[key4] - pose2[key4]) * follow;
    render4(canvas, pose2, blink2);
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
    if (render4 && !disposed) frame = requestAnimationFrame(loop);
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
    render4 = draw;
    render4(canvas, motion.sample(performance.now()), 0);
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
      if (!render4 || document.hidden || disposed || reduceMotion()) return;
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
  version: "0.12.0",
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
  silence();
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
    render3();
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
    $(id).textContent = (color === "black" ? "\u25B2" : "\u25B3") + (color === game.side ? playerName() : person(game));
    $(id).ariaLabel = label(color) + " " + (color === game.side ? playerName() : person(game));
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
    const key4 = piece ? piece.color + piece.type : "-";
    if (el.dataset.piece !== key4) {
      el.dataset.piece = key4;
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
    const key4 = [
      c,
      bottom,
      human(),
      selection,
      ...handPieceTypes.map((t) => p.hand(c).count(t))
    ].join("|");
    if (area.dataset.key === key4) continue;
    area.dataset.key = key4;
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
    if (!document.hidden) sound(move.capturedPieceType ? "capture" : "move");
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
  render3();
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
function render3() {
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
  render3();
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
  const key4 = [game.id, scoreRevision, w, h, scale].join("|");
  if (graphKey === key4) return;
  graphKey = key4;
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
    line(x(0), y(v), w, y(v), v ? "#564030" : "#a88055");
    ctx.fillStyle = "#e7cda3";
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
      line(x(i - 1), y(scores[i - 1]), x(i), y(scores[i]), "#ffcf70", 1.6);
    ctx.fillStyle = "#ffcf70";
    ctx.fillRect(x(i) - 1.3, y(scores[i]) - 1.3, 2.6, 2.6);
    if (isBad(grade(game, i))) bad.push(i);
  }
  for (const i of bad) {
    ctx.beginPath();
    ctx.arc(x(i), y(scores[i]), 3.6, 0, 2 * Math.PI);
    ctx.fillStyle = "#dd482d";
    ctx.fill();
    ctx.strokeStyle = "#fff7e6";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (bad.length && h > 100) {
    ctx.fillStyle = "#ffa791";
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
  const key4 = JSON.stringify([
    game.id,
    index,
    rows,
    selectedMove,
    busy,
    variation?.step
  ]);
  if (lines2.dataset.key === key4) return;
  lines2.dataset.key = key4;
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
  render3();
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
        const key4 = p.getSFEN(1);
        if ((marks || !seen.has(key4)) && hasMove(p)) {
          entries.push({
            g,
            id: g.id,
            ply,
            color: p.color,
            board: key4.split(" ")[0]
          });
          seen.add(key4);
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
      const portrait2 = node("div", "", "miniPortrait");
      dress(portrait2, g.rival, g.level);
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
        portrait2,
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
  render3();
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
      render3();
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
setupFeedback();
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
async function init4() {
  const saved = restore();
  if (saved?.result) await archive(saved, true);
  if (saved && !saved.result && !location.hash) navigate("live", {}, true);
  else routePage();
}
init4().catch(() => {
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
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)

gsap/gsap-core.js:
  (*!
   * GSAP 3.13.0
   * https://gsap.com
   *
   * @license Copyright 2008-2025, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)

gsap/CSSPlugin.js:
  (*!
   * CSSPlugin 3.13.0
   * https://gsap.com
   *
   * Copyright 2008-2025, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)
*/
