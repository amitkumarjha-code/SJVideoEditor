# 🎵 Audio Visualization Quick Reference

## Overview
This guide provides quick instructions for using the audio visualization features in SJ Video Editor.

---

## Features at a Glance

### 1. Automatic Waveform Generation
**When**: During audio file upload
**Where**: Media Library → Upload Zone
**What**: Automatically generates visual waveform for all audio files

### 2. Timeline Waveforms
**When**: Audio/video clips on timeline
**Where**: Timeline → Audio/Video clips
**What**: Shows waveform overlay on clips with audio

### 3. Real-time Volume Meter
**When**: During video playback
**Where**: Video Preview (top-right corner)
**What**: Live volume monitoring with color-coded levels

---

## User Guide

### Uploading Audio Files

1. **Drag & Drop** or **Click Upload**
2. System automatically:
   - Extracts audio metadata
   - Generates waveform (200 samples)
   - Creates thumbnail
   - Stores waveform data
3. Progress indicator shows waveform generation
4. ✅ Waveform ready for timeline use

**Tip**: Waveform is generated once and cached for performance!

---

### Viewing Waveforms on Timeline

#### For Audio Clips
- Waveform displays in **green** (#10b981)
- Appears when clip width > 50px
- Scales with zoom level
- Semi-transparent overlay

#### For Video Clips with Audio
- Waveform displays in **blue** (#3b82f6)
- Same behavior as audio clips
- Shows audio track of video

**Tip**: Zoom in for more detailed waveform view!

---

### Using Volume Meter

#### When Visible
- Appears during video playback
- Located in top-right of preview
- Hidden when muted

#### Visual Indicators
```
Level         Color      Position
────────────────────────────────
0-25%         Green      Bottom
25-50%        Yellow     Middle
50-75%        Orange     Upper
75-100%       Red        Top
```

#### Level Markers
- 25% - First marker
- 50% - Second marker
- 75% - Third marker
- 100% - Top marker

#### Percentage Display
- Shows current volume level
- Updates in real-time (60fps)
- White text for visibility

**Tip**: Watch for red levels to avoid audio clipping!

---

## Technical Details

### Waveform Data Structure
```typescript
interface WaveformData {
  peaks: number[];      // 200 amplitude values (0-1)
  duration: number;     // Total audio duration
  sampleRate: number;   // Audio sample rate
}
```

### Storage
- Waveform stored in `MediaItem.waveform`
- Persists with project save/load
- Included in project export/import

### Performance
- Generated once during upload
- Cached in media item
- Reused across timeline
- No regeneration on render

---

## Keyboard Shortcuts

While no specific shortcuts for waveform features, related shortcuts:

```
Space         - Play/Pause (triggers volume meter)
Ctrl+S        - Save project (includes waveform data)
Delete        - Remove clip (and its waveform display)
```

---

## Troubleshooting

### Waveform Not Appearing

**Problem**: No waveform on timeline clip

**Solutions**:
1. Check clip width > 50px (zoom in)
2. Verify audio exists in file
3. Re-upload file if waveform data missing
4. Check browser console for errors

---

### Volume Meter Not Showing

**Problem**: No volume meter during playback

**Solutions**:
1. Ensure video is playing
2. Check audio is not muted
3. Verify video has audio track
4. Refresh page if issue persists

---

### Waveform Generation Fails

**Problem**: Upload succeeds but no waveform

**Solutions**:
1. Check audio format compatibility
2. Try re-uploading file
3. Check browser console for errors
4. Verify Web Audio API support

**Supported Formats**: MP3, WAV, AAC, OGG (browser-dependent)

---

## Advanced Tips

### Optimizing Performance
1. **Smaller clips**: Trim before upload for faster processing
2. **Zoom smartly**: Waveforms render only when visible
3. **Cache hits**: Reuse same audio file for multiple clips

### Best Practices
1. **Monitor levels**: Use volume meter to catch audio issues early
2. **Visual editing**: Use waveforms to identify audio events
3. **Sync alignment**: Align clips using waveform peaks
4. **Quality check**: Red volume = potential clipping

### Workflow Integration
1. Upload audio → Check waveform generated ✅
2. Add to timeline → Verify waveform displays ✅
3. Play preview → Monitor volume meter ✅
4. Export → Waveform data saved in project ✅

---

## Browser Compatibility

### Required APIs
- ✅ Web Audio API
- ✅ Canvas 2D Context
- ✅ AudioContext
- ✅ AnalyserNode

### Supported Browsers
| Browser | Minimum Version | Status |
|---------|----------------|--------|
| Chrome  | 90+            | ✅ Full Support |
| Edge    | 90+            | ✅ Full Support |
| Firefox | 88+            | ✅ Full Support |
| Safari  | 14+            | ✅ Full Support |

---

## Common Use Cases

### 1. Audio Podcast Editing
```
Upload audio → See waveform on timeline →
Identify speech vs silence → Trim silences →
Monitor levels during preview → Export
```

### 2. Music Video Creation
```
Upload music track → Add to timeline →
Use waveform to sync video cuts to beats →
Monitor levels to prevent clipping →
Export final video
```

### 3. Voice-over Alignment
```
Upload video + voice-over →
View both waveforms on timeline →
Align voice-over peaks with video events →
Check levels with volume meter →
Export synchronized result
```

---

## FAQ

**Q: Why is waveform generation slow?**
A: Large files take longer. Generation happens once during upload and is cached.

**Q: Can I disable waveform display?**
A: Currently always shown when clip > 50px. Hide by zooming out.

**Q: Does waveform affect export?**
A: No, it's visualization only. Export uses original audio.

**Q: Can I edit audio by clicking waveform?**
A: Not yet - planned for future enhancement.

**Q: Are waveforms saved with projects?**
A: Yes, waveform data is included in project save/load.

---

## Feature Roadmap

### Planned Enhancements
- [ ] Click waveform to set trim points
- [ ] Waveform-based beat detection
- [ ] Audio scrubbing on waveform hover
- [ ] Spectral analysis view
- [ ] Multi-channel (stereo) waveforms
- [ ] Audio sync markers
- [ ] Automatic audio ducking

---

## Support

### Getting Help
1. Check browser console for error messages
2. Verify browser compatibility
3. Try refreshing the page
4. Re-upload problematic files

### Reporting Issues
Include:
- Browser version
- File format & size
- Steps to reproduce
- Console error messages
- Screenshots if applicable

---

## Examples

### Example 1: Podcast Editing
```
1. Upload podcast.mp3 (✅ Waveform generated)
2. Drag to timeline (✅ Green waveform visible)
3. Identify intro music (tall peaks)
4. Identify speech sections (medium peaks)
5. Identify silence (flat line)
6. Trim silence sections
7. Play to verify (✅ Volume meter shows levels)
8. Export final podcast
```

### Example 2: Music Sync
```
1. Upload song.mp3 (✅ Waveform generated)
2. Upload video clips
3. Add song to audio track (✅ Green waveform)
4. Add videos to video track (✅ Blue waveform if audio)
5. Align video cuts with song beats (use waveform peaks)
6. Play to check sync (✅ Volume meter confirms levels)
7. Export music video
```

---

## Color Guide

### Waveforms
- 🟢 **Green** (#10b981): Audio clips
- 🔵 **Blue** (#3b82f6): Video clips with audio

### Volume Meter
- 🟢 **Green** (#22c55e): Safe levels (0-50%)
- 🟡 **Yellow** (#eab308): Moderate (50-75%)
- 🔴 **Red** (#ef4444): High/Clipping (75-100%)

---

## Conclusion

Audio visualization in SJ Video Editor provides:
- ✅ Automatic waveform generation
- ✅ Timeline waveform display
- ✅ Real-time volume monitoring
- ✅ Performance optimized
- ✅ User-friendly interface

**Start using it**: Just upload an audio file and watch the magic happen! 🎉

---

**Last Updated**: January 2025
**Version**: 1.0.0
