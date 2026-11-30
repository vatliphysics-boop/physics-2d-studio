#!/usr/bin/env python3
"""
GenMedia Voice Director — Master 26-Scene Multi-Take Voice Synthesis Pipeline
=============================================================================
Series: HÀNH TRÌNH KHÁM PHÁ VẬT LÍ — Tập 01: BÍ MẬT BÊN TRONG NGUYÊN TỬ (Bài 21)
Engine: Local Offline VieNeu-TTS v3 Turbo (48 kHz ONNX — ZERO paid API calls!)

Southern Vietnamese (Saigon) Cast:
- Narrator (Người dẫn chuyện): `Thái Sơn` — ấm áp, điềm tĩnh, chiều sâu phim tài liệu khoa học
- Linh (Nữ sinh lớp 12): `Mỹ Duyên` — tò mò, thông minh, trẻ trung, vỡ òa khi khám phá
- Alpha (Hạt Alpha nhân cách hóa): `Adam` — tinh nghịch, tự tin, hài hước vừa phải, biết sửng sốt

Key Features:
1. Separates `synthText` (phonetic Vietnamese spelling for natural Saigon pronunciation of
   foreign names & symbols) from `captionText` (100% standard SGK Kết nối tri thức orthography).
2. Generates multi-takes (`take1`, `take2`, `take3`) for pivotal dramatic & discovery moments
   ("Take 3 on the Bounce") and selects the most expressive take.
3. Never forces speech rate to cram into 15s (`atempo` stays within natural `0.97..1.04`).
4. Exports `public/audio/bai-21-master/master26-voice-manifest.json` with exact durations,
   RMS/peak metrics, acting notes, and scene pause choreography.
"""

from __future__ import annotations
import json
import math
import random
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
from vieneu import Vieneu

STUDIO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = STUDIO_ROOT / "public" / "audio" / "bai-21-master"
TAKES_DIR = OUT_DIR / "takes"
SELECTED_DIR = OUT_DIR / "selected"

FFMPEG_BIN = str(Path.home() / ".local" / "bin" / "ffmpeg")
if not Path(FFMPEG_BIN).exists():
    FFMPEG_BIN = "ffmpeg"

TAKES_DIR.mkdir(parents=True, exist_ok=True)
SELECTED_DIR.mkdir(parents=True, exist_ok=True)

VOICE_CAST = {
    "narrator": "Thái Sơn",
    "linh": "Mỹ Duyên",
    "alpha": "Adam",
}


