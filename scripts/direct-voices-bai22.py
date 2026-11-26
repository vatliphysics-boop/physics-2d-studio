#!/usr/bin/env python3
"""
GenMedia Voice Director — Master 30-Scene Multi-Take Voice Synthesis Pipeline (Bài 22)
======================================================================================
Series: HÀNH TRÌNH KHÁM PHÁ VẬT LÍ — Tập 02: BÍ MẬT NĂNG LƯỢNG BÊN TRONG HẠT NHÂN (Bài 22)
Engine: Local Offline VieNeu-TTS v3 Turbo (48 kHz ONNX — ZERO paid API calls!)

Southern Vietnamese (Saigon) Cast (100% Consistent with Approved Master Bài 21):
- Narrator (Người dẫn chuyện): `Thái Sơn` — ấm áp, điềm tĩnh, chiều sâu điện ảnh
- Linh (Nữ sinh lớp 12): `Mỹ Duyên` — thông minh, tò mò, bất ngờ, phấn khích
- Alpha (Hạt Alpha nhân cách hóa): `Adam` — tinh nghịch, hài hước vừa phải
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
OUT_DIR = STUDIO_ROOT / "public" / "audio" / "bai22"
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
# MASTER 30-SCENE DIRECTED DIALOGUE & NARRATION SCRIPT (SGK BÀI 22, TR. 96–103)
# ==============================================================================
SCENES_SCRIPT: list[dict[str, Any]] = [
    # --- CHƯƠNG 1: NGUYÊN TỐ CÓ THỂ BIẾN ĐỔI KHÔNG? ---
    {
        "scene": 1,
        "chapter": 1,
        "code": "C01",
        "title": "Tiếp nối Bài 21",
        "theme": "mystery-stamp",
        "leadInSec": 1.15,
        "tailOutSec": 1.35,
        "lines": [
            {
                "id": "c01-linh-01",
                "role": "linh",
                "emotion": "curious-opening",
                "directorNote": "Tò mò mở sổ ghi chép, nhấn nhẹ câu hỏi cuối tự nhiên chất giọng Sài Gòn",
                "captionText": "Ở tập trước, tụi mình đã khám phá ra hạt nhân nguyên tử. Nhưng liệu hạt nhân này có thể biến thành hạt nhân của một nguyên tố khác không ta?",
                "multiTake": True,
                "preferredTake": 2,
                "parts": [
                    {"text": "Ở tập trước, tụi mình đã khám phá ra hạt nhân nguyên tử.", "pauseAfterSec": 0.34, "atempo": 1.00},
                    {"text": "Nhưng liệu hạt nhân này có thể biến thành hạt nhân của một nguyên tố khác không ta?", "pauseAfterSec": 0.0, "atempo": 0.99},
                ],
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.2,
            },
            {
                "id": "c01-alpha-02",
                "role": "alpha",
                "emotion": "playful-amazed",
                "directorNote": "Tinh nghịch bật cười nhẹ, lém lỉnh",
                "captionText": "Nghe giống phép thuật quá vậy!",
                "synthText": "Nghe giống phép thuật quá vậy!",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 2,
        "chapter": 1,
        "code": "C02",
        "title": "Bí ẩn chiếc tem",
        "theme": "mystery-stamp",
        "leadInSec": 1.0,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c02-linh-01",
                "role": "linh",
                "emotion": "surprised-curious",
                "directorNote": "Ngạc nhiên dừng lại khi thấy Nitrogen biến thành Oxygen trên tem thư 1971",
                "captionText": "Khoan đã... Nitrogen lại biến thành oxygen? Làm sao chuyện đó có thể xảy ra?",
                "multiTake": True,
                "preferredTake": 2,
                "parts": [
                    {"text": "Khoan đã... Ni trô gen lại biến thành ô xi gen?", "pauseAfterSec": 0.30, "atempo": 0.99},
                    {"text": "Làm sao chuyện đó có thể xảy ra?", "pauseAfterSec": 0.0, "atempo": 1.00},
                ],
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.2,
            },
            {
                "id": "c02-alpha-02",
                "role": "alpha",
                "emotion": "confident-playful",
                "directorNote": "Tự tin khẳng định vui tươi",
                "captionText": "Không phải phép thuật đâu. Là vật lí đó!",
                "parts": [
                    {"text": "Không phải phép thuật đâu.", "pauseAfterSec": 0.22, "atempo": 1.02},
                    {"text": "Là vật lí đó!", "pauseAfterSec": 0.0, "atempo": 1.03},
                ],
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 3,
        "chapter": 1,
        "code": "C03",
        "title": "Quay ngược thời gian",
        "theme": "history-quest",
        "leadInSec": 1.2,
        "tailOutSec": 1.8,
        "lines": [
            {
                "id": "c03-nar-01",
                "role": "narrator",
                "emotion": "historical-warm",
                "directorNote": "Trầm ấm, dẫn dắt sang phòng thí nghiệm lịch sử 1919 của Rutherford",
                "captionText": "Sau khi khám phá cấu trúc nguyên tử, Rutherford tiếp tục nghiên cứu xem điều gì xảy ra khi các hạt tương tác với hạt nhân.",
                "parts": [
                    {"text": "Sau khi khám phá cấu trúc nguyên tử,", "pauseAfterSec": 0.28, "atempo": 0.99},
                    {"text": "Rơ dơ pho tiếp tục nghiên cứu xem điều gì xảy ra khi các hạt tương tác với hạt nhân.", "pauseAfterSec": 0.0, "atempo": 0.99},
                ],
                "gainDb": 1.0,
            },
        ],
    },
    # --- CHƯƠNG 2: THÍ NGHIỆM PHÁT HIỆN PHẢN ỨNG HẠT NHÂN ---
    {
        "scene": 4,
        "chapter": 2,
        "code": "C04",
        "title": "Khám phá thiết bị Rutherford",
        "theme": "history-quest",
        "leadInSec": 0.9,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c04-nar-01",
                "role": "narrator",
                "emotion": "clear-guide",
                "directorNote": "Điềm tĩnh giới thiệu 4 bộ phận P, A, S, K trên sơ đồ Hình 22.1",
                "captionText": "Trong thiết bị mô phỏng lịch sử này, nguồn phát hạt alpha đặt tại P, khí chứa nitrogen dẫn qua đường A, còn kính hiển vi K quan sát màn huỳnh quang S.",
                "synthText": "Trong thiết bị mô phỏng lịch sử này, nguồn phát hạt an pha đặt tại Pê, khí chứa ni trô gen dẫn qua đường A, còn kính hiển vi Ca quan sát màn huỳnh quang Ét.",
                "atempo": 1.02,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.0,
            },
            {
                "id": "c04-linh-02",
                "role": "linh",
                "emotion": "observant-clear",
                "directorNote": "Nhấn mạnh sự khác biệt không dùng lá vàng như Bài 21",
                "captionText": "Thiết bị lần này không dùng lá vàng như tập trước. Rutherford muốn tìm hiểu sự tương tác giữa hạt alpha và hạt nhân nitrogen.",
                "synthText": "Thiết bị lần này không dùng lá vàng như tập trước. Rơ dơ pho muốn tìm hiểu sự tương tác giữa hạt an pha và hạt nhân ni trô gen.",
                "atempo": 1.02,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 5,
        "chapter": 2,
        "code": "C05",
        "title": "Quan sát thí nghiệm",
        "theme": "history-quest",
        "leadInSec": 1.2,
        "tailOutSec": 1.8,
        "lines": [
            {
                "id": "c05-nar-01",
                "role": "narrator",
                "emotion": "documentary-discovery",
                "directorNote": "Chậm rãi ghi nhận kết quả quan sát hạt nhân hydrogen xuất hiện",
                "captionText": "Qua những kết quả quan sát, Rutherford nhận thấy có dấu hiệu xuất hiện hạt nhân hydrogen.",
                "synthText": "Qua những kết quả quan sát, Rơ dơ pho nhận thấy có dấu hiệu xuất hiện hạt nhân hi đrô gen.",
                "atempo": 0.99,
                "pauseAfterLineSec": 0.45,
                "gainDb": 1.0,
            },
            {
                "id": "c05-linh-02",
                "role": "linh",
                "emotion": "focused-note",
                "directorNote": "Tập trung ghi sổ tay hiện tượng vừa quan sát",
                "captionText": "Có những đốm sáng bất thường trên màn huỳnh quang... dấu hiệu của hạt nhân hydrogen!",
                "synthText": "Có những đốm sáng bất thường trên màn huỳnh quang... dấu hiệu của hạt nhân hi đrô gen!",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 6,
        "chapter": 2,
        "code": "C06",
        "title": "Câu hỏi chưa có lời giải",
        "theme": "history-quest",
        "leadInSec": 1.0,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c06-linh-01",
                "role": "linh",
                "emotion": "puzzled-thinking",
                "directorNote": "Trăn trở đặt câu hỏi khoa học tiếp nối",
                "captionText": "Nhưng nếu có hydrogen xuất hiện... thì phần còn lại của hạt nhân nitrogen đã đi đâu?",
                "parts": [
                    {"text": "Nhưng nếu có hi đrô gen xuất hiện...", "pauseAfterSec": 0.30, "atempo": 0.99},
                    {"text": "thì phần còn lại của hạt nhân ni trô gen đã đi đâu?", "pauseAfterSec": 0.0, "atempo": 1.00},
                ],
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.2,
            },
            {
                "id": "c06-alpha-02",
                "role": "alpha",
                "emotion": "eager-detective",
                "directorNote": "Hào hứng rủ đi tìm dấu vết các hạt",
                "captionText": "Muốn biết, mình phải tìm được dấu vết của các hạt!",
                "synthText": "Muốn biết, mình phải tìm được dấu vết của các hạt!",
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 7,
        "chapter": 2,
        "code": "C07",
        "title": "Buồng sương Blackett",
        "theme": "blackett-chamber",
        "leadInSec": 1.0,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c07-nar-01",
                "role": "narrator",
                "emotion": "atmospheric-documentary",
                "directorNote": "Trầm ấm giới thiệu buồng sương của Patrick Blackett",
                "captionText": "Blackett sử dụng buồng sương để ghi lại dấu vết của những hạt mang điện khi chúng chuyển động.",
                "synthText": "Bơ lách két sử dụng buồng sương để ghi lại dấu vết của những hạt mang điện khi chúng chuyển động.",
                "atempo": 1.00,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.0,
            },
            {
                "id": "c07-linh-02",
                "role": "linh",
                "emotion": "curious-surprised",
                "directorNote": "Ngạc nhiên hỏi lại ở chữ Ủa",
                "captionText": "Ủa, vậy là mình có thể nhìn thấy đường đi của những hạt nhỏ xíu đó hả?",
                "synthText": "Ủa, vậy là mình có thể nhìn thấy đường đi của những hạt nhỏ xíu đó hả?",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 8,
        "chapter": 2,
        "code": "C08",
        "title": "Vì sao có vết sương?",
        "theme": "blackett-chamber",
        "leadInSec": 1.0,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c08-alpha-01",
                "role": "alpha",
                "emotion": "proud-playful",
                "directorNote": "Vui vẻ khoe dấu vết ngưng tụ dọc đường bay",
                "captionText": "Tui đi qua đâu, ở đó có thể xuất hiện dấu vết!",
                "synthText": "Tui đi qua đâu, ở đó có thể xuất hiện dấu vết!",
                "atempo": 1.03,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.8,
            },
            {
                "id": "c08-linh-02",
                "role": "linh",
                "emotion": "insightful-nod",
                "directorNote": "Gật gù chốt chuẩn xác bản chất vật lí không nhầm vết sương với hạt",
                "captionText": "Vậy cái mình thấy là vết sương do hơi ngưng tụ dọc đường ion hóa, chứ không phải bản thân hạt alpha.",
                "synthText": "Vậy cái mình thấy là vết sương do hơi ngưng tụ dọc đường i ông hóa, chứ không phải bản thân hạt an pha.",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 9,
        "chapter": 2,
        "code": "C09",
        "title": "Bằng chứng chữ Y",
        "theme": "y-track-hush",
        "leadInSec": 1.65,
        "tailOutSec": 1.6,
        "silenceBeforeFirstLineSec": 0.70,
        "lines": [
            {
                "id": "c09-linh-01",
                "role": "linh",
                "emotion": "startled-discovery",
                "directorNote": "Bất ngờ thốt lên sau khoảng lặng khi phát hiện vết sương rẽ nhánh chữ Y",
                "captionText": "Khoan! Nhìn kìa! Một vết đi tới rồi tách thành hai nhánh!",
                "multiTake": True,
                "preferredTake": 2,
                "parts": [
                    {"text": "Khoan! Nhìn kìa!", "pauseAfterSec": 0.24, "atempo": 1.02},
                    {"text": "Một vết đi tới rồi tách thành hai nhánh!", "pauseAfterSec": 0.0, "atempo": 1.01},
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.4,
            },
            {
                "id": "c09-alpha-02",
                "role": "alpha",
                "emotion": "wide-eyed-shock",
                "directorNote": "Ngơ ngác bất ngờ trước nhánh chữ Y",
                "captionText": "Ủa? Chuyện gì vừa xảy ra vậy?",
                "synthText": "Ủa? Chuyện gì vừa xảy ra vậy?",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.02,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 10,
        "chapter": 2,
        "code": "C10",
        "title": "Giải mã phản ứng",
        "theme": "reaction-eureka",
        "leadInSec": 0.9,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c10-nar-01",
                "role": "narrator",
                "emotion": "triumphant-warm",
                "directorNote": "Trang trọng công bố bằng chứng năm 1925 của Blackett",
                "captionText": "Năm 1925, bằng chứng từ Blackett giúp làm sáng tỏ sự biến đổi này. Một tương tác hạt nhân đã tạo ra những hạt nhân mới: oxygen-17 và hydrogen-1.",
                "synthText": "Năm một nghìn chín trăm hai mươi lăm, bằng chứng từ Bơ lách két giúp làm sáng tỏ sự biến đổi này. Một tương tác hạt nhân đã tạo ra những hạt nhân mới: ô xi gen mười bảy và hi đrô gen một.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.0,
            },
            {
                "id": "c10-linh-02",
                "role": "linh",
                "emotion": "eureka-joy",
                "directorNote": "Vỡ òa phấn khích khi câu hỏi đầu phim được giải đáp",
                "captionText": "Vậy nguyên tố thật sự có thể biến đổi!",
                "synthText": "Vậy nguyên tố thật sự có thể biến đổi!",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.01,
                "gainDb": 1.4,
            },
        ],
    },
    # --- CHƯƠNG 3: CÁC LOẠI PHẢN ỨNG VÀ ĐỊNH LUẬT BẢO TOÀN ---
    {
        "scene": 11,
        "chapter": 3,
        "code": "C11",
        "title": "Phản ứng hạt nhân là gì?",
        "theme": "reaction-eureka",
        "leadInSec": 0.9,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c11-linh-01",
                "role": "linh",
                "emotion": "clear-comparison",
                "directorNote": "Đối chiếu mạch lạc phản ứng hóa học và phản ứng hạt nhân",
                "captionText": "Phản ứng hóa học làm thay đổi cách các nguyên tử liên kết. Còn phản ứng hạt nhân có thể làm biến đổi chính hạt nhân.",
                "parts": [
                    {"text": "Phản ứng hóa học làm thay đổi cách các nguyên tử liên kết.", "pauseAfterSec": 0.30, "atempo": 1.01},
                    {"text": "Còn phản ứng hạt nhân có thể làm biến đổi chính hạt nhân.", "pauseAfterSec": 0.0, "atempo": 1.00},
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.2,
            },
            {
                "id": "c11-alpha-02",
                "role": "alpha",
                "emotion": "lively-emphasis",
                "directorNote": "Nhấn mạnh vui vẻ kiểu miền Nam",
                "captionText": "Khác nhau dữ lắm nha!",
                "synthText": "Khác nhau dữ lắm nha!",
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 12,
        "chapter": 3,
        "code": "C12",
        "title": "Kích thích và tự phát",
        "theme": "reaction-eureka",
        "leadInSec": 1.0,
        "tailOutSec": 1.6,
        "lines": [
            {
                "id": "c12-linh-01",
                "role": "linh",
                "emotion": "informative-warm",
                "directorNote": "Giải thích hai nhóm phản ứng kích thích và tự phát rõ ràng",
                "captionText": "Có phản ứng cần sự tương tác từ bên ngoài, gọi là phản ứng hạt nhân kích thích. Nhưng cũng có những hạt nhân không bền tự biến đổi mà không cần tác động kích thích.",
                "parts": [
                    {"text": "Có phản ứng cần sự tương tác từ bên ngoài, gọi là phản ứng hạt nhân kích thích.", "pauseAfterSec": 0.32, "atempo": 1.01},
                    {"text": "Nhưng cũng có những hạt nhân không bền tự biến đổi mà không cần tác động kích thích.", "pauseAfterSec": 0.0, "atempo": 1.01},
                ],
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 13,
        "chapter": 3,
        "code": "C13",
        "title": "Bảo toàn số khối",
        "theme": "reaction-eureka",
        "leadInSec": 1.0,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c13-alpha-01",
                "role": "alpha",
                "emotion": "counting-excited",
                "directorNote": "Đếm nhanh bốn cộng mười bốn và mười bảy cộng một đều bằng mười tám",
                "captionText": "Bốn cộng mười bốn bằng mười tám; mười bảy cộng một cũng bằng mười tám. Tổng số nucleon vẫn là mười tám!",
                "synthText": "Bốn cộng mười bốn bằng mười tám; mười bảy cộng một cũng bằng mười tám. Tổng số nu clê ông vẫn là mười tám!",
                "atempo": 1.03,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.8,
            },
            {
                "id": "c13-linh-02",
                "role": "linh",
                "emotion": "confident-summary",
                "directorNote": "Chốt định luật bảo toàn số khối chuẩn xác",
                "captionText": "Dù các hạt nhân đã biến đổi, tổng số khối vẫn được bảo toàn.",
                "synthText": "Dù các hạt nhân đã biến đổi, tổng số khối vẫn được bảo toàn.",
                "atempo": 1.00,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 14,
        "chapter": 3,
        "code": "C14",
        "title": "Bảo toàn điện tích",
        "theme": "reaction-eureka",
        "leadInSec": 0.9,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c14-linh-01",
                "role": "linh",
                "emotion": "clear-engaging",
                "directorNote": "Chốt định luật bảo toàn điện tích và lưu ý không bảo toàn khối lượng nghỉ",
                "captionText": "Tổng điện tích trước và sau phản ứng cũng bằng nhau: hai cộng bảy bằng tám cộng một.",
                "synthText": "Tổng điện tích trước và sau phản ứng cũng bằng nhau: hai cộng bảy bằng tám cộng một.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.2,
            },
            {
                "id": "c14-nar-02",
                "role": "narrator",
                "emotion": "pedagogical-precision",
                "directorNote": "Nhấn mạnh phân biệt bảo toàn số khối với không bảo toàn khối lượng nghỉ",
                "captionText": "Lưu ý rằng phản ứng hạt nhân bảo toàn tổng điện tích và số nucleon, chứ không có định luật bảo toàn tổng khối lượng nghỉ.",
                "synthText": "Lưu ý rằng phản ứng hạt nhân bảo toàn tổng điện tích và số nu clê ông, chứ không có định luật bảo toàn tổng khối lượng nghỉ.",
                "atempo": 1.01,
                "gainDb": 1.0,
            },
        ],
    },
    # --- CHƯƠNG 4: BÍ MẬT LIÊN KẾT HẠT NHÂN ---
    {
        "scene": 15,
        "chapter": 4,
        "code": "C15",
        "title": "Tại sao hạt nhân không tan rã?",
        "theme": "nuclear-binding",
        "leadInSec": 1.0,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c15-linh-01",
                "role": "linh",
                "emotion": "wondering-paradox",
                "directorNote": "Thắc mắc tự nhiên khi nhớ lại lực đẩy Coulomb ở Bài 21",
                "captionText": "Ủa, proton đều mang điện dương. Vậy tại sao chúng lại có thể nằm sát nhau bên trong hạt nhân?",
                "parts": [
                    {"text": "Ủa, prô tông đều mang điện dương.", "pauseAfterSec": 0.28, "atempo": 1.00},
                    {"text": "Vậy tại sao chúng lại có thể nằm sát nhau bên trong hạt nhân?", "pauseAfterSec": 0.0, "atempo": 1.00},
                ],
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.2,
            },
            {
                "id": "c15-alpha-02",
                "role": "alpha",
                "emotion": "knowing-wink",
                "directorNote": "Bật mí đầy hào hứng",
                "captionText": "Bởi vì còn có một lực khác nữa!",
                "synthText": "Bởi vì còn có một lực khác nữa!",
                "atempo": 1.02,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 16,
        "chapter": 4,
        "code": "C16",
        "title": "Lực hạt nhân",
        "theme": "nuclear-binding",
        "leadInSec": 1.1,
        "tailOutSec": 1.7,
        "lines": [
            {
                "id": "c16-nar-01",
                "role": "narrator",
                "emotion": "authoritative-calm",
                "directorNote": "Chuẩn xác định nghĩa lực hạt nhân tầm ngắn cỡ mười mũ trừ mười lăm mét",
                "captionText": "Lực hạt nhân liên kết các nucleon với nhau. Nó rất mạnh ở khoảng cách cỡ kích thước hạt nhân, khoảng mười mũ trừ mười lăm mét, và không phải lực tĩnh điện.",
                "synthText": "Lực hạt nhân liên kết các nu clê ông với nhau. Nó rất mạnh ở khoảng cách cỡ kích thước hạt nhân, khoảng mười mũ trừ mười lăm mét, và không phải lực tĩnh điện.",
                "atempo": 1.00,
                "gainDb": 1.0,
            },
        ],
    },
    {
        "scene": 17,
        "chapter": 4,
        "code": "C17",
        "title": "Năng lượng liên kết",
        "theme": "nuclear-binding",
        "leadInSec": 1.0,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c17-linh-01",
                "role": "linh",
                "emotion": "active-experiment",
                "directorNote": "Diễn tả việc phải cung cấp năng lượng để tách các nucleon",
                "captionText": "Muốn tách toàn bộ nucleon ra khỏi hạt nhân, mình phải cung cấp năng lượng.",
                "synthText": "Muốn tách toàn bộ nu clê ông ra khỏi hạt nhân, mình phải cung cấp năng lượng.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.2,
            },
            {
                "id": "c17-nar-02",
                "role": "narrator",
                "emotion": "definition-clear",
                "directorNote": "Chốt khái niệm năng lượng liên kết E_lk",
                "captionText": "Năng lượng tối thiểu cần cung cấp để thực hiện việc đó gọi là năng lượng liên kết.",
                "synthText": "Năng lượng tối thiểu cần cung cấp để thực hiện việc đó gọi là năng lượng liên kết.",
                "atempo": 1.00,
                "gainDb": 1.0,
            },
        ],
    },
    {
        "scene": 18,
        "chapter": 4,
        "code": "C18",
        "title": "Năng lượng liên kết riêng",
        "theme": "nuclear-binding",
        "leadInSec": 0.9,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c18-alpha-01",
                "role": "alpha",
                "emotion": "curious-guess",
                "directorNote": "Đặt giả thuyết ngây thơ dễ thương của học sinh hay nhầm",
                "captionText": "Hạt nhân lớn hơn có năng lượng liên kết tổng cộng lớn hơn thì chắc bền hơn ha?",
                "synthText": "Hạt nhân lớn hơn có năng lượng liên kết tổng cộng lớn hơn thì chắc bền hơn ha?",
                "atempo": 1.03,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.8,
            },
            {
                "id": "c18-linh-02",
                "role": "linh",
                "emotion": "sharp-correction",
                "directorNote": "Phản biện thông minh và nêu rõ năng lượng liên kết riêng trên mỗi nucleon",
                "captionText": "Chưa chắc! Mình còn phải xét năng lượng liên kết riêng, tức năng lượng liên kết tính trung bình trên mỗi nucleon.",
                "synthText": "Chưa chắc! Mình còn phải xét năng lượng liên kết riêng, tức năng lượng liên kết tính trung bình trên mỗi nu clê ông.",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 19,
        "chapter": 4,
        "code": "C19",
        "title": "Khám phá đồ thị Hình 22.3",
        "theme": "nuclear-binding",
        "leadInSec": 0.9,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c19-nar-01",
                "role": "narrator",
                "emotion": "cinematic-landscape",
                "directorNote": "Dẫn dắt ánh mắt người xem đi dọc 3 vùng đồ thị Hình 22.3",
                "captionText": "Trên đồ thị Hình 22.3, các hạt nhân trung bình quanh sắt và nickel đạt đỉnh khoảng 8,8 MeV trên nucleon, cao hơn hẳn vùng rất nhẹ và vùng rất nặng.",
                "synthText": "Trên đồ thị Hình hai mươi hai chấm ba, các hạt nhân trung bình quanh sắt và ni ken đạt đỉnh khoảng tám phẩy tám mê ga ê léc trôn vôn trên nu clê ông, cao hơn hẳn vùng rất nhẹ và vùng rất nặng.",
                "atempo": 1.02,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.0,
            },
            {
                "id": "c19-linh-02",
                "role": "linh",
                "emotion": "aha-realization",
                "directorNote": "Nhận ra ý nghĩa vùng đỉnh đồ thị",
                "captionText": "À! Những hạt nhân ở gần vùng đỉnh của đồ thị có mức liên kết trung bình rất lớn.",
                "synthText": "À! Những hạt nhân ở gần vùng đỉnh của đồ thị có mức liên kết trung bình rất lớn.",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    # --- CHƯƠNG 5: KHỐI LƯỢNG ĐÃ ĐI ĐÂU? ---
    {
        "scene": 20,
        "chapter": 5,
        "code": "C20",
        "title": "Chiếc cân bí ẩn",
        "theme": "mass-defect-mystery",
        "leadInSec": 1.0,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c20-linh-01",
                "role": "linh",
                "emotion": "baffled-surprised",
                "directorNote": "Ngạc nhiên thật sự khi nhìn chiếc cân Hình 22.4 nghiêng lệch",
                "captionText": "Ủa? Vẫn là bốn nucleon mà sao khi liên kết lại, khối lượng của hạt nhân lại nhỏ hơn vậy?",
                "multiTake": True,
                "preferredTake": 2,
                "parts": [
                    {"text": "Ủa? Vẫn là bốn nu clê ông,", "pauseAfterSec": 0.25, "atempo": 1.00},
                    {"text": "mà sao khi liên kết lại, khối lượng của hạt nhân lại nhỏ hơn vậy?", "pauseAfterSec": 0.0, "atempo": 1.00},
                ],
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.3,
            },
            {
                "id": "c20-alpha-02",
                "role": "alpha",
                "emotion": "innocent-funny",
                "directorNote": "Thanh minh hài hước duyên dáng",
                "captionText": "Tui đâu có làm mất nucleon nào!",
                "synthText": "Tui đâu có làm mất nu clê ông nào!",
                "multiTake": True,
                "preferredTake": 1,
                "atempo": 1.03,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 21,
        "chapter": 5,
        "code": "C21",
        "title": "Độ hụt khối",
        "theme": "mass-defect-mystery",
        "leadInSec": 1.0,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c21-linh-01",
                "role": "linh",
                "emotion": "clear-definition",
                "directorNote": "Đọc rõ định nghĩa độ hụt khối chuẩn SGK",
                "captionText": "Độ chênh lệch giữa tổng khối lượng các nucleon riêng lẻ và khối lượng hạt nhân gọi là độ hụt khối.",
                "synthText": "Độ chênh lệch giữa tổng khối lượng các nu clê ông riêng lẻ và khối lượng hạt nhân gọi là độ hụt khối.",
                "atempo": 1.00,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.2,
            },
            {
                "id": "c21-nar-02",
                "role": "narrator",
                "emotion": "careful-note",
                "directorNote": "Nhắc nhở phân biệt khối lượng hạt nhân và khối lượng nguyên tử trung hòa",
                "captionText": "Khi tính toán, ta cần phân biệt rõ khối lượng hạt nhân với khối lượng nguyên tử trung hòa có chứa thêm các electron.",
                "synthText": "Khi tính toán, ta cần phân biệt rõ khối lượng hạt nhân với khối lượng nguyên tử trung hòa có chứa thêm các ê léc trôn.",
                "atempo": 1.01,
                "gainDb": 1.0,
            },
        ],
    },
    {
        "scene": 22,
        "chapter": 5,
        "code": "C22",
        "title": "Einstein và năng lượng",
        "theme": "einstein-revelation",
        "leadInSec": 0.9,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c22-nar-01",
                "role": "narrator",
                "emotion": "profound-cinematic",
                "directorNote": "Sâu lắng, truyền cảm khi giải thích hệ thức Einstein E = mc^2",
                "captionText": "Khối lượng nghỉ tương ứng với một lượng năng lượng. Khi các nucleon liên kết thành hạt nhân, năng lượng của hệ giảm đi; phần chênh lệch liên hệ với độ hụt khối.",
                "synthText": "Khối lượng nghỉ tương ứng với một lượng năng lượng. Khi các nu clê ông liên kết thành hạt nhân, năng lượng của hệ giảm đi; phần chênh lệch liên hệ với độ hụt khối.",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.00,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.0,
            },
            {
                "id": "c22-linh-02",
                "role": "linh",
                "emotion": "inspired-wonder",
                "directorNote": "Ngưỡng mộ trước mối liên hệ sâu sắc giữa khối lượng và năng lượng",
                "captionText": "Thì ra khối lượng và năng lượng có liên hệ với nhau!",
                "synthText": "Thì ra khối lượng và năng lượng có liên hệ với nhau!",
                "atempo": 1.00,
                "gainDb": 1.3,
            },
        ],
    },
    {
        "scene": 23,
        "chapter": 5,
        "code": "C23",
        "title": "Bài toán Helium",
        "theme": "einstein-revelation",
        "leadInSec": 0.9,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c23-nar-01",
                "role": "narrator",
                "emotion": "step-by-step-math",
                "directorNote": "Đọc mạch lạc kết quả độ hụt khối 0,03038 u và năng lượng liên kết 28,3 MeV",
                "captionText": "Với hạt nhân helium-4, độ hụt khối xấp xỉ 0,03038 u, cho năng lượng liên kết khoảng 28,3 MeV, tương ứng 7,07 MeV trên mỗi nucleon.",
                "synthText": "Với hạt nhân hê li um bốn, độ hụt khối xấp xỉ không phẩy không ba không ba tám u, cho năng lượng liên kết khoảng hai mươi tám phẩy ba mê ga ê léc trôn vôn, tương ứng bảy phẩy không bảy mê ga ê léc trôn vôn trên mỗi nu clê ông.",
                "atempo": 1.02,
                "pauseAfterLineSec": 0.40,
                "gainDb": 1.0,
            },
            {
                "id": "c23-linh-02",
                "role": "linh",
                "emotion": "impressed-bright",
                "directorNote": "Ấn tượng với con số năng lượng ở thang vi mô",
                "captionText": "Chỉ một hạt nhân nhỏ như vậy mà năng lượng liên kết đã rất đáng kể ở thang vi mô!",
                "synthText": "Chỉ một hạt nhân nhỏ như vậy mà năng lượng liên kết đã rất đáng kể ở thang vi mô!",
                "atempo": 1.01,
                "gainDb": 1.2,
            },
        ],
    },
    # --- CHƯƠNG 6: PHẢN ỨNG PHÂN HẠCH ---
    {
        "scene": 24,
        "chapter": 6,
        "code": "C24",
        "title": "Bí mật của đường cong",
        "theme": "fission-pulse",
        "leadInSec": 1.1,
        "tailOutSec": 1.7,
        "lines": [
            {
                "id": "c24-linh-01",
                "role": "linh",
                "emotion": "deductive-clarity",
                "directorNote": "Suy luận sắc bén từ đồ thị Hình 22.5",
                "captionText": "Nếu một hạt nhân rất nặng biến đổi thành các hạt nhân có mức liên kết trung bình lớn hơn, hệ có thể giải phóng năng lượng.",
                "parts": [
                    {"text": "Nếu một hạt nhân rất nặng biến đổi thành các hạt nhân có mức liên kết trung bình lớn hơn,", "pauseAfterSec": 0.28, "atempo": 1.00},
                    {"text": "hệ có thể giải phóng năng lượng.", "pauseAfterSec": 0.0, "atempo": 0.99},
                ],
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 25,
        "chapter": 6,
        "code": "C25",
        "title": "Quá trình phân hạch",
        "theme": "fission-pulse",
        "leadInSec": 1.0,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c25-nar-01",
                "role": "narrator",
                "emotion": "scientific-process",
                "directorNote": "Mô tả trang trọng tiến trình phân hạch theo Hình 22.6 SGK",
                "captionText": "Quá trình một hạt nhân nặng hấp thụ neutron, chuyển qua trạng thái kích thích rồi phân chia thành hai hạt nhân nhẹ hơn kèm vài neutron mới được gọi là phân hạch.",
                "synthText": "Quá trình một hạt nhân nặng hấp thụ nơ trôn, chuyển qua trạng thái kích thích rồi phân chia thành hai hạt nhân nhẹ hơn kèm vài nơ trôn mới được gọi là phân hạch.",
                "atempo": 1.01,
                "gainDb": 1.0,
            },
        ],
    },
    {
        "scene": 26,
        "chapter": 6,
        "code": "C26",
        "title": "Phản ứng dây chuyền",
        "theme": "fission-pulse",
        "leadInSec": 0.9,
        "tailOutSec": 1.4,
        "lines": [
            {
                "id": "c26-linh-01",
                "role": "linh",
                "emotion": "clear-responsible",
                "directorNote": "Giải thích phản ứng dây chuyền và nhấn mạnh kiểm soát an toàn",
                "captionText": "Những neutron sinh ra có thể dẫn đến các phản ứng phân hạch tiếp theo. Vì thế, quá trình có thể tiếp diễn thành dây chuyền.",
                "synthText": "Những nơ trôn sinh ra có thể dẫn đến các phản ứng phân hạch tiếp theo. Vì thế, quá trình có thể tiếp diễn thành dây chuyền.",
                "atempo": 1.01,
                "pauseAfterLineSec": 0.38,
                "gainDb": 1.2,
            },
            {
                "id": "c26-nar-02",
                "role": "narrator",
                "emotion": "calm-civic",
                "directorNote": "Nhấn mạnh việc kiểm soát trạng thái duy trì ổn định trong điện hạt nhân hòa bình",
                "captionText": "Trong nhà máy điện hạt nhân dân sự, phản ứng dây chuyền luôn được kiểm soát ở trạng thái duy trì ổn định và an toàn.",
                "synthText": "Trong nhà máy điện hạt nhân dân sự, phản ứng dây chuyền luôn được kiểm soát ở trạng thái duy trì ổn định và an toàn.",
                "atempo": 1.01,
                "gainDb": 1.0,
            },
        ],
    },
    # --- CHƯƠNG 7: PHẢN ỨNG TỔNG HỢP HẠT NHÂN ---
    {
        "scene": 27,
        "chapter": 7,
        "code": "C27",
        "title": "Hành trình đến Mặt Trời",
        "theme": "solar-journey",
        "leadInSec": 1.0,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c27-linh-01",
                "role": "linh",
                "emotion": "awe-cosmic",
                "directorNote": "Ngước nhìn Mặt Trời đầy choáng ngợp và tò mò",
                "captionText": "Vậy còn Mặt Trời thì sao? Nguồn năng lượng khổng lồ ấy đến từ đâu?",
                "multiTake": True,
                "preferredTake": 2,
                "parts": [
                    {"text": "Vậy còn Mặt Trời thì sao?", "pauseAfterSec": 0.28, "atempo": 0.99},
                    {"text": "Nguồn năng lượng khổng lồ ấy đến từ đâu?", "pauseAfterSec": 0.0, "atempo": 0.99},
                ],
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.3,
            },
            {
                "id": "c27-alpha-02",
                "role": "alpha",
                "emotion": "radiant-adventure",
                "directorNote": "Hào hứng dẫn đường đến thế giới tổng hợp hạt nhân",
                "captionText": "Lần này mình sẽ khám phá cách các hạt nhân nhẹ kết hợp với nhau!",
                "synthText": "Lần này mình sẽ khám phá cách các hạt nhân nhẹ kết hợp với nhau!",
                "atempo": 1.02,
                "gainDb": 1.8,
            },
        ],
    },
    {
        "scene": 28,
        "chapter": 7,
        "code": "C28",
        "title": "Tổng hợp hạt nhân",
        "theme": "solar-journey",
        "leadInSec": 1.1,
        "tailOutSec": 1.7,
        "lines": [
            {
                "id": "c28-linh-01",
                "role": "linh",
                "emotion": "bright-synthesis",
                "directorNote": "Giải thích sáng rõ khái niệm phản ứng tổng hợp hạt nhân",
                "captionText": "Hai hạt nhân nhẹ có thể tạo thành hạt nhân nặng hơn và giải phóng năng lượng. Đó là phản ứng tổng hợp hạt nhân.",
                "parts": [
                    {"text": "Hai hạt nhân nhẹ có thể tạo thành hạt nhân nặng hơn và giải phóng năng lượng.", "pauseAfterSec": 0.30, "atempo": 1.00},
                    {"text": "Đó là phản ứng tổng hợp hạt nhân.", "pauseAfterSec": 0.0, "atempo": 0.99},
                ],
                "gainDb": 1.2,
            },
        ],
    },
    {
        "scene": 29,
        "chapter": 7,
        "code": "C29",
        "title": "Điều kiện và so sánh",
        "theme": "solar-journey",
        "leadInSec": 0.9,
        "tailOutSec": 1.5,
        "lines": [
            {
                "id": "c29-nar-01",
                "role": "narrator",
                "emotion": "grand-synthesis",
                "directorNote": "Giải thích điều kiện nhiệt độ cực cao và điểm chung tỏa năng lượng",
                "captionText": "Để phản ứng tổng hợp xảy ra đáng kể, các hạt nhân cần tiến đủ gần để tương tác hạt nhân phát huy tác dụng. Nhiệt độ rất cao, cùng mật độ và thời gian duy trì thích hợp, là điều kiện then chốt.",
                "synthText": "Để phản ứng tổng hợp xảy ra đáng kể, các hạt nhân cần tiến đủ gần để tương tác hạt nhân phát huy tác dụng. Nhiệt độ rất cao, cùng mật độ và thời gian duy trì thích hợp, là điều kiện then chốt.",
                "atempo": 1.02,
                "gainDb": 1.0,
            },
        ],
    },
    # --- CHƯƠNG 8: THỬ THÁCH CUỐI PHIM ---
    {
        "scene": 30,
        "chapter": 8,
        "code": "C30",
        "title": "Đến lượt bạn khám phá",
        "theme": "inspiring-finale",
        "leadInSec": 0.95,
        "tailOutSec": 1.85,
        "lines": [
            {
                "id": "c30-linh-01",
                "role": "linh",
                "emotion": "warm-closing",
                "directorNote": "Ấm áp, tự hào khép lại hành trình Bài 22 bên cạnh sổ Bài 21",
                "captionText": "Giờ tụi mình đã biết hạt nhân không chỉ có cấu tạo bên trong, mà còn có thể biến đổi và giải phóng năng lượng.",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.00,
                "pauseAfterLineSec": 0.42,
                "gainDb": 1.2,
            },
            {
                "id": "c30-alpha-02",
                "role": "alpha",
                "emotion": "inviting-challenge",
                "directorNote": "Mời gọi người xem tham gia thử thách trên website học liệu",
                "captionText": "Nhưng bạn có giải thích được vì sao phân hạch và nhiệt hạch đều có thể tỏa năng lượng không? Cùng khám phá tiếp nha!",
                "synthText": "Nhưng bạn có giải thích được vì sao phân hạch và nhiệt hạch đều có thể tỏa năng lượng không? Cùng khám phá tiếp nha!",
                "multiTake": True,
                "preferredTake": 2,
                "atempo": 1.02,
                "gainDb": 1.8,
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

    take_profiles = {
        1: {"temp": 0.76, "top_p": 0.93, "silence_p": 0.14, "tempo_mul": 1.00, "tag": "Balanced natural delivery"},
        2: {"temp": 0.84, "top_p": 0.95, "silence_p": 0.12, "tempo_mul": 1.02, "tag": "Dynamic expressive bounce"},
        3: {"temp": 0.70, "top_p": 0.90, "silence_p": 0.17, "tempo_mul": 0.98, "tag": "Measured deliberate cadence"},
    }
    prof = take_profiles[take_idx]
    seed = (sum(ord(ch) * (i + 1) for i, ch in enumerate(line_spec["id"])) % 10000) * 10 + take_idx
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
            atempo = max(0.95, min(1.06, float(part.get("atempo", 1.0)) * prof["tempo_mul"]))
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
            line_spec.get("synthText", line_spec["captionText"]),
            voice=voice_name,
            temperature=prof["temp"],
            top_p=prof["top_p"],
            silence_p=prof["silence_p"],
        )
        raw = trim_edges(np.asarray(raw, dtype=np.float32), 48000)
        tmp_in = TAKES_DIR / f"_tmp_{line_spec['id']}_t{take_idx}_in.wav"
        tmp_out = TAKES_DIR / f"_tmp_{line_spec['id']}_t{take_idx}_out.wav"
        sf.write(str(tmp_in), raw, 48000)
        atempo = max(0.95, min(1.06, float(line_spec.get("atempo", 1.0)) * prof["tempo_mul"]))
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
    print("🎙️ Initializing VieNeu-TTS v3 Turbo (48kHz Southern Vietnamese Cast for Bài 22)...")
    tts = Vieneu(mode="v3turbo")

    FPS = 24
    scenes_out: list[dict[str, Any]] = []
    global_cursor_frame = 0
    total_takes_count = 0

    for sc in SCENES_SCRIPT:
        lead_frames = round(float(sc.get("leadInSec", 0.9)) * FPS)
        tail_frames = round(float(sc.get("tailOutSec", 1.4)) * FPS)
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
                            "file": f"audio/bai22/takes/{t_file.name}",
                            "styleTag": "Cached take",
                            **st,
                        }
                    )
                else:
                    info = synthesize_one_take(tts, l_spec, t_i, t_file)
                    takes_info.append(
                        {
                            **info,
                            "file": f"audio/bai22/takes/{t_file.name}",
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
                    "selectedFile": f"audio/bai22/selected/{lid}.wav",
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

            gap_sec = float(l_spec.get("pauseAfterLineSec", 0.38 if l_idx < len(sc["lines"]) - 1 else 0.0))
            local_cursor_frame = line_end_local + round(gap_sec * FPS)

        # Target ~15.0s (360 frames @ 24fps) per scene so 30 scenes ≈ 7m30s (450s),
        # expanding smoothly whenever unhurried dialogue requires extra breathing room!
        raw_scene_frames = local_cursor_frame + tail_frames
        min_scene_frames = 352  # 14.67s minimum per scene
        scene_frames = max(min_scene_frames, raw_scene_frames)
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
        "episodeTitle": "Tập 02: BÍ MẬT NĂNG LƯỢNG BÊN TRONG HẠT NHÂN",
        "lessonTitle": "Bài 22: Phản ứng hạt nhân và năng lượng liên kết (SGK Vật lí 12 KNTT, tr. 96–103)",
        "fps": FPS,
        "sampleRate": 48000,
        "totalFrames": global_cursor_frame,
        "totalDurationSec": total_sec,
        "totalDurationFormatted": f"{int(total_sec // 60):02d}:{total_sec % 60:05.2f}",
        "totalLines": sum(len(s["lines"]) for s in scenes_out),
        "totalTakesSynthesized": total_takes_count,
        "scenes": scenes_out,
    }

    manifest_path = OUT_DIR / "bai22-voice-manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"\n🎬 BÀI 22 30-SCENE VOICE SESSION COMPLETE: {manifest['totalLines']} lines ({total_takes_count} takes), "
        f"{global_cursor_frame} frames = {manifest['totalDurationFormatted']} ({total_sec}s)"
    )
    print(f"📄 Manifest saved to: {manifest_path}")


if __name__ == "__main__":
    main()
