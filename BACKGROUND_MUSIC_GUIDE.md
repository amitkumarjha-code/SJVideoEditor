# 🎵 Background Music & Audio Ducking - Complete Guide

## Overview

The Background Music & Audio Ducking feature allows you to add professional background music to your videos with automatic volume reduction during dialogue sections. This creates a polished, broadcast-quality audio mix.

---

## 🎯 Key Features

### 1. **Dedicated Music Track**
- Separate background music track in timeline
- Independent from regular audio tracks
- Visual separation for better organization
- Mute/unmute capability

### 2. **Smart Audio Ducking**
- Automatically reduces music volume during dialogue
- Configurable ducking amount (10-90%)
- Smooth transitions to avoid abrupt changes
- Real-time detection of dialogue clips

### 3. **Professional Controls**
- **Volume Control**: 0-100% (default: 30%)
- **Fade In**: 0-10 seconds (smooth music entry)
- **Fade Out**: 0-10 seconds (smooth music exit)
- **Loop to Fill**: Automatically repeat music to match video length

### 4. **Multi-Track Audio Mixing**
- Mix video audio, dialogue, and background music
- Preserve original audio quality
- AAC audio codec for compatibility
- 192kbps bitrate for optimal quality

---

## 🚀 How to Use

### Step 1: Upload Audio Files
```
1. Click "Upload Media" in the left sidebar
2. Select one or more audio files (MP3, WAV, etc.)
3. Audio files appear in your media library
```

### Step 2: Open Music Panel
```
1. Click the "Music" button in the toolbar
2. Music panel opens with all available audio files
3. Select your desired background music
```

### Step 3: Configure Settings
```
Volume Control:
- Adjust background music volume (0-100%)
- Default: 30% for subtle background presence
- Preview: Slider shows percentage in real-time

Fade In/Out:
- Set fade in duration (0-10s) for smooth start
- Set fade out duration (0-10s) for smooth ending
- Prevents jarring audio cuts

Audio Ducking:
- Toggle ON/OFF to enable automatic volume reduction
- Set ducking amount (10-90%)
  * 10% = music at 90% during dialogue
  * 50% = music at 50% during dialogue
  * 90% = music at 10% during dialogue

Loop to Fill Video:
- Toggle ON to automatically loop music
- Music repeats seamlessly until video ends
- Final loop includes automatic fade out
```

### Step 4: Add Music to Timeline
```
1. Click "Add to Background Music Track" button
2. Music appears on dedicated music track
3. Green audio waveform displayed
4. Settings stored with clip (volume, fades, etc.)
```

### Step 5: Export with Music
```
1. Click "Export Video" button
2. FFmpeg processes:
   - Applies fade in/out to music
   - Detects dialogue on audio tracks
   - Reduces music volume during dialogue
   - Mixes all audio tracks together
3. Final video includes professional audio mix
```

---

## 📊 How Audio Ducking Works

### Detection Process
```
1. System scans all audio tracks (except music track)
2. Identifies clips with audio enabled
3. Records start time and duration of each dialogue clip
4. Creates ducking timeline
```

### Volume Reduction
```
During Export:
┌─────────────────────────────────────────┐
│ Music at 100% volume                    │
├─────────────────────────────────────────┤
│ Dialogue starts → Music ducks to 30%   │
│ (if ducking amount = 70%)               │
├─────────────────────────────────────────┤
│ Dialogue ends → Music returns to 100%  │
└─────────────────────────────────────────┘

Transitions:
- 0.5 second smooth fade down before dialogue
- Constant reduced volume during dialogue
- 0.5 second smooth fade up after dialogue
```

### FFmpeg Implementation
```bash
# Ducking Filter Chain
[music]volume=enable='between(t,START,END)':volume=DUCK_LEVEL[ducked]
[video_audio][ducked]amix=inputs=2:duration=first[final_audio]

# Result: Smooth, professional audio mix
```

---

## 🎨 UI Components

### Music Panel (Dialog)
**Location**: Click "Music" button in toolbar

