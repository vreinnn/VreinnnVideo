# Third-Party Notices

VreinnnVideo bundles the following third-party open-source software as external command-line tools.

## FFmpeg

- **Included Binaries:** `ffmpeg.exe`, `ffprobe.exe`, `ffplay.exe`
- **Version:** `n9.1-16-gc287508b84-20261209` (Win64 GPL build by BtbN/FFmpeg-Builds)
- **License:** GNU General Public License v3.0 (GPLv3)
- **Corresponding Source Code:**
  - Direct archive on this repository: [FFmpeg Source Code (`n9.1-16-gc287508b84`)](https://github.com/vreinnn/VreinnnVideo/releases/tag/ffmpeg-source-n9.1-c287508b84)
  - Upstream FFmpeg commit: https://github.com/FFmpeg/FFmpeg/tree/c287508b84
  - Build scripts & configuration: https://github.com/BtbN/FFmpeg-Builds

FFmpeg is invoked as a separate external executable and is not linked into VreinnnVideo's application code. Users are free to replace `ffmpeg.exe`, `ffprobe.exe`, or `ffplay.exe` or configure a Custom FFmpeg Path in VreinnnVideo Settings.
