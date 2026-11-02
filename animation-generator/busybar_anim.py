#!/usr/bin/env python3
"""Convert an ordered set of image frames into a BUSY Bar .anim file.

Requires Pillow: python3 -m pip install -r requirements.txt
"""

from __future__ import annotations

import argparse
import struct
import sys
from pathlib import Path
from typing import Iterable

from PIL import Image

SIGNATURE = b"bicycle0"
COLOR_FORMAT_BGRA8888 = 2
MAX_RUN_LENGTH = 127


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Create a BUSY Bar .anim file from ordered image frames."
    )
    parser.add_argument(
        "frames",
        nargs="+",
        type=Path,
        help="Frame images, in playback order (PNG is recommended).",
    )
    parser.add_argument("-o", "--output", required=True, type=Path, help="Output .anim file.")
    parser.add_argument("--fps", type=int, default=10, help="Frames per second (default: 10).")
    parser.add_argument(
        "--align",
        choices=("top-left", "center"),
        default="top-left",
        help="Position smaller frames on the largest frame's canvas (default: top-left).",
    )
    return parser.parse_args()


def load_frames(paths: Iterable[Path]) -> list[Image.Image]:
    frames: list[Image.Image] = []
    for path in paths:
        if not path.is_file():
            raise ValueError(f"Frame is not a readable file: {path}")
        try:
            with Image.open(path) as image:
                frames.append(image.convert("RGBA"))
        except OSError as error:
            raise ValueError(f"Cannot read image {path}: {error}") from error
    return frames


def bgra_frame(image: Image.Image, canvas_size: tuple[int, int], align: str) -> bytes:
    """Place one RGBA image on a transparent canvas and return BGRA pixels."""
    canvas = Image.new("RGBA", canvas_size)
    if align == "center":
        x = (canvas.width - image.width) // 2
        y = (canvas.height - image.height) // 2
    else:
        x = y = 0
    canvas.alpha_composite(image, (x, y))

    rgba = canvas.tobytes()
    bgra = bytearray(len(rgba))
    bgra[0::4], bgra[1::4], bgra[2::4], bgra[3::4] = (
        rgba[2::4],
        rgba[1::4],
        rgba[0::4],
        rgba[3::4],
    )
    return bytes(bgra)


def rle_compress(data: bytes, block_size: int = 4) -> bytes:
    """Encode BUSY Bar's block-based RLE stream."""
    blocks = [data[index : index + block_size] for index in range(0, len(data), block_size)]
    output = bytearray()
    literals: list[bytes] = []

    def flush_literals() -> None:
        while literals:
            chunk = literals[:MAX_RUN_LENGTH]
            del literals[:MAX_RUN_LENGTH]
            output.append(0x80 | len(chunk))
            output.extend(b"".join(chunk))

    index = 0
    while index < len(blocks):
        run_length = 1
        while (
            run_length < MAX_RUN_LENGTH
            and index + run_length < len(blocks)
            and blocks[index + run_length] == blocks[index]
        ):
            run_length += 1

        if run_length >= 3:
            flush_literals()
            output.append(run_length)
            output.extend(blocks[index])
        else:
            literals.extend(blocks[index : index + run_length])
        index += run_length

    flush_literals()
    return bytes(output)


def collapse_frames(frames: list[bytes]) -> list[tuple[bytes, int]]:
    """Coalesce consecutive identical images into one frame with a duration."""
    collapsed: list[tuple[bytes, int]] = []
    for frame in frames:
        if collapsed and collapsed[-1][0] == frame and collapsed[-1][1] < 255:
            previous, duration = collapsed[-1]
            collapsed[-1] = (previous, duration + 1)
        else:
            collapsed.append((frame, 1))
    return collapsed


def encode_anim(frames: list[bytes], width: int, height: int, fps: int) -> bytes:
    if not 1 <= width <= 255 or not 1 <= height <= 255:
        raise ValueError(f"Canvas {width}x{height} is outside the .anim format's 1–255 pixel limit.")
    if not 1 <= fps <= 255:
        raise ValueError("--fps must be between 1 and 255.")

    stored_frames = collapse_frames(frames)
    payload = bytearray()
    max_frame_size = 0
    for raw, duration in stored_frames:
        compressed = rle_compress(raw)
        encoding, content = (1, compressed) if len(compressed) < len(raw) else (0, raw)
        if len(content) > 0xFFFF:
            raise ValueError(
                f"A frame needs {len(content)} bytes, but .anim frames are limited to 65535 bytes. "
                "Resize the images."
            )
        max_frame_size = max(max_frame_size, len(content))
        payload.extend(struct.pack("<BBH", encoding, duration, len(content)))
        payload.extend(content)

    # One named section covering the entire animation.
    name = b"default\x00"
    header_size = 36
    section_size = 4 + 4 + 4 + 1 + len(name)
    section = struct.pack(
        "<IIIB",
        0,
        len(frames) - 1,
        header_size + section_size,
        stored_frames[0][1],
    ) + name
    header = struct.pack(
        "<8sBBBBBHxIIIII",
        SIGNATURE,
        0,
        width,
        height,
        COLOR_FORMAT_BGRA8888,
        fps,
        max_frame_size,
        len(section),
        len(payload),
        1,
        len(stored_frames),
        len(frames),
    )
    return header + section + payload


def main() -> int:
    args = parse_args()
    try:
        images = load_frames(args.frames)
        width = max(image.width for image in images)
        height = max(image.height for image in images)
        frames = [bgra_frame(image, (width, height), args.align) for image in images]
        animation = encode_anim(frames, width, height, args.fps)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_bytes(animation)
    except ValueError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2

    print(
        f"Wrote {args.output} ({width}x{height}, {len(frames)} display frames, "
        f"{len(animation)} bytes)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
