"""Audio: Kokoro TTS narration (Apache-2.0 model), procedurally synthesized SFX and music.
Everything here is generated locally, so there are no third-party music or SFX licenses involved."""
import os
import numpy as np
import soundfile as sf

SR = 48000
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODEL = os.path.join(ROOT, "ASSETS", "models", "kokoro-v1.0.onnx")
VOICES = os.path.join(ROOT, "ASSETS", "models", "voices-v1.0.bin")
VOICE = "af_heart"      # brand narrator voice — keep consistent across videos
SPEED = 1.08

_k = None


def _resample(x, sr_in, sr_out=SR):
    n = int(len(x) * sr_out / sr_in)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def tts(text, cache_dir, voice=VOICE, speed=SPEED):
    """Return mono float32 @48k. Cached on disk by text so re-renders are fast and identical."""
    global _k
    os.makedirs(cache_dir, exist_ok=True)
    import hashlib
    h = hashlib.sha1(f"{voice}|{speed}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(cache_dir, h + ".wav")
    if not os.path.exists(path):
        if _k is None:
            from kokoro_onnx import Kokoro
            _k = Kokoro(MODEL, VOICES)
        s, sr = _k.create(text, voice=voice, speed=speed, lang="en-us")
        s = _resample(np.asarray(s, dtype=np.float32), sr)
        # trim leading/trailing silence
        idx = np.where(np.abs(s) > 0.01)[0]
        if len(idx):
            s = s[max(0, idx[0] - 480): idx[-1] + 2400]
        sf.write(path, s, SR)
    x, _ = sf.read(path, dtype="float32")
    return x


# ------------------------------------------------------------------ SFX
def _env(n, a=0.002, d=0.08):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e.astype(np.float32)


def _noise(n, rng):
    return rng.standard_normal(n).astype(np.float32)


def _lp(x, k):
    """simple one-pole lowpass, k in (0,1)"""
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


def sfx(name, rng, pitch=1.0):
    n = int(SR * 0.25)
    t = np.arange(n) / SR
    if name == "click":      # plastic brick snap
        x = _noise(n, rng) * _env(n, 0.0005, 0.006) * 0.8
        x += np.sin(2 * np.pi * 2300 * pitch * t) * _env(n, 0.0005, 0.012) * 0.35
        x += np.sin(2 * np.pi * 900 * pitch * t) * _env(n, 0.001, 0.02) * 0.25
    elif name == "plink":    # bead on pegboard
        x = np.sin(2 * np.pi * 3100 * pitch * t) * _env(n, 0.0005, 0.018) * 0.35
        x += _noise(n, rng) * _env(n, 0.0003, 0.003) * 0.35
    elif name == "clack":    # gumball landing
        x = np.sin(2 * np.pi * 1250 * pitch * t) * _env(n, 0.0005, 0.03) * 0.4
        x += np.sin(2 * np.pi * 2650 * pitch * t) * _env(n, 0.0005, 0.015) * 0.2
        x += _noise(n, rng) * _env(n, 0.0003, 0.004) * 0.3
    elif name == "swish":    # thread pulled through fabric
        nn = _noise(n, rng)
        x = (nn - _lp(nn, 0.25)) * _env(n, 0.03, 0.045) * 0.25
    elif name == "slap":     # paper note pressed on
        nn = _lp(_noise(n, rng), 0.35)
        x = nn * _env(n, 0.001, 0.025) * 0.9
    elif name == "ding":     # reveal chime
        n = int(SR * 1.2)
        t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f * pitch * t) * a * np.exp(-t / dcy) for f, a, dcy in
                ((1318.5, .35, .5), (1975.5, .2, .35), (2637, .12, .25), (3951, .05, .15)))
        x = x * np.minimum(1, t / 0.002)
    elif name == "whoosh":
        n = int(SR * 0.45)
        t = np.arange(n) / SR
        nn = _noise(n, rng)
        env = np.sin(np.pi * t / t[-1]) ** 2
        x = (nn - _lp(nn, 0.08 + 0.3 * 0)) * env * 0.18
    elif name == "buzz":     # wrong-answer buzzer for the fake-out
        n = int(SR * 0.35)
        t = np.arange(n) / SR
        x = np.sign(np.sin(2 * np.pi * 140 * t)) * 0.12 + np.sign(np.sin(2 * np.pi * 147 * t)) * 0.1
        x = x * np.minimum(1, t / 0.005) * np.exp(-t / 0.25)
    elif name == "tick":
        x = np.sin(2 * np.pi * 1800 * t) * _env(n, 0.0003, 0.008) * 0.18
    elif name == "pop":
        f = 400 + 900 * np.exp(-t / 0.03)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.001, 0.05) * 0.4
    elif name == "sizzle":   # iron melting beads
        n = int(SR * 1.6)
        t = np.arange(n) / SR
        nn = _noise(n, rng)
        x = (nn - _lp(nn, 0.5)) * np.sin(np.pi * t / t[-1]) * 0.12
    else:
        raise ValueError(name)
    return x.astype(np.float32)


