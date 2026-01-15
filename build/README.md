# App Icons

Place your app icons in this directory:

## macOS
- `icon.icns` - macOS app icon (required for Mac builds)
  - Generate from a 1024x1024 PNG using tools like `iconutil` or online converters

## Windows
- `icon.ico` - Windows app icon (required for Windows builds)
  - Should include multiple sizes: 16x16, 32x32, 48x48, 64x64, 128x128, 256x256

## Linux
- `icons/` directory with PNG files at various sizes:
  - `16x16.png`
  - `32x32.png`
  - `48x48.png`
  - `64x64.png`
  - `128x128.png`
  - `256x256.png`
  - `512x512.png`

## Quick Icon Generation

You can use online tools like:
- https://www.icoconverter.com/ (for .ico)
- https://cloudconvert.com/png-to-icns (for .icns)

Or use `electron-icon-builder`:
```bash
npm install -g electron-icon-builder
electron-icon-builder --input=./icon.png --output=./build
```
