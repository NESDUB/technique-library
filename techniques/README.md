# Techniques

Techniques are sorted by domain: `techniques/<domain>/<kebab-case-term>/`. Each technique folder holds `<kebab-case-term>.md` (the term as the heading, its domain, and a definition that can be pasted directly into a prompt) plus any tools that implement it.

## Image processing

| Term | Tools |
| --- | --- |
| [Alpha Bounding Box Cropping](image-processing/alpha-bounding-box-cropping/alpha-bounding-box-cropping.md) | [`alpha_crop.py`](image-processing/alpha-bounding-box-cropping/alpha_crop.py) |

## Procedural reconstruction

Recreating a reference, such as a video scene, in pure code by rebuilding the system that produced it.

| Term | Use |
| --- | --- |
| [Mechanism-First Procedural Reverse Engineering](procedural-reconstruction/mechanism-first-procedural-reverse-engineering/mechanism-first-procedural-reverse-engineering.md) | Step 1: opening brief |
| [Kinetic Identity Reconstruction](procedural-reconstruction/kinetic-identity-reconstruction/kinetic-identity-reconstruction.md) | Step 2: follow-up when the motion does not match |
| [Mechanism-First Reconstruction (One-Shot)](procedural-reconstruction/mechanism-first-reconstruction-one-shot/mechanism-first-reconstruction-one-shot.md) | Steps 1 and 2 in a single prompt |
