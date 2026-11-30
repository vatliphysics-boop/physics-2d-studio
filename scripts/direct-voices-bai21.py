#!/usr/bin/env python3
"""
GenMedia Voice Director — Local Multi-Take Session Runner (VieNeu-TTS v3 Turbo 48kHz)
Thực thi quy trình "Take 3 on the Bounce" cho Bài 21 - Cấu trúc hạt nhân:
- Tuyệt đối KHÔNG dùng giọng phong cách tin tức / phát thanh viên.
- Tuyển chọn 100% giọng Miền Nam (Sài Gòn) có cá tính riêng:
  + Narrator (Dẫn chuyện): Thái Sơn (Nam · Miền Nam · Phong cách kể chuyện trầm ấm)
  + Linh (Nữ sinh THPT): Mỹ Duyên (Nữ · Miền Nam · Phong cách đọc truyện trẻ trung, giàu biểu cảm)
  + Alpha (Hạt Alpha): Adam (Nam · Miền Nam · Giọng đọc tự nhiên, đời thường, lém lỉnh)
- Sinh 3 phiên bản diễn xuất (take1, take2, take3) cho từng câu thoại nhân vật
  với nhịp ngắt câu, thán từ phi ngôn từ và tham số lấy mẫu biểu cảm khác nhau,
  đồng thời tinh chỉnh nhịp độ bằng bộ lọc bảo toàn nguyên vẹn thanh điệu tiếng Việt (atempo 0.96..1.06).
"""

from __future__ import annotations

import json
import math
import os
import random
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

from vieneu import Vieneu

STUDIO_ROOT = Path(__file__).resolve().parent.parent
OUT_AUDIO_DIR = STUDIO_ROOT / "public" / "audio" / "bai-21-cau-truc-hat-nhan"
TAKES_DIR = OUT_AUDIO_DIR / "takes"
SELECTED_DIR = OUT_AUDIO_DIR / "selected"
AI_STUDIO_IMPORT_DIR = OUT_AUDIO_DIR / "ai-studio-wav"

FFMPEG_BIN = str(Path.home() / ".local" / "bin" / "ffmpeg")
if not Path(FFMPEG_BIN).exists():
    FFMPEG_BIN = "ffmpeg"

TAKES_DIR.mkdir(parents=True, exist_ok=True)
SELECTED_DIR.mkdir(parents=True, exist_ok=True)
AI_STUDIO_IMPORT_DIR.mkdir(parents=True, exist_ok=True)