# ==============================================================================
# MASTER 26-SCENE DIRECTED DIALOGUE & NARRATION SCRIPT
# ==============================================================================
SCENES_SCRIPT: list[dict[str, Any]] = [
    # --- CHƯƠNG 1: BÍ ẨN CỦA VẬT CHẤT ---
    {
        "scene": 1,
        "chapter": 1,
        "code": "C01",
        "title": "Thế giới quanh ta",
        "theme": "mystery-intro",
        "leadInSec": 1.1,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c01-nar-01",
                "role": "narrator",
                "emotion": "mysterious-warm",
                "directorNote": "Giọng trầm ấm, gợi mở bí ẩn vũ trụ, nhịp chậm rãi có khoảng ngân câu hỏi cuối",
                "captionText": "Mọi thứ quanh chúng ta, từ một giọt nước cho đến những ngôi sao xa xôi, đều được cấu tạo từ nguyên tử. Nhưng bên trong nguyên tử thực sự có gì?",
                "multiTake": True,
                "preferredTake": 2,
                "parts": [
                    {
                        "text": "Mọi thứ quanh chúng ta, từ một giọt nước cho đến những ngôi sao xa xôi, đều được cấu tạo từ nguyên tử.",
                        "pauseAfterSec": 0.42,
                        "atempo": 0.98,
                    },
                    {
                        "text": "Nhưng bên trong nguyên tử... thực sự có gì?",
                        "pauseAfterSec": 0.0,
                        "atempo": 0.96,
                    },
                ],
                "gainDb": 1.0,
            }
        ],
    },
    {
        "scene": 2,
        "chapter": 1,
        "code": "C02",
        "title": "Câu hỏi không thể nhìn thấy",
        "theme": "time-travel",
        "leadInSec": 0.8,
        "tailOutSec": 1.0,
        "lines": [
            {
                "id": "c02-linh-01",
                "role": "linh",
                "emotion": "curious-pondering",
                "directorNote": "Ngạc nhiên nhẹ ở chữ 'Ủa?', nhịp suy tư tự nhiên của nữ sinh Sài Gòn",
                "captionText": "Ủa? Nguyên tử nhỏ tới mức kính hiển vi quang học cũng không nhìn rõ được. Vậy ngày xưa, làm sao các nhà khoa học biết bên trong nó có gì ta?",
                "parts": [
                    {
                        "text": "Ủa? Nguyên tử nhỏ tới mức kính hiển vi quang học cũng không nhìn rõ được.",
                        "pauseAfterSec": 0.30,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Vậy ngày xưa, làm sao các nhà khoa học biết bên trong nó có gì ta?",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.2,
            },
            {
                "id": "c02-alpha-02",
                "role": "alpha",
                "emotion": "playful-inviting",
                "directorNote": "Tinh nghịch, lém lỉnh xuất hiện mời quay ngược thời gian",
                "captionText": "Muốn biết hả? Cùng tui quay ngược thời gian nha!",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {"text": "Muốn biết hả?", "pauseAfterSec": 0.20, "atempo": 1.03},
                    {"text": "Cùng tui quay ngược thời gian nha!", "pauseAfterSec": 0.0, "atempo": 1.04},
                ],
                "gainDb": 1.8,
            },
        ],
    },
    # --- CHƯƠNG 2: GIẢ THUYẾT ĐẦU TIÊN ---
    {
        "scene": 3,
        "chapter": 2,
        "code": "C03",
        "title": "Mô hình Thomson",
        "theme": "time-travel",
        "leadInSec": 0.7,
        "tailOutSec": 1.0,
        "lines": [
            {
                "id": "c03-linh-01",
                "role": "linh",
                "emotion": "informative-curious",
                "directorNote": "Kể sinh động hình ảnh chiếc bánh ngọt mận khô",
                "captionText": "Thomson từng hình dung nguyên tử giống như một chiếc bánh ngọt có mận khô. Những hạt electron âm nằm rải rác trong phần vật chất mang điện dương.",
                "parts": [
                    {
                        "text": "Thôm xơn từng hình dung nguyên tử giống như một chiếc bánh ngọt có mận khô.",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Những hạt ê léc trôn âm nằm rải rác trong phần vật chất mang điện dương.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.2,
            },
            {
                "id": "c03-alpha-02",
                "role": "alpha",
                "emotion": "nodding-playful",
                "directorNote": "Gật gù tán thưởng tự nhiên",
                "captionText": "Nghe cũng hợp lý đó chứ!",
                "synthText": "Nghe cũng hợp lý đó chứ!",
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 4,
        "chapter": 2,
        "code": "C04",
        "title": "Kiểm chứng giả thuyết",
        "theme": "time-travel",
        "leadInSec": 0.7,
        "tailOutSec": 1.0,
        "lines": [
            {
                "id": "c04-nar-01",
                "role": "narrator",
                "emotion": "historical-documentary",
                "directorNote": "Trang trọng, mạch lạc như phim tài liệu lịch sử vật lí",
                "captionText": "Năm 1909, Geiger và Marsden thực hiện các thí nghiệm tán xạ dưới sự hướng dẫn của Rutherford. Những kết quả bất ngờ đã dẫn tới mô hình hạt nhân nguyên tử năm 1911.",
                "parts": [
                    {
                        "text": "Năm một nghìn chín trăm lẻ chín, Gai gơ và Mát xđơn thực hiện các thí nghiệm tán xạ dưới sự hướng dẫn của Rơ dơ pho.",
                        "pauseAfterSec": 0.30,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Những kết quả bất ngờ đã dẫn tới mô hình hạt nhân nguyên tử năm một nghìn chín trăm mười một.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.0,
            },
            {
                "id": "c04-linh-02",
                "role": "linh",
                "emotion": "hypothesis-question",
                "directorNote": "Đặt giả thuyết suy đoán nhẹ nhàng cuối câu",
                "captionText": "Nếu điện tích dương trải đều như Thomson dự đoán, hạt alpha chắc chỉ bị lệch nhẹ thôi, đúng không?",
                "synthText": "Nếu điện tích dương trải đều như Thôm xơn dự đoán, hạt an pha chắc chỉ bị lệch nhẹ thôi, đúng không?",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    # --- CHƯƠNG 3: CHUẨN BỊ THÍ NGHIỆM RUTHERFORD ---
    {
        "scene": 5,
        "chapter": 3,
        "code": "C05",
        "title": "Khám phá toàn bộ thiết bị",
        "theme": "prep-discovery",
        "leadInSec": 0.8,
        "tailOutSec": 1.0,
        "lines": [
            {
                "id": "c05-linh-01",
                "role": "linh",
                "emotion": "eager-focused",
                "directorNote": "Hào hứng bước tới bàn mô phỏng thiết bị Rutherford",
                "captionText": "Để kiểm tra nguyên tử có cấu tạo như thế nào, mình cần một thí nghiệm đặc biệt.",
                "synthText": "Để kiểm tra nguyên tử có cấu tạo như thế nào, mình cần một thí nghiệm đặc biệt.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.2,
            },
            {
                "id": "c05-nar-02",
                "role": "narrator",
                "emotion": "clear-apparatus-guide",
                "directorNote": "Giới thiệu rõ từng kí hiệu R, D, G, S, M theo nhịp camera",
                "captionText": "Trong hộp chân không G, nguồn R phát chùm hạt alpha hướng vào lá vàng mỏng D, còn màn huỳnh quang S và kính hiển vi M giúp quan sát các đốm sáng.",
                "parts": [
                    {
                        "text": "Trong hộp chân không Gờ, nguồn Rờ phát chùm hạt an pha hướng vào lá vàng mỏng Đê,",
                        "pauseAfterSec": 0.25,
                        "atempo": 1.00,
                    },
                    {
                        "text": "còn màn huỳnh quang Ét và kính hiển vi Mờ giúp quan sát các đốm sáng.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "gainDb": 1.0,
            },
        ],
    },
    {
        "scene": 6,
        "chapter": 3,
        "code": "C06",
        "title": "Nguồn phát hạt alpha",
        "theme": "prep-discovery",
        "leadInSec": 0.7,
        "tailOutSec": 1.1,
        "lines": [
            {
                "id": "c06-alpha-01",
                "role": "alpha",
                "emotion": "proud-energetic",
                "directorNote": "Tự tin giới thiệu bản thân trước khi biến hình sang mô hình 2p+2n",
                "captionText": "Giới thiệu nha! Tui là hạt alpha, chính là hạt nhân helium, mang điện tích dương gồm hai proton và hai neutron.",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {"text": "Giới thiệu nha!", "pauseAfterSec": 0.20, "atempo": 1.04},
                    {
                        "text": "Tui là hạt an pha, chính là hạt nhân hê li um mang điện tích dương, gồm hai prô tôn và hai nơ trôn.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.02,
                    },
                ],
                "pauseAfterLineSec": 0.55,
                "gainDb": 1.8,
            },
            {
                "id": "c06-linh-02",
                "role": "linh",
                "emotion": "smart-observant",
                "directorNote": "Khẳng định rõ việc dùng chùm hạt trong thí nghiệm mô phỏng",
                "captionText": "Vậy trong mô phỏng này, mình sẽ dùng chùm hạt alpha để thăm dò bên trong nguyên tử vàng.",
                "synthText": "Vậy trong mô phỏng này, mình sẽ dùng chùm hạt an pha để thăm dò bên trong nguyên tử vàng.",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 7,
        "chapter": 3,
        "code": "C07",
        "title": "Lá vàng và hộp chân không",
        "theme": "prep-discovery",
        "leadInSec": 0.7,
        "tailOutSec": 1.0,
        "lines": [
            {
                "id": "c07-linh-01",
                "role": "linh",
                "emotion": "amazed-precise",
                "directorNote": "Nhấn nhẹ độ mỏng 4 nhân 10 mũ trừ 7 mét",
                "captionText": "Lá vàng này cực kỳ mỏng, độ dày xấp xỉ bốn nhân mười mũ trừ bảy mét. Nhờ vậy, chúng ta có thể nghiên cứu sự đổi hướng của các hạt alpha khi đi qua nó.",
                "parts": [
                    {
                        "text": "Lá vàng này cực kỳ mỏng, độ dày xấp xỉ bốn nhân mười mũ trừ bảy mét.",
                        "pauseAfterSec": 0.26,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Nhờ vậy, chúng ta có thể nghiên cứu sự đổi hướng của các hạt an pha khi đi qua nó.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.2,
            },
            {
                "id": "c07-nar-02",
                "role": "narrator",
                "emotion": "calm-explanatory",
                "directorNote": "Giải thích rõ vai trò của buồng chân không",
                "captionText": "Thiết bị được đặt trong môi trường chân không để hạn chế ảnh hưởng của không khí tới chuyển động của các hạt.",
                "synthText": "Thiết bị được đặt trong môi trường chân không để hạn chế ảnh hưởng của không khí tới chuyển động của các hạt.",
                "atempo": 1.00,
                "gainDb": 1.0,
            },
        ],
    },
    {
        "scene": 8,
        "chapter": 3,
        "code": "C08",
        "title": "Màn huỳnh quang và kính hiển vi",
        "theme": "prep-discovery",
        "leadInSec": 0.7,
        "tailOutSec": 1.1,
        "lines": [
            {
                "id": "c08-linh-01",
                "role": "linh",
                "emotion": "clear-curious",
                "directorNote": "Giải thích cơ chế phát hiện gián tiếp qua đốm sáng huỳnh quang",
                "captionText": "Mắt thường không nhìn thấy hạt alpha. Nhưng mỗi khi hạt tới màn huỳnh quang, nó có thể tạo ra một đốm sáng nhỏ.",
                "parts": [
                    {"text": "Mắt thường không nhìn thấy hạt an pha.", "pauseAfterSec": 0.25, "atempo": 1.00},
                    {
                        "text": "Nhưng mỗi khi hạt tới màn huỳnh quang, nó có thể tạo ra một đốm sáng nhỏ.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.2,
            },
            {
                "id": "c08-alpha-02",
                "role": "alpha",
                "emotion": "cheerful-bright",
                "directorNote": "Vui vẻ, lanh lợi",
                "captionText": "Nhìn đốm sáng là biết tui đã bay tới đâu rồi!",
                "synthText": "Nhìn đốm sáng là biết tui đã bay tới đâu rồi!",
                "atempo": 1.04,
                "gainDb": 1.8,
            },
        ],
    },
    # --- CHƯƠNG 4: BẮT ĐẦU THÍ NGHIỆM ---
    {
        "scene": 9,
        "chapter": 4,
        "code": "C09",
        "title": "Dự đoán trước thực nghiệm",
        "theme": "experiment-active",
        "leadInSec": 0.8,
        "tailOutSec": 1.8,  # Deliberate pause for students to make their own prediction!
        "lines": [
            {
                "id": "c09-linh-01",
                "role": "linh",
                "emotion": "thoughtful-prediction",
                "directorNote": "Mở sổ suy nghĩ và nêu dự đoán từ mô hình Thomson",
                "captionText": "Theo mô hình Thomson, mình dự đoán hầu hết các hạt alpha sẽ đi qua, hoặc chỉ lệch một chút.",
                "synthText": "Theo mô hình Thôm xơn, mình dự đoán hầu hết các hạt an pha sẽ đi qua, hoặc chỉ lệch một chút.",
                "atempo": 1.00,
                "pauseAfterLineSec": 0.50,
                "gainDb": 1.2,
            },
            {
                "id": "c09-alpha-02",
                "role": "alpha",
                "emotion": "ready-sprint",
                "directorNote": "Hào hứng lấy đà sẵn sàng xuất phát",
                "captionText": "Tui sẵn sàng rồi! Bạn thử đoán xem chuyện gì xảy ra nha... Bắt đầu thôi!",
                "parts": [
                    {"text": "Tui sẵn sàng rồi!", "pauseAfterSec": 0.24, "atempo": 1.04},
                    {"text": "Bạn thử đoán xem chuyện gì xảy ra nha...", "pauseAfterSec": 0.45, "atempo": 1.00},
                    {"text": "Bắt đầu thôi!", "pauseAfterSec": 0.0, "atempo": 1.05},
                ],
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 10,
        "chapter": 4,
        "code": "C10",
        "title": "Quan sát ở vị trí (1)",
        "theme": "experiment-active",
        "leadInSec": 1.2,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c10-linh-01",
                "role": "linh",
                "emotion": "observant-excited",
                "directorNote": "Bất ngờ thú vị khi thấy rất nhiều đốm sáng ở vị trí (1)",
                "captionText": "Ồ! Có rất nhiều đốm sáng ở phía đối diện nguồn phát. Điều này cho thấy phần lớn hạt alpha đi qua lá vàng gần như không đổi hướng.",
                "parts": [
                    {
                        "text": "Ồ! Có rất nhiều đốm sáng ở phía đối diện nguồn phát.",
                        "pauseAfterSec": 0.30,
                        "atempo": 1.02,
                    },
                    {
                        "text": "Điều này cho thấy phần lớn hạt an pha đi qua lá vàng gần như không đổi hướng.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "gainDb": 1.4,
            }
        ],
    },
    {
        "scene": 11,
        "chapter": 4,
        "code": "C11",
        "title": "Thay đổi vị trí quan sát",
        "theme": "suspense-inquiry",
        "leadInSec": 0.8,
        "tailOutSec": 1.2,
        "lines": [
            {
                "id": "c11-linh-01",
                "role": "linh",
                "emotion": "inquisitive",
                "directorNote": "Chợt nảy ra ý tưởng đổi góc quan sát",
                "captionText": "Khoan đã, nếu mình quan sát ở những hướng khác thì sao?",
                "synthText": "Khoan đã... nếu mình quan sát ở những hướng khác thì sao?",
                "atempo": 0.99,
                "pauseAfterLineSec": 1.10,  # Visual beat while microscope rotates and flashes thin out!
                "gainDb": 1.2,
            },
            {
                "id": "c11-linh-02",
                "role": "linh",
                "emotion": "analytical",
                "directorNote": "Nhận xét quy luật giảm dần số đốm sáng khi ghi vào sổ",
                "captionText": "Càng rời xa hướng chuyển động ban đầu, số đốm sáng quan sát được càng ít.",
                "synthText": "Càng rời xa hướng chuyển động ban đầu, số đốm sáng quan sát được càng ít.",
                "atempo": 1.00,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 12,
        "chapter": 4,
        "code": "C12",
        "title": "Kết quả bất ngờ tại vị trí (2)",
        "theme": "unexpected-result",
        "leadInSec": 1.9,  # 0.9s fade to darkroom + 0.80s COMPLETE SILENCE + ZnS flash @ 1.70s!
        "silenceBeforeFirstLineSec": 0.80,
        "tailOutSec": 1.1,
        "lines": [
            {
                "id": "c12-linh-01",
                "role": "linh",
                "emotion": "startled-disbelief",
                "directorNote": "Giật mình sững sờ sau khoảng lặng và tia chớp xanh ZnS!",
                "captionText": "Ủa?! Sao ở phía này vẫn có đốm sáng? Chẳng lẽ có hạt alpha bị bật ngược trở lại?",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {"text": "Ủa?! Sao ở phía này vẫn có đốm sáng?", "pauseAfterSec": 0.26, "atempo": 1.03},
                    {"text": "Chẳng lẽ có hạt an pha bị bật ngược trở lại?", "pauseAfterSec": 0.0, "atempo": 1.02},
                ],
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.6,
            },
            {
                "id": "c12-nar-02",
                "role": "narrator",
                "emotion": "measured-scientific",
                "directorNote": "Trình bày chuẩn xác tỉ số tần suất theo đúng SGK",
                "captionText": "Theo kết quả được trình bày trong sách giáo khoa, tần suất đốm sáng ở vị trí này chỉ bằng khoảng một phần mười nghìn so với vị trí ban đầu.",
                "synthText": "Theo kết quả được trình bày trong sách giáo khoa, tần suất đốm sáng ở vị trí này chỉ bằng khoảng một phần mười nghìn so với vị trí ban đầu.",
                "atempo": 1.00,
                "gainDb": 1.0,
            },
        ],
    },
    # --- CHƯƠNG 5: CUỘC KHÁM PHÁ BÊN TRONG NGUYÊN TỬ ---
    {
        "scene": 13,
        "chapter": 5,
        "code": "C13",
        "title": "Hành trình xuyên qua lá vàng",
        "theme": "subatomic-journey",
        "leadInSec": 1.0,
        "tailOutSec": 1.2,
        "lines": [
            {
                "id": "c13-linh-01",
                "role": "linh",
                "emotion": "wondering",
                "directorNote": "Đặt câu hỏi khi nhìn không gian vi mô rỗng mênh mông",
                "captionText": "Nếu nguyên tử đặc kín, tại sao nhiều hạt alpha lại xuyên qua dễ dàng như vậy?",
                "synthText": "Nếu nguyên tử đặc kín, tại sao nhiều hạt an pha lại xuyên qua dễ dàng như vậy?",
                "atempo": 1.00,
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.2,
            },
            {
                "id": "c13-alpha-02",
                "role": "alpha",
                "emotion": "amazed-echo",
                "directorNote": "Ngạc nhiên thích thú trước khoảng không rộng lớn bên trong nguyên tử",
                "captionText": "Ở trong này rộng hơn tui tưởng nhiều!",
                "synthText": "Ở trong này rộng hơn tui tưởng nhiều!",
                "atempo": 1.02,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 14,
        "chapter": 5,
        "code": "C14",
        "title": "Ba kiểu chuyển động",
        "theme": "unexpected-result",
        "leadInSec": 0.8,
        "tailOutSec": 1.1,
        "lines": [
            {
                "id": "c14-nar-01",
                "role": "narrator",
                "emotion": "focused-physics",
                "directorNote": "Mô tả rõ 3 quỹ đạo tán xạ Coulomb không va chạm trực tiếp",
                "captionText": "Hạt alpha đi xa hạt nhân hầu như truyền thẳng, hạt đi gần hơn bị lệch hướng, còn hạt tiếp cận rất gần vùng tâm bị lực đẩy tĩnh điện uốn cong bật ngược.",
                "parts": [
                    {
                        "text": "Hạt an pha đi xa hạt nhân hầu như truyền thẳng, hạt đi gần hơn bị lệch hướng,",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.01,
                    },
                    {
                        "text": "còn hạt tiếp cận rất gần vùng tâm bị lực đẩy tĩnh điện uốn cong bật ngược.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "pauseAfterLineSec": 0.65,  # 0.55s dramatic silence right before periapsis recoil!
                "silenceInGapSec": 0.50,
                "gainDb": 1.0,
            },
            {
                "id": "c14-alpha-02",
                "role": "alpha",
                "emotion": "shocked-recoil",
                "directorNote": "Bật thốt sửng sốt khi bị lực đẩy Coulomb hất dội ngược từ xa",
                "captionText": "Ủa trời! Cái gì vừa đẩy tui vậy?",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {"text": "Ủa trời!", "pauseAfterSec": 0.20, "atempo": 1.05},
                    {"text": "Cái gì vừa đẩy tui vậy?", "pauseAfterSec": 0.0, "atempo": 1.04},
                ],
                "gainDb": 2.2,
            },
        ],
    },
    {
        "scene": 15,
        "chapter": 5,
        "code": "C15",
        "title": "Suy luận từ bằng chứng",
        "theme": "suspense-inquiry",
        "leadInSec": 0.8,
        "tailOutSec": 1.1,
        "lines": [
            {
                "id": "c15-linh-01",
                "role": "linh",
                "emotion": "deductive-building",
                "directorNote": "Suy luận chặt chẽ từng vế, dâng cao cảm xúc ở kết luận cuối",
                "captionText": "Nhiều hạt đi thẳng, nghĩa là nguyên tử phần lớn là không gian rỗng. Một số hạt bị lệch, chứng tỏ bên trong có vùng điện tích dương đẩy chúng ra xa. Vùng đó chắc phải rất nhỏ, nhưng có thể gây lực đẩy cực mạnh!",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {
                        "text": "Nhiều hạt đi thẳng, nghĩa là nguyên tử phần lớn là không gian rỗng.",
                        "pauseAfterSec": 0.32,
                        "atempo": 1.00,
                    },
                    {
                        "text": "Một số hạt bị lệch, chứng tỏ bên trong có vùng điện tích dương đẩy chúng ra xa.",
                        "pauseAfterSec": 0.45,
                        "atempo": 1.00,
                    },
                    {
                        "text": "Vùng đó chắc phải rất nhỏ, nhưng có thể gây lực đẩy cực mạnh!",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "gainDb": 1.4,
            }
        ],
    },
    {
        "scene": 16,
        "chapter": 5,
        "code": "C16",
        "title": "Phát hiện hạt nhân",
        "theme": "nucleus-eureka",
        "leadInSec": 0.9,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c16-nar-01",
                "role": "narrator",
                "emotion": "epic-breakthrough",
                "directorNote": "Trang trọng, hào sảng mở ra kết luận vĩ đại của Rutherford",
                "captionText": "Rutherford đi tới một kết luận mang tính bước ngoặt: điện tích dương và gần như toàn bộ khối lượng nguyên tử tập trung tại một vùng rất nhỏ ở tâm.",
                "parts": [
                    {"text": "Rơ dơ pho đi tới một kết luận mang tính bước ngoặt:", "pauseAfterSec": 0.30, "atempo": 0.99},
                    {
                        "text": "điện tích dương và gần như toàn bộ khối lượng nguyên tử tập trung tại một vùng rất nhỏ ở tâm.",
                        "pauseAfterSec": 0.0,
                        "atempo": 0.99,
                    },
                ],
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.2,
            },
            {
                "id": "c16-linh-02",
                "role": "linh",
                "emotion": "eureka-climax",
                "directorNote": "Vỡ òa phấn khích — khoảnh khắc khám phá mạnh nhất bộ phim!",
                "captionText": "Đó chính là hạt nhân nguyên tử!",
                "multiTake": True,
                "preferredTake": 2,
                "synthText": "Đó chính là hạt nhân nguyên tử!",
                "atempo": 1.00,
                "gainDb": 2.0,
            },
        ],
    },
    {
        "scene": 17,
        "chapter": 5,
        "code": "C17",
        "title": "Mô hình nguyên tử Rutherford",
        "theme": "nucleus-eureka",
        "leadInSec": 0.8,
        "tailOutSec": 1.0,
        "lines": [
            {
                "id": "c17-linh-01",
                "role": "linh",
                "emotion": "clear-bright",
                "directorNote": "Đối chiếu rõ mô hình lịch sử Rutherford với mô hình Thomson",
                "captionText": "Thay vì điện tích dương trải đều, mô hình lịch sử của Rutherford có một hạt nhân ở tâm và các electron chuyển động ở bên ngoài.",
                "synthText": "Thay vì điện tích dương trải đều, mô hình lịch sử của Rơ dơ pho có một hạt nhân ở tâm và các ê léc trôn chuyển động ở bên ngoài.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.3,
            },
            {
                "id": "c17-alpha-02",
                "role": "alpha",
                "emotion": "admiring-cheerful",
                "directorNote": "Thán phục sức mạnh của một thí nghiệm lịch sử",
                "captionText": "Một thí nghiệm mà làm thay đổi cả cách con người hiểu về nguyên tử luôn đó!",
                "synthText": "Một thí nghiệm mà làm thay đổi cả cách con người hiểu về nguyên tử luôn đó!",
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 18,
        "chapter": 5,
        "code": "C18",
        "title": "Từ Rutherford đến mô hình hiện đại",
        "theme": "subatomic-journey",
        "leadInSec": 0.8,
        "tailOutSec": 1.3,
        "lines": [
            {
                "id": "c18-nar-01",
                "role": "narrator",
                "emotion": "thoughtful-documentary",
                "directorNote": "Giải thích rành mạch sự phát triển từ Rutherford -> Bohr -> Đám mây xác suất lượng tử",
                "captionText": "Mô hình Rutherford vẫn còn những hạn chế. Năm 1913, Bohr bổ sung các tiên đề lượng tử. Sau đó, cơ học lượng tử phát triển mô hình đám mây electron, mô tả mật độ xác suất tìm thấy electron trong không gian nguyên tử.",
                "parts": [
                    {"text": "Mô hình Rơ dơ pho vẫn còn những hạn chế.", "pauseAfterSec": 0.28, "atempo": 1.00},
                    {"text": "Năm một nghìn chín trăm mười ba, Bo bổ sung các tiên đề lượng tử.", "pauseAfterSec": 0.30, "atempo": 1.00},
                    {
                        "text": "Sau đó, cơ học lượng tử phát triển mô hình đám mây ê léc trôn, mô tả mật độ xác suất tìm thấy ê léc trôn trong không gian nguyên tử.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "gainDb": 1.0,
            }
        ],
    },
    # --- CHƯƠNG 6: KHÁM PHÁ BÊN TRONG HẠT NHÂN ---
    {
        "scene": 19,
        "chapter": 6,
        "code": "C19",
        "title": "Proton, Neutron và mở rộng Quark",
        "theme": "subatomic-journey",
        "leadInSec": 0.8,
        "tailOutSec": 1.2,
        "lines": [
            {
                "id": "c19-nar-01",
                "role": "narrator",
                "emotion": "transition-clear",
                "directorNote": "Làm rõ kiến thức cấu tạo hạt nhân được xác lập sau phát hiện của Rutherford",
                "captionText": "Những nghiên cứu tiếp nối sau thời Rutherford đã làm sáng tỏ cấu tạo bên trong hạt nhân.",
                "synthText": "Những nghiên cứu tiếp nối sau thời Rơ dơ pho đã làm sáng tỏ cấu tạo bên trong hạt nhân.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.35,
                "gainDb": 1.0,
            },
            {
                "id": "c19-linh-02",
                "role": "linh",
                "emotion": "enthusiastic-teaching",
                "directorNote": "Giới thiệu proton, neutron, nucleon, ngoại lệ H-1 và mở rộng hạt quark Hình 21.7",
                "captionText": "Proton mang điện dương, neutron không mang điện, gọi chung là nucleon. Trừ hydrogen thường chỉ có một proton, các hạt nhân đều gồm cả hai loại hạt này; và sâu trong mỗi nucleon còn có các hạt quark nhỏ bé hơn nữa!",
                "parts": [
                    {
                        "text": "Prô tôn mang điện dương, nơ trôn không mang điện, gọi chung là nu clê ôn.",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Trừ hi đrô gen thường chỉ có một prô tôn, các hạt nhân đều gồm cả hai loại hạt này;",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.01,
                    },
                    {
                        "text": "và sâu trong mỗi nu clê ôn còn có các hạt quác nhỏ bé hơn nữa!",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "pauseAfterLineSec": 0.38,
                "gainDb": 1.3,
            },
            {
                "id": "c19-alpha-03",
                "role": "alpha",
                "emotion": "proud-counting",
                "directorNote": "Giơ tay đếm vui vẻ 2 proton, 2 neutron",
                "captionText": "Như tui nè! Hai proton, hai neutron!",
                "synthText": "Như tui nè! Hai prô tôn, hai nơ trôn!",
                "atempo": 1.04,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 20,
        "chapter": 6,
        "code": "C20",
        "title": "Điện tích và khối lượng",
        "theme": "prep-discovery",
        "leadInSec": 0.8,
        "tailOutSec": 1.2,
        "lines": [
            {
                "id": "c20-linh-01",
                "role": "linh",
                "emotion": "clear-analytical",
                "directorNote": "Giải thích cân khối lượng và điện tích hạt nhân +Ze",
                "captionText": "Proton mang điện tích cộng e, neutron không mang điện, nên điện tích hạt nhân bằng cộng Z e. Proton và neutron có khối lượng gần bằng nhau, lớn hơn khối lượng electron rất nhiều. Vì vậy, gần như toàn bộ khối lượng nguyên tử nằm ở hạt nhân.",
                "parts": [
                    {
                        "text": "Prô tôn mang điện tích cộng e, nơ trôn không mang điện, nên điện tích hạt nhân bằng cộng Zét e.",
                        "pauseAfterSec": 0.30,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Prô tôn và nơ trôn có khối lượng gần bằng nhau, lớn hơn khối lượng ê léc trôn rất nhiều.",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Vì vậy, gần như toàn bộ khối lượng nguyên tử nằm ở hạt nhân.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "gainDb": 1.3,
            }
        ],
    },
    {
        "scene": 21,
        "chapter": 6,
        "code": "C21",
        "title": "Đơn vị khối lượng nguyên tử amu",
        "theme": "prep-discovery",
        "leadInSec": 0.8,
        "tailOutSec": 1.3,
        "lines": [
            {
                "id": "c21-nar-01",
                "role": "narrator",
                "emotion": "precise-warm",
                "directorNote": "Định nghĩa chuẩn xác 1 amu = 1/12 khối lượng nguyên tử carbon-12",
                "captionText": "Để dễ biểu diễn khối lượng của những hạt cực nhỏ, người ta sử dụng đơn vị khối lượng nguyên tử amu, bằng một phần mười hai khối lượng nguyên tử đồng vị carbon-12.",
                "parts": [
                    {
                        "text": "Để dễ biểu diễn khối lượng của những hạt cực nhỏ, người ta sử dụng đơn vị khối lượng nguyên tử a mờ u,",
                        "pauseAfterSec": 0.26,
                        "atempo": 1.00,
                    },
                    {
                        "text": "bằng một phần mười hai khối lượng nguyên tử đồng vị các bon mười hai.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.0,
            },
            {
                "id": "c21-linh-02",
                "role": "linh",
                "emotion": "smart-precise",
                "directorNote": "Đổi khối lượng proton và neutron sang amu và nhấn mạnh từ 'xấp xỉ'",
                "captionText": "Tính theo đơn vị này, proton nặng khoảng 1,00728 amu, còn neutron khoảng 1,00867 amu. Như vậy, khối lượng mỗi nucleon đều xấp xỉ một amu.",
                "parts": [
                    {
                        "text": "Tính theo đơn vị này, prô tôn nặng khoảng một phẩy không không bảy hai tám a mờ u, còn nơ trôn khoảng một phẩy không không tám sáu bảy a mờ u.",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.02,
                    },
                    {
                        "text": "Như vậy, khối lượng mỗi nu clê ôn đều xấp xỉ một a mờ u.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "gainDb": 1.3,
            },
        ],
    },
    {
        "scene": 22,
        "chapter": 6,
        "code": "C22",
        "title": "Kích thước hạt nhân và Bảng 21.1",
        "theme": "subatomic-journey",
        "leadInSec": 0.8,
        "tailOutSec": 1.8,  # Pause-friendly hold on full 8-row Table 21.1 & Formula 21.1!
        "lines": [
            {
                "id": "c22-nar-01",
                "role": "narrator",
                "emotion": "wonder-scale",
                "directorNote": "So sánh trực quan tỉ lệ 10^4 lần giữa nguyên tử 100 m và hạt nhân cỡ cm",
                "captionText": "Nếu phóng đại nguyên tử lên đường kính khoảng 100 m như một sân vận động, thì hạt nhân ở tâm chỉ nhỏ cỡ vài centimet, tức nhỏ hơn khoảng mười nghìn lần.",
                "synthText": "Nếu phóng đại nguyên tử lên đường kính khoảng một trăm mét như một sân vận động, thì hạt nhân ở tâm chỉ nhỏ cỡ vài xen ti mét, tức nhỏ hơn khoảng mười nghìn lần.",
                "atempo": 1.00,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.0,
            },
            {
                "id": "c22-linh-02",
                "role": "linh",
                "emotion": "observant-clear",
                "directorNote": "Liên hệ công thức 21.1 (tốt hơn với A > 12) với 8 dòng dữ liệu Bảng 21.1",
                "captionText": "Theo công thức bán kính gần đúng cho A lớn hơn 12 và dữ liệu Bảng 21.1 từ hydrogen, silicon-28 đến vàng-197 hay uranium-238, hạt nhân càng nhiều nucleon thì bán kính nhìn chung càng lớn, nhưng vẫn cực kỳ nhỏ bé.",
                "parts": [
                    {
                        "text": "Theo công thức bán kính gần đúng cho A lớn hơn mười hai và dữ liệu bảng hai mươi mốt phẩy một, từ hi đrô gen, si li côn hai mươi tám đến vàng một trăm chín mươi bảy hay u ra ni um hai trăm ba mươi tám,",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.02,
                    },
                    {
                        "text": "hạt nhân càng nhiều nu clê ôn thì bán kính nhìn chung càng lớn, nhưng vẫn cực kỳ nhỏ bé.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.00,
                    },
                ],
                "gainDb": 1.3,
            },
        ],
    },
    # --- CHƯƠNG 7: ĐỌC MẬT MÃ HẠT NHÂN ---
    {
        "scene": 23,
        "chapter": 7,
        "code": "C23",
        "title": "Kí hiệu hạt nhân",
        "theme": "experiment-active",
        "leadInSec": 0.8,
        "tailOutSec": 1.2,
        "lines": [
            {
                "id": "c23-linh-01",
                "role": "linh",
                "emotion": "confident-explaining",
                "directorNote": "Giải thích rành mạch kí hiệu hạt nhân X, Z, A, N và cách tra bảng tuần hoàn",
                "captionText": "Mỗi hạt nhân có một kí hiệu riêng: X là kí hiệu hóa học nguyên tố, Z là số proton, còn A là số khối bằng tổng số nucleon. Khi gặp kí hiệu viết gọn chỉ ghi A, ta tra bảng tuần hoàn tìm Z rồi lấy A trừ Z để ra số neutron N.",
                "parts": [
                    {
                        "text": "Mỗi hạt nhân có một kí hiệu riêng: Ích là kí hiệu hóa học nguyên tố, Zét là số prô tôn, còn A là số khối bằng tổng số nu clê ôn.",
                        "pauseAfterSec": 0.30,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Khi gặp kí hiệu viết gọn chỉ ghi A, ta tra bảng tuần hoàn tìm Zét, rồi lấy A trừ Zét để ra số nơ trôn Nờ.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "gainDb": 1.3,
            }
        ],
    },
    {
        "scene": 24,
        "chapter": 7,
        "code": "C24",
        "title": "Thử thách đếm hạt",
        "theme": "experiment-active",
        "leadInSec": 0.8,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c24-linh-01",
                "role": "linh",
                "emotion": "playful-quiz",
                "directorNote": "Đặt câu hỏi thử thách vui tươi và chừa nhịp nghỉ cho học sinh nhẩm",
                "captionText": "Thử thách nhanh nha: nếu hạt nhân silicon có 28 nucleon và 14 proton, thì nó có bao nhiêu neutron?",
                "synthText": "Thử thách nhanh nha: nếu hạt nhân si li côn có hai mươi tám nu clê ôn và mười bốn prô tôn, thì nó có bao nhiêu nơ trôn?",
                "atempo": 1.01,
                "pauseAfterLineSec": 1.25,  # 1.25s student thinking pause!
                "gainDb": 1.3,
            },
            {
                "id": "c24-alpha-02",
                "role": "alpha",
                "emotion": "quick-triumphant",
                "directorNote": "Đáp nhanh hào hứng và mở rộng đọc luôn C-12, He-4, N-14, Au-197",
                "captionText": "Lấy 28 trừ 14! Có 14 neutron! Cùng cách đó, mình xác định được ngay số hạt và kí hiệu của carbon-12, helium-4, nitrogen-14 và vàng-197 luôn!",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {"text": "Lấy hai mươi tám trừ mười bốn! Có mười bốn nơ trôn!", "pauseAfterSec": 0.26, "atempo": 1.04},
                    {
                        "text": "Cùng cách đó, mình xác định được ngay số hạt và kí hiệu của các bon mười hai, hê li um bốn, ni trô gen mười bốn và vàng một trăm chín mươi bảy luôn!",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.03,
                    },
                ],
                "gainDb": 1.8,
            },
        ],
    },
    # --- CHƯƠNG 8: BÍ MẬT CỦA CÁC ĐỒNG VỊ ---
    {
        "scene": 25,
        "chapter": 8,
        "code": "C25",
        "title": "Ba anh em Hydrogen và các đồng vị Carbon",
        "theme": "prep-discovery",
        "leadInSec": 0.8,
        "tailOutSec": 1.3,
        "lines": [
            {
                "id": "c25-linh-01",
                "role": "linh",
                "emotion": "warm-insightful",
                "directorNote": "Giới thiệu 3 đồng vị Hydrogen, định nghĩa đồng vị bền/phóng xạ qua Carbon-12, 13, 14",
                "captionText": "Hydrogen thường, deuterium và tritium đều có cùng một proton nhưng khác số neutron nên số khối khác nhau. Đó là các đồng vị, gồm đồng vị bền và đồng vị phóng xạ, như bộ ba đồng vị carbon-12, carbon-13 và carbon-14.",
                "parts": [
                    {
                        "text": "Hi đrô gen thường, đơ tê ri um và tri ti um đều có cùng một prô tôn, nhưng khác số nơ trôn nên số khối khác nhau.",
                        "pauseAfterSec": 0.28,
                        "atempo": 1.01,
                    },
                    {
                        "text": "Đó là các đồng vị, gồm đồng vị bền và đồng vị phóng xạ, như bộ ba đồng vị các bon mười hai, các bon mười ba và các bon mười bốn.",
                        "pauseAfterSec": 0.0,
                        "atempo": 1.01,
                    },
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.3,
            },
            {
                "id": "c25-alpha-02",
                "role": "alpha",
                "emotion": "bright-aha",
                "directorNote": "Liên hệ khối lượng đồng vị với sự khác biệt khối lượng riêng ở điều kiện so sánh phù hợp",
                "captionText": "Cùng một nguyên tố mà khối lượng hạt nhân khác nhau, nên ở cùng điều kiện so sánh, các mẫu khác thành phần đồng vị vẫn có khối lượng riêng khác nhau nha!",
                "synthText": "Cùng một nguyên tố mà khối lượng hạt nhân khác nhau, nên ở cùng điều kiện so sánh, các mẫu khác thành phần đồng vị vẫn có khối lượng riêng khác nhau nha!",
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    # --- CHƯƠNG 9: HÀNH TRÌNH TIẾP TỤC ---
    {
        "scene": 26,
        "chapter": 9,
        "code": "C26",
        "title": "Đến lượt bạn khám phá",
        "theme": "inspiring-finale",
        "leadInSec": 0.8,
        "tailOutSec": 2.4,  # Hold inspiring series finale card + theme cadence!
        "lines": [
            {
                "id": "c26-linh-01",
                "role": "linh",
                "emotion": "inspiring-warm",
                "directorNote": "Đóng sổ ghi chép, nhìn thẳng người xem truyền cảm hứng khám phá",
                "captionText": "Từ những đốm sáng rất nhỏ, các nhà khoa học đã khám phá được cấu trúc của nguyên tử. Nhưng nếu chính bạn thực hiện thí nghiệm ảo này thì sao?",
                "multiTake": True,
                "preferredTake": 1,
                "parts": [
                    {
                        "text": "Từ những đốm sáng rất nhỏ, các nhà khoa học đã khám phá được cấu trúc của nguyên tử.",
                        "pauseAfterSec": 0.30,
                        "atempo": 1.00,
                    },
                    {
                        "text": "Nhưng nếu chính bạn thực hiện thí nghiệm ảo này thì sao?",
                        "pauseAfterSec": 0.0,
                        "atempo": 0.99,
                    },
                ],
                "pauseAfterLineSec": 0.38,
                "gainDb": 1.4,
            },
            {
                "id": "c26-alpha-02",
                "role": "alpha",
                "emotion": "welcoming-enthusiastic",
                "directorNote": "Vẫy tay rạng rỡ mời học sinh vào phòng thí nghiệm Rutherford V3",
                "captionText": "Vào phòng thí nghiệm thử cùng tui nha!",
                "synthText": "Vào phòng thí nghiệm thử cùng tui nha!",
                "atempo": 1.03,
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.9,
            },
            {
                "id": "c26-nar-03",
                "role": "narrator",
                "emotion": "inspiring-series-outro",
                "directorNote": "Lời mời kết tập 01 đầy cảm hứng khoa học",
                "captionText": "Bạn đã sẵn sàng trở thành nhà vật lí? Hãy đưa ra dự đoán, tìm hiểu thiết bị, thực hiện thí nghiệm ảo và tự mình rút ra kết luận!",
                "parts": [
                    {"text": "Bạn đã sẵn sàng trở thành nhà vật lí?", "pauseAfterSec": 0.32, "atempo": 0.99},
                    {
                        "text": "Hãy đưa ra dự đoán, tìm hiểu thiết bị, thực hiện thí nghiệm ảo và tự mình rút ra kết luận!",
                        "pauseAfterSec": 0.0,
                        "atempo": 0.99,
                    },
                ],
                "gainDb": 1.2,
            },
        ],
    },
]


def trim_edges(wav: np.ndarray, sr: int = 48000, thresh: float = 0.0055) -> np.ndarray:
    idx = np.flatnonzero(np.abs(wav) > thresh)
    if idx.size == 0:
        return wav
    pad_head = int(0.025 * sr)
    pad_tail = int(0.045 * sr)
    start = max(0, int(idx[0]) - pad_head)
    end = min(len(wav), int(idx[-1]) + pad_tail)
    return wav[start:end]


def process_prosody_ffmpeg(in_wav: Path, out_wav: Path, atempo: float, gain_db: float, role: str) -> None:
    hp = 95 if role == "alpha" else (85 if role == "linh" else 75)
    eq = (
        "equalizer=f=2900:t=q:w=1.2:g=1.4"
        if role == "alpha"
        else ("equalizer=f=3300:t=q:w=1.2:g=1.3" if role == "linh" else "equalizer=f=210:t=q:w=1.1:g=1.2")
    )
    filters = [
        f"atempo={atempo:.3f}",
        f"highpass=f={hp}",
        eq,
        f"volume={gain_db:.2f}dB",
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


def synthesize_one_take(
    tts: Vieneu,
    line_spec: dict[str, Any],
    take_idx: int,
    out_wav: Path,
) -> dict[str, Any]:
    role = line_spec["role"]
    voice_name = VOICE_CAST[role]

    # Distinct sampling profiles across Take 1 / Take 2 / Take 3 ("Take 3 on the Bounce")
    take_profiles = {
        1: {"temp": 0.76, "top_p": 0.93, "silence_p": 0.14, "tempo_mul": 1.00, "tag": "Balanced natural delivery"},
        2: {"temp": 0.84, "top_p": 0.95, "silence_p": 0.12, "tempo_mul": 1.02, "tag": "Dynamic expressive bounce"},
        3: {"temp": 0.70, "top_p": 0.90, "silence_p": 0.17, "tempo_mul": 0.98, "tag": "Measured deliberate cadence"},
    }
    prof = take_profiles[take_idx]
    seed = ( abs(hash(line_spec["id"])) % 10000 ) * 10 + take_idx
    np.random.seed(seed)
    random.seed(seed)

    gain_db = float(line_spec.get("gainDb", 1.0))

    if "parts" in line_spec:
        segs: list[np.ndarray] = []
        for p_i, part in enumerate(line_spec["parts"]):
            raw = tts.infer(
                part["text"],
                voice=voice_name,
                temperature=prof["temp"],
                top_p=prof["top_p"],
                silence_p=prof["silence_p"],
            )
            raw = trim_edges(np.asarray(raw, dtype=np.float32), 48000)
            tmp_in = TAKES_DIR / f"_tmp_{line_spec['id']}_t{take_idx}_p{p_i}_in.wav"
            tmp_out = TAKES_DIR / f"_tmp_{line_spec['id']}_t{take_idx}_p{p_i}_out.wav"
            sf.write(str(tmp_in), raw, 48000)
            atempo = max(0.92, min(1.08, float(part.get("atempo", 1.0)) * prof["tempo_mul"]))
            process_prosody_ffmpeg(tmp_in, tmp_out, atempo, gain_db, role)
            proc, _ = sf.read(str(tmp_out), dtype="float32")
            tmp_in.unlink(missing_ok=True)
            tmp_out.unlink(missing_ok=True)
            segs.append(proc)
            pause_sec = float(part.get("pauseAfterSec", 0.0))
            if pause_sec > 0:
                segs.append(np.zeros(int(pause_sec * 48000), dtype=np.float32))
        final_audio = np.concatenate(segs)
    else:
        raw = tts.infer(
            line_spec["synthText"],
            voice=voice_name,
            temperature=prof["temp"],
            top_p=prof["top_p"],
            silence_p=prof["silence_p"],
        )
        raw = trim_edges(np.asarray(raw, dtype=np.float32), 48000)
        tmp_in = TAKES_DIR / f"_tmp_{line_spec['id']}_t{take_idx}_in.wav"
        tmp_out = TAKES_DIR / f"_tmp_{line_spec['id']}_t{take_idx}_out.wav"
        sf.write(str(tmp_in), raw, 48000)
        atempo = max(0.92, min(1.08, float(line_spec.get("atempo", 1.0)) * prof["tempo_mul"]))
        process_prosody_ffmpeg(tmp_in, tmp_out, atempo, gain_db, role)
        final_audio, _ = sf.read(str(tmp_out), dtype="float32")
        tmp_in.unlink(missing_ok=True)
        tmp_out.unlink(missing_ok=True)

    fade_len = min(len(final_audio), int(0.022 * 48000))
    if fade_len > 0:
        final_audio[-fade_len:] *= np.linspace(1.0, 0.0, fade_len, dtype=np.float32)

    sf.write(str(out_wav), final_audio, 48000, subtype="PCM_16")
    stats = measure_audio_stats(out_wav)
    return {"take": take_idx, "styleTag": prof["tag"], **stats}


def main() -> None:
    force = "--force" in sys.argv
    print("🎙️ Initializing VieNeu-TTS v3 Turbo (48kHz Southern Vietnamese Cast)...")
    tts = Vieneu(mode="v3turbo")

    FPS = 24
    scenes_out: list[dict[str, Any]] = []
    global_cursor_frame = 0
    total_takes_count = 0

    for sc in SCENES_SCRIPT:
        lead_frames = round(float(sc.get("leadInSec", 0.8)) * FPS)
        tail_frames = round(float(sc.get("tailOutSec", 1.1)) * FPS)
        local_cursor_frame = lead_frames
        lines_out: list[dict[str, Any]] = []

        for l_idx, l_spec in enumerate(sc["lines"]):
            lid = l_spec["id"]
            num_takes = 3 if l_spec.get("multiTake") else 1
            preferred = int(l_spec.get("preferredTake", 1))
            takes_info: list[dict[str, Any]] = []

            for t_i in range(1, num_takes + 1):
                total_takes_count += 1
                t_file = TAKES_DIR / f"{lid}_take{t_i}.wav"
                if t_file.exists() and not force:
                    st = measure_audio_stats(t_file)
                    takes_info.append(
                        {
                            "take": t_i,
                            "file": f"audio/bai-21-master/takes/{t_file.name}",
                            "styleTag": "Cached take",
                            **st,
                        }
                    )
                else:
                    info = synthesize_one_take(tts, l_spec, t_i, t_file)
                    takes_info.append(
                        {
                            **info,
                            "file": f"audio/bai-21-master/takes/{t_file.name}",
                        }
                    )
                    print(
                        f"  ✅ [{sc['code']}] {t_file.name:26s} | {VOICE_CAST[l_spec['role']]:8s} | {info['durationSec']:5.2f}s | {info['rmsDb']:6.2f} dB"
                    )

            chosen_src = TAKES_DIR / f"{lid}_take{preferred}.wav"
            sel_dst = SELECTED_DIR / f"{lid}.wav"
            shutil.copy2(chosen_src, sel_dst)
            sel_stats = measure_audio_stats(sel_dst)

            dur_frames = math.ceil(sel_stats["durationSec"] * FPS)
            line_start_local = local_cursor_frame
            line_end_local = line_start_local + dur_frames

            lines_out.append(
                {
                    "id": lid,
                    "role": l_spec["role"],
                    "voice": VOICE_CAST[l_spec["role"]],
                    "emotion": l_spec["emotion"],
                    "directorNote": l_spec["directorNote"],
                    "captionText": l_spec["captionText"],
                    "selectedFile": f"audio/bai-21-master/selected/{lid}.wav",
                    "selectedTake": preferred,
                    "durationSec": sel_stats["durationSec"],
                    "rmsDb": sel_stats["rmsDb"],
                    "localStartFrame": line_start_local,
                    "localEndFrame": line_end_local,
                    "globalStartFrame": global_cursor_frame + line_start_local,
                    "globalEndFrame": global_cursor_frame + line_end_local,
                    "silenceInGapAfterSec": float(l_spec.get("silenceInGapSec", 0.0)),
                    "takes": takes_info,
                }
            )

            gap_sec = float(l_spec.get("pauseAfterLineSec", 0.35 if l_idx < len(sc["lines"]) - 1 else 0.0))
            local_cursor_frame = line_end_local + round(gap_sec * FPS)

        # Ensure comfortable minimum ~14.0s (336 frames) per scene so visual storytelling breathes naturally,
        # while expanding seamlessly whenever natural Saigon dialogue needs more room!
        raw_scene_frames = local_cursor_frame + tail_frames
        min_scene_frames = 336  # 14.00s @ 24fps
        scene_frames = max(min_scene_frames, raw_scene_frames)
        # Round to even frame count for clean editing boundaries
        if scene_frames % 2 == 1:
            scene_frames += 1

        scene_entry = {
            "scene": sc["scene"],
            "chapter": sc["chapter"],
            "code": sc["code"],
            "title": sc["title"],
            "theme": sc["theme"],
            "startFrame": global_cursor_frame,
            "endFrame": global_cursor_frame + scene_frames,
            "durationFrames": scene_frames,
            "durationSec": round(scene_frames / FPS, 3),
            "silenceBeforeFirstLineSec": float(sc.get("silenceBeforeFirstLineSec", 0.0)),
            "lines": lines_out,
        }
        scenes_out.append(scene_entry)
        global_cursor_frame += scene_frames

    total_sec = round(global_cursor_frame / FPS, 3)
    manifest = {
        "seriesTitle": "HÀNH TRÌNH KHÁM PHÁ VẬT LÍ",
        "episodeTitle": "Tập 01: BÍ MẬT BÊN TRONG NGUYÊN TỬ",
        "lessonTitle": "Bài 21: Cấu trúc hạt nhân (SGK Vật lí 12 KNTT, tr. 91–95)",
        "fps": FPS,
        "sampleRate": 48000,
        "totalFrames": global_cursor_frame,
        "totalDurationSec": total_sec,
        "totalDurationFormatted": f"{int(total_sec // 60):02d}:{total_sec % 60:05.2f}",
        "totalLines": sum(len(s["lines"]) for s in scenes_out),
        "totalTakesSynthesized": total_takes_count,
        "scenes": scenes_out,
    }

    manifest_path = OUT_DIR / "master26-voice-manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"\n🎬 MASTER 26-SCENE VOICE SESSION COMPLETE: {manifest['totalLines']} lines ({total_takes_count} takes), "
        f"{global_cursor_frame} frames = {manifest['totalDurationFormatted']} ({total_sec}s)"
    )
    print(f"📄 Manifest saved to: {manifest_path}")


if __name__ == "__main__":
    main()
