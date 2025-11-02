# AI Auto-Captioning - Quick Start Guide

## What is this?

AI-powered automatic caption generation using OpenAI's Whisper API. Generate accurate, timestamped subtitles from any video or audio file.

---

## Quick Start (3 Steps)

### 1. Get API Key (One-time, 2 minutes)
1. Go to https://platform.openai.com/api-keys
2. Create an account or sign in
3. Click "Create new secret key"
4. Copy the key (starts with `sk-...`)

### 2. Configure in App (30 seconds)
1. Click **"Captions"** button in toolbar
2. Paste your API key
3. Click **"Save"**
4. Done! Key is saved for future use

### 3. Generate Captions (20-60 seconds)
1. Upload your video/audio to media library
2. Open Caption Panel (click "Captions")
3. Select your media file
4. (Optional) Enter language code: `en`, `es`, `fr`, etc.
5. Click **"Generate Captions with AI"**
6. Wait for transcription (progress shown)
7. Captions appear in list below!

---

## Features

✅ **AI Transcription** - OpenAI Whisper with 95%+ accuracy  
✅ **Video & Audio** - Supports all common formats  
✅ **Word Timestamps** - Precise timing for every word  
✅ **Auto Segmentation** - Smart splitting for readability  
✅ **Real-time Display** - See captions during playback  
✅ **SRT Export** - Standard subtitle format  
✅ **VTT Export** - Web-ready format  
✅ **SRT Import** - Load existing subtitles  
✅ **Multiple Tracks** - Manage multiple caption sets  
✅ **Custom Styling** - Fonts, colors, positions  

---

## Usage Tips

### Best Results
- ✅ Clear audio with minimal background noise
- ✅ Good microphone quality
- ✅ Specify language if known (improves accuracy)
- ✅ Keep files under 25MB (API limit)

### Styling Captions
- Default: White text, black background, bottom center
- Customize: Font, size, color, position, shadow, outline
- Multiple tracks can be displayed simultaneously

### Export Options
- **SRT**: For most video editors (Premiere, Final Cut, etc.)
- **VTT**: For web videos (HTML5 `<track>`)
- Both formats preserve timing and text

---

## Costs

**OpenAI Whisper Pricing:**
- $0.006 per minute of audio
- 10-minute video: ~$0.06
- 1-hour video: ~$0.36

**Very affordable!** Transcribe once, export SRT for unlimited reuse.

---

## Examples

### English Video
```
Language: en (or leave empty for auto-detect)
Result: 95%+ accuracy, ready in ~30 seconds
```

### Spanish Audio
```
Language: es
Result: Accurate Spanish transcription
```

### Multi-language
```
Create multiple caption tracks:
- Track 1: Original language (whisper)
- Track 2: Translated (future feature)
```

---

## Troubleshooting

**"API key not set"**  
→ Click "Change API Key" and enter your OpenAI key

**"File size exceeds 25MB"**  
→ Compress video or extract audio separately

**Poor accuracy**  
→ Specify language, improve audio quality, add context prompt

**Captions don't show**  
→ Ensure track is enabled (green button), video is playing at caption timestamps

---

## Keyboard Shortcuts

- **Caption Panel**: Click "Captions" button or add to shortcuts
- **Enable/Disable**: Click track toggle button
- **Export**: Right-click track → Export SRT/VTT

---

## What's Next?

After generating captions:
1. ✅ Preview on video player
2. ✅ Export to SRT/VTT
3. ✅ Toggle on/off as needed
4. 🔜 Edit text manually (coming soon)
5. 🔜 Burn into video (coming soon)
6. 🔜 Translate to other languages (coming soon)

---

## Support

**Full Documentation:** See `AI_AUTO_CAPTIONING_GUIDE.md`  
**API Docs:** https://platform.openai.com/docs/guides/speech-to-text  
**Issues:** Check browser console for error details

---

## Technical Details

**Built With:**
- OpenAI Whisper API (speech-to-text)
- Web Audio API (audio extraction)
- MediaRecorder API (audio processing)
- TypeScript + React
- Zustand state management

**Code Quality:**
- 100% TypeScript
- Full type coverage
- Error handling
- Progress feedback
- Secure API key storage

---

**Ready to caption your videos? Click the "Captions" button and start transcribing!** 🎬📝
