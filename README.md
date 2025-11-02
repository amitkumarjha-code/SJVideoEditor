# SJ Video Editor

A powerful browser-based video editing platform built with React, TypeScript, and FFmpeg.wasm.

## Features

✅ **Core Editing Features**
- Multiple video clip upload and management
- Drag & drop media library
- Timeline-based editing with multiple tracks (video, audio, text)
- Video preview with playback controls
- Trim clips with draggable handles
- Rearrange clips on timeline
- Audio control (mute, volume adjustment)
- Audio waveform visualization

🎨 **Advanced Features**
- Video effects (brightness, contrast, saturation, blur, sharpen, grayscale, sepia)
- Transition effects (fade, crossfade, wipe, dissolve, slide, zoom)
- **Picture-in-Picture (PIP) overlays** with positioning and customization
- Text overlays with customizable fonts, colors, and styles
- Properties panel for detailed clip editing
- **Undo/Redo functionality** (Ctrl+Z / Ctrl+Y)
- Keyboard shortcuts for efficient editing
- **Full FFmpeg-based video export with effects and transitions**

🎬 **Planned Features**
- Background music mixing
- Timeline markers and comments
- AI-powered auto-captioning
- AI background removal
- Magic clips generation
- Advanced drag-and-drop clip reordering

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Video Processing**: FFmpeg.wasm
- **State Management**: Zustand
- **File Upload**: react-dropzone
- **Drag & Drop**: @dnd-kit

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Project Structure

```
src/
├── components/          # React components
│   ├── MediaLibrary/   # Media upload and management
│   ├── Timeline/       # Timeline editor components
│   ├── Preview/        # Video preview player
│   └── Controls/       # Playback and export controls
├── stores/             # Zustand state management
│   ├── mediaStore.ts
│   ├── timelineStore.ts
│   └── editorStore.ts
├── services/           # Business logic
│   └── ffmpegService.ts
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── App.tsx             # Main application component
```

## Usage

1. **Upload Media**: Drag and drop video, audio, or image files into the media library
2. **Add to Timeline**: Click on uploaded media and then click on a track in the timeline to add clips
3. **Trim Clips**: Select a clip and drag the edges to trim
4. **Adjust Properties**: Select a clip to view and edit properties (volume, duration, etc.)
5. **Add Text**: Click "Add Text" button to create text overlays
6. **Apply Effects**: Click "Effects" button to add video filters
7. **Preview**: Use the video player to preview your edits
8. **Export**: Click "Export Video" to configure and render your final video

### Keyboard Shortcuts

- **Space**: Play/Pause
- **Delete/Backspace**: Remove selected clip
- **Arrow Left/Right**: Navigate timeline (±1s, or ±5s with Shift)
- **Home/End**: Jump to start/end of timeline
- **J/K/L**: Rewind/Pause/Forward (frame-by-frame control)
- **Ctrl+Z**: Undo last action
- **Ctrl+Y** or **Ctrl+Shift+Z**: Redo action

## Browser Compatibility

This application requires a modern browser with support for:
- WebAssembly
- SharedArrayBuffer (for FFmpeg.wasm)
- Modern JavaScript features (ES2020+)

**Recommended Browsers**:
- Chrome 91+
- Edge 91+
- Firefox 89+
- Safari 15.2+

## Development Roadmap

### Phase 1: Core Infrastructure ✅
- [x] Project setup
- [x] File structure
- [x] State management
- [x] FFmpeg integration

### Phase 2: Media Upload & Library ✅
- [x] Upload component
- [x] Media grid
- [x] Thumbnail generation

### Phase 3: Timeline Editor ✅
- [x] Timeline component
- [x] Multi-track support
- [x] Clip management

### Phase 4: Trimming & Audio Control ✅
- [x] Clip trimming UI with draggable handles
- [x] Audio waveform visualization
- [x] Volume controls

### Phase 5: Text Overlays ✅
- [x] Text layer system
- [x] Text editor UI with styling options
- [x] Font, size, color, alignment controls

### Phase 6: Effects ✅
- [x] Video filters (brightness, contrast, saturation, etc.)
- [x] Effects panel UI
- [x] Apply/remove effects

### Phase 7: Advanced Features ✅
- [x] Properties panel
- [x] Keyboard shortcuts
- [x] Export dialog
- [x] Transition effects (fade, crossfade, wipe, dissolve, slide, zoom)
- [x] Complete FFmpeg export rendering
- [x] Picture-in-Picture overlays
- [x] Undo/Redo functionality
- [ ] Background music mixing
- [ ] Timeline markers
- [ ] Enhanced drag-and-drop reordering

### Phase 8: AI Integration 📋
- [ ] Auto-captioning
- [ ] Background removal
- [ ] Magic clips

### Phase 9: Export & Rendering 📋
- [ ] Export pipeline
- [ ] Progress tracking
- [ ] Quality settings

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Built with [FFmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)
- UI inspired by professional video editing software
- Icons from [Heroicons](https://heroicons.com/)

---

Made with ❤️ by SJ