**Sections**:
1. **Music Library Grid**
   - 2-column layout
   - Audio file cards with:
     - Music note icon
     - File name
     - Duration display
     - Selection indicator
   - Empty state with instructions

2. **Music Settings Panel**
   - Volume slider (0-100%)
   - Fade in slider (0-10s)
   - Fade out slider (0-10s)
   - Loop to fill toggle
   - Audio ducking toggle
   - Ducking amount slider (10-90%)
   - Add button (primary action)

3. **Current Music Clips**
   - Table view of added clips
   - Shows: Music name, duration, start time, volume
   - Remove button for each clip

### Timeline Track
**Background Music Track**:
- Position: Between audio and text tracks
- Height: 60px
- Color: Green waveforms
- Clips show fade in/out visually

---

## 🔧 Technical Details

### File Structure
```
src/
├── components/Audio/
│   └── MusicPanel.tsx              # Main music management UI
├── services/
│   └── ffmpegService.ts            # Export with ducking logic
├── stores/
│   ├── timelineStore.ts            # Music track definition
│   └── historyStore.ts             # Undo/redo support
└── utils/
    └── musicUtils.ts               # Music helper functions
```

### Music Utilities (`musicUtils.ts`)
```typescript
// Check if music covers entire video
checkMusicCoverage(clips, duration)

// Calculate loop count needed
calculateLoopCount(musicDuration, videoDuration)

// Generate looped clips
generateLoopedMusicClips(clip, videoDuration)

// Validate settings
validateMusicSettings({ volume, fadeIn, fadeOut, ducking })

// Calculate ducked volume
calculateDuckedVolume(original, duckingAmount)

// Build FFmpeg ducking filter
buildDuckingFilter(audioClips, duckingAmount)
```

### Export Pipeline Enhancement
```typescript
async exportVideo(timeline, mediaBlobs, settings) {
  // 1. Process video clips
  // 2. Concatenate video clips
  // 3. Process music clips (NEW)
  //    - Apply volume settings
  //    - Apply fade in/out
  //    - Concatenate if multiple clips
  // 4. Apply audio ducking (NEW)
  //    - Detect dialogue clips
  //    - Build ducking filter
  //    - Mix video audio + ducked music
  // 5. Return final video with mixed audio
}
```

---

## 📋 Best Practices

### Volume Levels
```
✅ Recommended:
- Background music: 20-30%
- Dialogue/narration: 80-100%
- Ducking amount: 50-70%

❌ Avoid:
- Background music > 50% (too loud)
- Ducking amount < 20% (not enough reduction)
- Fade in/out > 5s for short videos
```

### Music Selection
```
✅ Good Choices:
- Instrumental tracks (no vocals)
- Consistent tempo and energy
- Loop-friendly (seamless repeat)
- Appropriate mood for content

❌ Poor Choices:
- Songs with prominent vocals
- Dynamic volume changes
- Sudden starts/stops
- Copyrighted music without license
```

### Workflow Tips
```
1. Add video clips first
2. Add dialogue/narration
3. Add background music last
4. Preview audio balance
5. Adjust ducking if needed
6. Export and review
```

---

## 🎬 Example Workflows

### 1. Podcast with Intro Music
```
Steps:
1. Upload podcast audio (voice recording)
2. Upload intro music track
3. Add voice to audio track
4. Open Music Panel
5. Select intro music
6. Settings:
   - Volume: 40%
   - Fade in: 3s
   - Fade out: 2s
   - Ducking: 70% (music at 30% during speech)
7. Add music to timeline
8. Export video

Result: Professional podcast with background music that 
automatically ducks during speech
```

### 2. Corporate Video
```
Steps:
1. Upload video clips (product demos, interviews)
2. Upload corporate background music
3. Arrange video clips on timeline
4. Open Music Panel
5. Select background music
6. Settings:
   - Volume: 25%
   - Fade in: 4s
   - Fade out: 4s
   - Loop to fill: ON
   - Ducking: 60%
7. Add music
8. Export

Result: Corporate video with consistent background music 
that loops seamlessly and ducks during narration
```