# Kịch bản đạo diễn theo chuẩn GenMedia Voice Director & Deck-Mix Delivery Presets
LINES_SPEC: list[dict[str, Any]] = [
    {
        "id": "narrator-00-intro",
        "role": "narrator",
        "speakerLabel": "Dẫn chuyện",
        "voice": "Thái Sơn",
        "emotion": "calm-intrigue",
        "captionText": "Phòng thí nghiệm nguyên tử: Bí ẩn sau tấm lá vàng mỏng.",
        "takes": [
            {
                "take": 1,
                "note": "Trầm ấm, ngắn gọn mở màn điện ảnh",
                "synthText": "Phòng thí nghiệm nguyên tử, bí ẩn sau tấm lá vàng mỏng.",
                "temperature": 0.72,
                "top_p": 0.92,
                "silence_p": 0.14,
                "atempo": 1.04,
                "gainDb": 0.5,
                "seed": 101,
            },
            {
                "take": 2,
                "note": "Chậm rãi, nhấn chiều sâu khám phá",
                "synthText": "Phòng thí nghiệm nguyên tử... bí ẩn sau tấm lá vàng mỏng.",
                "temperature": 0.78,
                "top_p": 0.94,
                "silence_p": 0.18,
                "atempo": 1.00,
                "gainDb": 0.5,
                "seed": 202,
            },
        ],
        "preferredTake": 1,
    },
    {
        "id": "linh-01-curious",
        "role": "linh",
        "speakerLabel": "Linh",
        "voice": "Mỹ Duyên",
        "emotion": "curious",
        "captionText": "Khoan đã... Nếu nguyên tử đặc kín như viên bi, làm sao hạt alpha xuyên qua được ta?",
        "takes": [
            {
                "take": 1,
                "note": "Tò mò tự nhiên, có nhịp ngập ngừng suy nghĩ sau 'Khoan đã...'",
                "parts": [
                    {"text": "Khoan đã...", "pauseAfterSec": 0.30, "atempo": 0.95},
                    {
                        "text": "Nếu nguyên tử đặc kín như viên bi, làm sao hạt an pha xuyên qua được ta?",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "temperature": 0.78,
                "top_p": 0.94,
                "silence_p": 0.16,
                "gainDb": 1.0,
                "seed": 111,
            },
            {
                "take": 2,
                "note": "Nhấn mạnh cụm 'đặc kín như viên bi', giọng nghi vấn rõ nét",
                "parts": [
                    {"text": "Khoan đã nè...", "pauseAfterSec": 0.26, "atempo": 0.96},
                    {
                        "text": "Nếu nguyên tử đặc kín như viên bi... thì làm sao hạt an pha xuyên qua được ta?",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "temperature": 0.85,
                "top_p": 0.95,
                "silence_p": 0.18,
                "gainDb": 1.0,
                "seed": 222,
            },
            {
                "take": 3,
                "note": "Nhịp trầm suy tư chậm rãi hơn",
                "synthText": "Khoan đã... Nếu nguyên tử đặc kín như viên bi, làm sao hạt an pha xuyên qua được ta?",
                "temperature": 0.70,
                "top_p": 0.90,
                "silence_p": 0.22,
                "atempo": 0.96,
                "gainDb": 0.8,
                "seed": 333,
            },
        ],
        "preferredTake": 1,
    },
    {
        "id": "alpha-02-confident",
        "role": "alpha",
        "speakerLabel": "Alpha",
        "voice": "Adam",
        "emotion": "confident-playful",
        "captionText": "Chuyện nhỏ! Để tui thử cho coi!",
        "takes": [
            {
                "take": 1,
                "note": "Tự tin, tinh nghịch, nhịp nhanh gọn kiểu học trò Sài Gòn",
                "parts": [
                    {"text": "[cười] Chuyện nhỏ!", "pauseAfterSec": 0.16, "atempo": 1.06},
                    {"text": "Để tui thử cho coi!", "pauseAfterSec": 0.0, "atempo": 1.07},
                ],
                "temperature": 0.84,
                "top_p": 0.95,
                "silence_p": 0.10,
                "gainDb": 1.8,
                "seed": 411,
            },
            {
                "take": 2,
                "note": "Dứt khoát, đầy năng lượng sẵn sàng phóng đi",
                "parts": [
                    {"text": "Chuyện nhỏ!", "pauseAfterSec": 0.18, "atempo": 1.05},
                    {"text": "Để tui thử cho coi!", "pauseAfterSec": 0.0, "atempo": 1.06},
                ],
                "temperature": 0.78,
                "top_p": 0.93,
                "silence_p": 0.12,
                "gainDb": 1.8,
                "seed": 522,
            },
            {
                "take": 3,
                "note": "Lém lỉnh, nhẩn nha vế đầu rồi bứt tốc vế sau",
                "parts": [
                    {"text": "Chuyện nhỏ...", "pauseAfterSec": 0.22, "atempo": 0.99},
                    {"text": "Để tui thử cho coi!", "pauseAfterSec": 0.0, "atempo": 1.08},
                ],
                "temperature": 0.90,
                "top_p": 0.96,
                "silence_p": 0.12,
                "gainDb": 1.8,
                "seed": 633,
            },
        ],
        "preferredTake": 2,
    },
    {
        "id": "alpha-03-shocked",
        "role": "alpha",
        "speakerLabel": "Alpha",
        "voice": "Adam",
        "emotion": "shocked",
        "captionText": "Ủa trời?! Cái gì vừa đẩy tui vậy?",
        "takes": [
            {
                "take": 1,
                "note": "Bật thốt sửng sốt thật sự sau cú bật ngược, dồn nhịp",
                "parts": [
                    {"text": "Ủa trời?!", "pauseAfterSec": 0.20, "atempo": 1.07},
                    {"text": "Cái gì vừa đẩy tui vậy?", "pauseAfterSec": 0.0, "atempo": 1.05},
                ],
                "temperature": 0.88,
                "top_p": 0.95,
                "silence_p": 0.10,
                "gainDb": 2.4,
                "seed": 711,
            },
            {
                "take": 2,
                "note": "Choáng váng ngơ ngác, ngắt nhẹ giữa hai vế",
                "parts": [
                    {"text": "Ủa trời!", "pauseAfterSec": 0.26, "atempo": 1.03},
                    {"text": "Cái gì... vừa đẩy tui vậy?", "pauseAfterSec": 0.0, "atempo": 1.02},
                ],
                "temperature": 0.82,
                "top_p": 0.94,
                "silence_p": 0.14,
                "gainDb": 2.2,
                "seed": 822,
            },
            {
                "take": 3,
                "note": "Tiết tấu gấp gáp, bất ngờ cao trào",
                "synthText": "Ủa trời?! Cái gì vừa đẩy tui vậy?",
                "temperature": 0.92,
                "top_p": 0.96,
                "silence_p": 0.08,
                "atempo": 1.08,
                "gainDb": 2.4,
                "seed": 933,
            },
        ],
        "preferredTake": 1,
    },
    {
        "id": "linh-04-discovery",
        "role": "linh",
        "speakerLabel": "Linh",
        "voice": "Mỹ Duyên",
        "emotion": "excited-discovery",
        "captionText": "Hình như tụi mình vừa phát hiện một bí mật bên trong nguyên tử!",
        "takes": [
            {
                "take": 1,
                "note": "Phấn khích bừng sáng, nhấn nhịp trước cụm 'một bí mật bên trong nguyên tử!'",
                "parts": [
                    {"text": "Hình như tụi mình vừa phát hiện...", "pauseAfterSec": 0.18, "atempo": 1.05},
                    {"text": "một bí mật bên trong nguyên tử!", "pauseAfterSec": 0.0, "atempo": 1.03},
                ],
                "temperature": 0.84,
                "top_p": 0.95,
                "silence_p": 0.12,
                "gainDb": 1.8,
                "seed": 1011,
            },
            {
                "take": 2,
                "note": "Reo vui liền mạch, giàu năng lượng khám phá",
                "synthText": "Hình như tụi mình vừa phát hiện một bí mật bên trong nguyên tử!",
                "temperature": 0.88,
                "top_p": 0.95,
                "silence_p": 0.10,
                "atempo": 1.06,
                "gainDb": 1.8,
                "seed": 1122,
            },
            {
                "take": 3,
                "note": "Ngạc nhiên trầm trồ rồi vỡ òa ở cuối câu",
                "parts": [
                    {"text": "Hình như...", "pauseAfterSec": 0.20, "atempo": 0.98},
                    {
                        "text": "tụi mình vừa phát hiện một bí mật bên trong nguyên tử!",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.05,
                    },
                ],
                "temperature": 0.80,
                "top_p": 0.93,
                "silence_p": 0.14,
                "gainDb": 1.6,
                "seed": 1233,
            },
        ],
        "preferredTake": 2,
    },
]


def trim_edges(wav: np.ndarray, sr: int = 48000, thresh: float = 0.006) -> np.ndarray:
    idx = np.flatnonzero(np.abs(wav) > thresh)
    if idx.size == 0:
        return wav
    pad_head = int(0.025 * sr)
    pad_tail = int(0.045 * sr)
    start = max(0, int(idx[0]) - pad_head)
    end = min(len(wav), int(idx[-1]) + pad_tail)
    return wav[start:end]


def process_prosody_ffmpeg(in_wav: Path, out_wav: Path, atempo: float, gain_db: float) -> None:
    filters = [
        f"atempo={atempo:.3f}",
        f"volume={gain_db:.2f}dB",
        "highpass=f=75",
        "afade=t=in:st=0:d=0.015",
    ]
    subprocess.run(
        [
            FFMPEG_BIN,
            "-y",
            "-v",
            "error",
            "-i",
            str(in_wav),
            "-af",
            ",".join(filters),
            "-ar",
            "48000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )


def measure_audio_stats(wav_path: Path) -> dict[str, float]:
    data, sr = sf.read(str(wav_path), dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    dur = len(data) / sr
    rms = float(np.sqrt(np.mean(np.square(data)) + 1e-12))
    rms_db = 20.0 * math.log10(max(rms, 1e-6))
    peak_db = 20.0 * math.log10(max(float(np.max(np.abs(data))), 1e-6))
    return {
        "durationSec": round(dur, 3),
        "rmsDb": round(rms_db, 2),
        "peakDb": round(peak_db, 2),
    }


def main() -> None:
    print("🎙️ Khởi tạo VieNeu-TTS v3 Turbo (48 kHz ONNX) cho phiên thu Multi-Take...")
    tts = Vieneu(mode="v3turbo")

    manifest: list[dict[str, Any]] = []

    for line in LINES_SPEC:
        line_id = line["id"]
        voice_name = line["voice"]
        takes_meta: list[dict[str, Any]] = []

        for take_cfg in line["takes"]:
            take_num = take_cfg["take"]
            take_filename = f"{line_id}_take{take_num}.wav"
            take_path = TAKES_DIR / take_filename
            if take_path.exists() and line_id != "narrator-00-intro" and "--force" not in sys.argv:
                stats = measure_audio_stats(take_path)
                takes_meta.append(
                    {
                        "take": take_num,
                        "file": f"audio/bai-21-cau-truc-hat-nhan/takes/{take_filename}",
                        "note": take_cfg["note"],
                        **stats,
                    }
                )
                print(
                    f"  ♻️ {take_filename:34s} | voice={voice_name:9s} | dur={stats['durationSec']:.2f}s | (cached)"
                )
                continue
            seed = take_cfg["seed"]
            np.random.seed(seed)
            random.seed(seed)

            raw_segments: list[np.ndarray] = []
            if "parts" in take_cfg:
                for idx, part in enumerate(take_cfg["parts"]):
                    seg_audio = tts.infer(
                        part["text"],
                        voice=voice_name,
                        temperature=take_cfg["temperature"],
                        top_p=take_cfg["top_p"],
                        silence_p=take_cfg["silence_p"],
                    )
                    seg_audio = trim_edges(np.asarray(seg_audio, dtype=np.float32), 48000)
                    tmp_in = TAKES_DIR / f"_tmp_{line_id}_t{take_num}_p{idx}_in.wav"
                    tmp_out = TAKES_DIR / f"_tmp_{line_id}_t{take_num}_p{idx}_out.wav"
                    sf.write(str(tmp_in), seg_audio, 48000)
                    process_prosody_ffmpeg(
                        tmp_in,
                        tmp_out,
                        part.get("atempo", 1.0),
                        take_cfg.get("gainDb", 0.0),
                    )
                    proc_seg, _ = sf.read(str(tmp_out), dtype="float32")
                    tmp_in.unlink(missing_ok=True)
                    tmp_out.unlink(missing_ok=True)
                    raw_segments.append(proc_seg)
                    pause_sec = float(part.get("pauseAfterSec", 0.0))
                    if pause_sec > 0:
                        raw_segments.append(np.zeros(int(pause_sec * 48000), dtype=np.float32))
                final_audio = np.concatenate(raw_segments)
            else:
                seg_audio = tts.infer(
                    take_cfg["synthText"],
                    voice=voice_name,
                    temperature=take_cfg["temperature"],
                    top_p=take_cfg["top_p"],
                    silence_p=take_cfg["silence_p"],
                )
                seg_audio = trim_edges(np.asarray(seg_audio, dtype=np.float32), 48000)
                tmp_in = TAKES_DIR / f"_tmp_{line_id}_t{take_num}_in.wav"
                tmp_out = TAKES_DIR / f"_tmp_{line_id}_t{take_num}_out.wav"
                sf.write(str(tmp_in), seg_audio, 48000)
                process_prosody_ffmpeg(
                    tmp_in,
                    tmp_out,
                    take_cfg.get("atempo", 1.0),
                    take_cfg.get("gainDb", 0.0),
                )
                final_audio, _ = sf.read(str(tmp_out), dtype="float32")
                tmp_in.unlink(missing_ok=True)
                tmp_out.unlink(missing_ok=True)

            # Fade out mượt 20ms cuối câu tránh click
            fade_len = min(len(final_audio), int(0.02 * 48000))
            if fade_len > 0:
                final_audio[-fade_len:] *= np.linspace(1.0, 0.0, fade_len, dtype=np.float32)

            take_filename = f"{line_id}_take{take_num}.wav"
            take_path = TAKES_DIR / take_filename
            sf.write(str(take_path), final_audio, 48000, subtype="PCM_16")
            stats = measure_audio_stats(take_path)

            takes_meta.append(
                {
                    "take": take_num,
                    "file": f"audio/bai-21-cau-truc-hat-nhan/takes/{take_filename}",
                    "note": take_cfg["note"],
                    **stats,
                }
            )
            print(
                f"  ✅ {take_filename:34s} | voice={voice_name:9s} | dur={stats['durationSec']:.2f}s | rms={stats['rmsDb']}dB | {take_cfg['note']}"
            )

        # Kiểm tra nếu người dùng có bỏ sẵn file WAV từ Google AI Studio thì ưu tiên dùng!
        ai_studio_override = AI_STUDIO_IMPORT_DIR / f"{line_id}.wav"
        selected_wav = SELECTED_DIR / f"{line_id}.wav"
        if ai_studio_override.exists():
            process_prosody_ffmpeg(ai_studio_override, selected_wav, 1.0, 0.0)
            chosen_source = "Google AI Studio WAV (Imported)"
            chosen_take = 0
        else:
            chosen_take = int(line["preferredTake"])
            src_take = TAKES_DIR / f"{line_id}_take{chosen_take}.wav"
            subprocess.run(["cp", str(src_take), str(selected_wav)], check=True)
            chosen_source = f"VieNeu-TTS v3 Turbo 48kHz (Take {chosen_take} - {voice_name})"

        sel_stats = measure_audio_stats(selected_wav)
        manifest.append(
            {
                "id": line_id,
                "role": line["role"],
                "speakerLabel": line["speakerLabel"],
                "voice": voice_name,
                "emotion": line["emotion"],
                "captionText": line["captionText"],
                "selectedFile": f"audio/bai-21-cau-truc-hat-nhan/selected/{line_id}.wav",
                "selectedSource": chosen_source,
                "selectedTake": chosen_take,
                "durationSec": sel_stats["durationSec"],
                "takes": takes_meta,
            }
        )

    report_path = OUT_AUDIO_DIR / "takes-report.json"
    report_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\n🎬 Đã lưu báo cáo phiên thu Multi-Take tại: {report_path}")


if __name__ == "__main__":
    main()