# ------------------------------------------------------------------ music
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def music(seconds, seed=0, bpm=112, key=60):
    """Light, bouncy original backing loop: pluck chords + bass + soft kick/hat.
    Progression I-V-vi-IV in the given key. Deterministic per seed."""
    rng = np.random.default_rng(seed)
    n = int(SR * seconds)
    out = np.zeros(n, dtype=np.float32)
    beat = 60 / bpm
    prog = [(0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)]
    melody_scale = [0, 2, 4, 7, 9, 12, 14, 16]
    mel = [melody_scale[i] for i in rng.integers(0, len(melody_scale), 32)]

    def pluck(freq, dur, amp):
        m = int(SR * dur)
        tt = np.arange(m) / SR
        w = (np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(4 * np.pi * freq * tt) + 0.1 * np.sin(6 * np.pi * freq * tt))
        return (w * np.exp(-tt / (dur * 0.35)) * np.minimum(1, tt / 0.004) * amp).astype(np.float32)

    def add(sig, start):
        s = int(start * SR)
        if s >= n:
            return
        e = min(n, s + len(sig))
        out[s:e] += sig[: e - s]

    total_beats = int(seconds / beat) + 1
    for b in range(total_beats):
        bar = (b // 4) % 4
        chord = prog[bar]
        t0 = b * beat
        # off-beat chord stabs
        for iv in chord:
            add(pluck(NOTE(key + iv), beat * 0.45, 0.05), t0 + beat * 0.5)
        if b % 4 in (0, 2):
            add(pluck(NOTE(key - 24 + chord[0]), beat * 0.9, 0.16), t0)
        # kick
        if b % 2 == 0:
            m = int(SR * 0.18)
            tt = np.arange(m) / SR
            f = 50 + 90 * np.exp(-tt / 0.02)
            add((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.07) * 0.35).astype(np.float32), t0)
        # hat
        m = int(SR * 0.04)
        add((rng.standard_normal(m) * np.exp(-np.arange(m) / SR / 0.008) * 0.025).astype(np.float32), t0 + beat * 0.5)
        # sparse melody on 8ths in bars 2/4
        if bar in (1, 3):
            for h in (0, 0.5):
                if rng.random() < 0.6:
                    add(pluck(NOTE(key + 12 + mel[(b * 2 + int(h * 2)) % 32]), beat * 0.4, 0.045), t0 + h * beat)
    # gentle fade in/out
    f = int(SR * 0.3)
    out[:f] *= np.linspace(0, 1, f)
    out[-f * 3:] *= np.linspace(1, 0, f * 3)
    return out


class Mixer:
    def __init__(self, seconds):
        self.n = int(SR * seconds)
        self.voice = np.zeros(self.n, np.float32)
        self.fx = np.zeros(self.n, np.float32)

    def _add(self, buf, sig, t, gain):
        s = int(t * SR)
        if s >= self.n or s < 0:
            return
        e = min(self.n, s + len(sig))
        buf[s:e] += sig[: e - s] * gain

    def add_voice(self, sig, t, gain=1.0):
        self._add(self.voice, sig, t, gain)

    def add_fx(self, sig, t, gain=1.0):
        self._add(self.fx, sig, t, gain)

    def render(self, music_sig, path, music_gain=0.32):
        m = np.zeros(self.n, np.float32)
        m[: min(self.n, len(music_sig))] = music_sig[: self.n]
        # side-chain duck the music under narration
        env = np.abs(self.voice)
        k = int(SR * 0.15)
        env = np.convolve(env, np.ones(k) / k, mode="same")
        duck = 1 - 0.55 * np.clip(env / 0.05, 0, 1)
        fx = np.tanh(self.fx * 2.0) / 2.0          # tame click transients so loudness isn't peak-limited
        v = self.voice / (np.max(np.abs(self.voice)) + 1e-9) * 0.7
        v = np.tanh(v * 1.6) / np.tanh(1.6) * 0.7  # gentle voice compression
        mix = v + fx * 0.55 + m * music_gain * duck
        mix = np.tanh(mix * 1.2) / 1.2
        peak = np.max(np.abs(mix)) + 1e-9
        mix = mix / peak * 0.85
        sf.write(path, np.stack([mix, mix], 1), SR)
        return path