### 3. YouTube Tutorial
```
Steps:
1. Upload tutorial video with voiceover
2. Upload energetic background music
3. Arrange content on timeline
4. Open Music Panel
5. Select music track
6. Settings:
   - Volume: 30%
   - Fade in: 2s
   - Fade out: 3s
   - Loop to fill: ON
   - Ducking: 70% (keep focus on instruction)
7. Add to timeline
8. Export

Result: Tutorial video with background music that stays 
subtle during explanations
```

---

## 🔍 Troubleshooting

### Issue: Music too loud
**Solution**: Reduce volume slider to 20-30%

### Issue: Music doesn't duck during dialogue
**Solution**: 
1. Ensure audio ducking is enabled
2. Check that dialogue clips are on audio track (not music track)
3. Verify clips have audioEnabled = true

### Issue: Music ends before video
**Solution**: Enable "Loop to Fill Video" toggle

### Issue: Abrupt music transitions
**Solution**: Increase fade in/out duration to 2-3 seconds

### Issue: Can't hear music in export
**Solution**: 
1. Check music track is not muted
2. Verify music volume > 0%
3. Ensure music clips are on timeline

---

## 🎯 Feature Comparison

| Feature | Before | After |
|---------|--------|-------|
| Background Music | Manual mixing | Dedicated track |
| Volume Control | Fixed | Adjustable 0-100% |
| Fade In/Out | Manual editing | Automated 0-10s |
| Audio Ducking | Not available | Automatic |
| Music Looping | Manual duplication | Auto loop-to-fill |
| Multi-track Mix | Single audio track | Video + Music mixing |

---

## 📈 Technical Specifications

### Audio Processing
- **Codec**: AAC
- **Bitrate**: 192 kbps
- **Sample Rate**: Inherited from source
- **Channels**: Stereo

### Ducking Parameters
- **Transition Duration**: 0.5 seconds
- **Ducking Range**: 10-90%
- **Filter**: FFmpeg volume filter
- **Mixing**: amix filter with 2 inputs

### Performance
- **Music Processing**: ~1-2 seconds per clip
- **Ducking Overhead**: Minimal (filter-based)
- **Export Speed**: Same as video encoding
- **Memory Usage**: Efficient streaming

---

## 🚀 Future Enhancements

### Planned Features
- [ ] Visual ducking waveform preview
- [ ] Custom ducking curves (linear, exponential)
- [ ] Side-chain compression (advanced ducking)
- [ ] Multiple music tracks
- [ ] Beat detection for sync
- [ ] Audio normalization
- [ ] EQ controls for music

### Under Consideration
- [ ] AI-based music selection
- [ ] Automatic beat matching
- [ ] Music library integration (royalty-free)
- [ ] Real-time audio preview with ducking
- [ ] Advanced audio effects (reverb, compression)

---

## 📚 Additional Resources

### FFmpeg Audio Filters
- [Volume Filter](https://ffmpeg.org/ffmpeg-filters.html#volume)
- [Amix Filter](https://ffmpeg.org/ffmpeg-filters.html#amix)
- [Afade Filter](https://ffmpeg.org/ffmpeg-filters.html#afade)

### Audio Production Concepts
- **Ducking**: Automatic volume reduction triggered by another signal
- **Side-chain**: Using one audio signal to control another
- **Mixing**: Combining multiple audio sources into one
- **Fade**: Gradual volume increase (in) or decrease (out)

---

## ✨ Summary

The Background Music & Audio Ducking feature provides professional-grade audio mixing capabilities directly in your browser. With automatic volume control, smooth transitions, and intelligent ducking, you can create broadcast-quality videos without complex audio editing software.

**Key Takeaways**:
- ✅ Dedicated music track for organization
- ✅ Automatic audio ducking during dialogue
- ✅ Professional fade in/out controls
- ✅ Seamless music looping
- ✅ Multi-track audio mixing
- ✅ Export-time processing (no preview lag)

Start creating professional videos with perfect audio balance today! 🎬🎵
