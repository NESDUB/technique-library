# Alpha Bounding Box Cropping

**Category:** Image processing / transparency

## Definition

Perform alpha-aware bounding box cropping to eliminate redundant transparent margins while preserving all non-transparent and semi-transparent pixels, including soft shadows. Do not rescale, resample, or otherwise modify the original image content.

## Tool

[`alpha_crop.py`](alpha_crop.py) crops a PNG to its alpha bounding box without resampling. It saves the result as PNG, keeps any embedded ICC profile, and checks that the saved pixels match the crop exactly.

Requires Python 3 and Pillow (`pip install pillow`).

```sh
python3 alpha_crop.py input.png output.png
python3 alpha_crop.py input.png output.png --threshold 5
```

`--threshold` (0-255, default 0) ignores pixels whose alpha is at or below that level when finding the bounds. Leave it at 0 to keep every semi-transparent pixel, including the faintest shadow edges. The script prints the original size, the cropped size and the bounds.
