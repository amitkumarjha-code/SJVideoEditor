# Magic Clips (AI Highlights) - User Guide

## Overview

Magic Clips is an AI-powered feature that automatically detects and extracts the best moments from your videos. It uses advanced computer vision and audio analysis to identify highlights based on scene changes, audio peaks, and motion intensity.

## Features

### 🎬 Scene Detection
- Automatically detects scene transitions using histogram comparison
- Identifies visual changes and cuts in your video
- Adjustable sensitivity thresholds

### 🔊 Audio Analysis
- Detects audio peaks and volume spikes
- Identifies silence and speech segments
- Analyzes audio intensity patterns

### 💨 Motion Detection
- Measures motion intensity in video segments
- Identifies high-action moments
- Helps find dynamic content

### ⚖️ Intelligent Scoring
- Combines multiple signals for highlight selection
- Weighted scoring algorithm (customizable)
- Generates human-readable reasons for each selection

## How to Use

### Basic Workflow

1. **Open Magic Clips Panel**
   - Click the "Magic Clips" button in the toolbar (purple button with sparkle icon)
   - Keyboard shortcut: Coming soon

2. **Select Video**
   - Click "Select Video" and choose your video file
   - Supported formats: MP4, WebM, OGG, MOV

3. **Configure Settings** (Optional)
   - Adjust max clips, duration, and weights
   - Toggle preferences for audio peaks and motion
   - See "Configuration" section below

4. **Analyze Video**
   - **Quick Preview**: Fast analysis (3 clips max, ~5 seconds)
   - **Full Analysis**: Complete analysis with all your settings

5. **Review Highlights**
   - Each highlight shows:
     - Score (0-100, color-coded)
     - Time range and duration
     - Reason for selection
     - Feature tags (scene change, audio peak, motion)

6. **Add to Timeline**
   - Click "Add to Timeline" on individual highlights
   - Or click "Add All to Timeline" to add all at once

## Configuration

### Basic Settings

- **Max Clips** (1-20)
  - Maximum number of highlights to generate
  - Default: 5

- **Min Duration** (1-10 seconds)
  - Minimum length for each highlight
  - Default: 2 seconds

- **Max Duration** (5-60 seconds)
  - Maximum length for each highlight
  - Default: 10 seconds

### Weight Configuration

Fine-tune how different signals contribute to scoring:

- **Scene Weight** (0-100%)
  - Importance of scene transitions
  - Default: 30%
  - Use case: High for vlogs, montages

- **Audio Weight** (0-100%)
  - Importance of audio peaks
  - Default: 40%
  - Use case: High for music videos, speeches

- **Motion Weight** (0-100%)
  - Importance of high motion
  - Default: 30%
  - Use case: High for sports, action videos

### Preferences

- **Prefer Audio Peaks**
  - Boosts clips with loud audio moments
  - Great for: Music videos, concerts, reactions

- **Prefer High Motion**
  - Boosts clips with intense movement
  - Great for: Sports, action, dance videos

## Analysis Modes

### Quick Preview
- Fast analysis (~5-10 seconds)
- Samples first 20 scenes
- Returns top 3 highlights
- Best for: Quick content review, long videos

### Full Analysis
- Comprehensive analysis
- Analyzes entire video
- Returns up to max clips setting
- Best for: Final selections, short videos

## Understanding Scores

Highlights are scored from 0-100 based on combined features:

- **80-100** (Green): Excellent highlights
  - Strong scene changes
  - Clear audio peaks
  - High motion intensity

- **60-79** (Yellow): Good highlights
  - Moderate features
  - Some standout characteristics

- **0-59** (Red): Basic highlights
  - Minimal features
  - Still potentially interesting

## Tips & Best Practices

### For Music Videos
```
Scene Weight: 20%
Audio Weight: 50%
Motion Weight: 30%
✓ Prefer Audio Peaks
✓ Prefer High Motion
```

### For Vlogs
```
Scene Weight: 40%
Audio Weight: 40%
Motion Weight: 20%
✓ Prefer Audio Peaks
□ Prefer High Motion
```

### For Action/Sports
```
Scene Weight: 25%
Audio Weight: 25%
Motion Weight: 50%
□ Prefer Audio Peaks
✓ Prefer High Motion
```

### For Tutorials/Presentations
```
Scene Weight: 45%
Audio Weight: 45%
Motion Weight: 10%
✓ Prefer Audio Peaks
□ Prefer High Motion
```

## Performance Considerations

### Processing Time
- **Quick Preview**: 5-10 seconds
- **Full Analysis**: Varies by video length
  - 1 minute video: ~15-30 seconds
  - 5 minute video: ~1-2 minutes
  - 30 minute video: ~5-10 minutes

### Optimization Tips
1. Use Quick Preview first for long videos
2. Adjust duration range to reduce candidates
3. Limit max clips for faster processing
4. Lower weights reduce computation

## Feature Tags Explained

### 🎬 Scene Change
- Detected significant visual transition
- Camera cut or scene switch
- Strong histogram difference

### 🔊 Audio Peak
- Detected loud audio moment
- Volume spike or musical peak
- Amplitude above threshold

### 💨 High Motion
- Detected intense movement
- Fast camera motion or subject movement
- Motion score above 60%

## Technical Details

### Scene Detection Algorithm
- Histogram-based comparison (chi-square distance)
- Frame differencing with RMS calculation
- Configurable threshold (default: 0.3)
- Sample rate: 2 frames per second

### Audio Analysis
- RMS (Root Mean Square) volume calculation
- Peak detection with configurable threshold (default: 0.6)
- Silence detection (threshold: 0.1)
- Zero-crossing rate for speech detection

### Scoring Formula
```
Score = (Scene × SceneWeight) + (Audio × AudioWeight) + (Motion × MotionWeight)

With preference boosts:
- If Prefer Audio Peaks + Audio > 0.5: Score × 1.2
- If Prefer Motion + Motion > 0.5: Score × 1.1

Normalized to 0-100 scale
```

## Troubleshooting

### No Highlights Detected

**Possible causes:**
- Video too short
- Min/max duration too restrictive
- Threshold too high

**Solutions:**
- Try Quick Preview first
- Reduce min duration to 1 second
- Increase max duration
- Lower all weights to 20-30%

### Low Quality Highlights

**Possible causes:**
- Inappropriate weight configuration
- Wrong preferences for content type

**Solutions:**
- Match settings to content type (see Tips section)
- Try different weight combinations
- Enable/disable preferences

### Slow Performance

**Possible causes:**
- Very long video
- High resolution source

**Solutions:**
- Use Quick Preview mode
- Split long videos into segments
- Reduce max clips setting

## Keyboard Shortcuts

Coming in next update:
- `Alt+M` - Open Magic Clips panel
- `Alt+Q` - Quick preview
- `Alt+F` - Full analysis
- `Enter` - Add selected to timeline

## Examples

### Example 1: Concert Footage
```
Settings:
- Max Clips: 10
- Min Duration: 3s
- Max Duration: 15s
- Scene: 20%, Audio: 60%, Motion: 20%
- ✓ Prefer Audio Peaks

Result: Captures crescendos, guitar solos, crowd reactions
```

### Example 2: Sports Game
```
Settings:
- Max Clips: 8
- Min Duration: 2s
- Max Duration: 8s
- Scene: 25%, Audio: 25%, Motion: 50%
- ✓ Prefer High Motion

Result: Captures goals, tackles, fast plays
```

### Example 3: Interview
```
Settings:
- Max Clips: 5
- Min Duration: 5s
- Max Duration: 20s
- Scene: 35%, Audio: 50%, Motion: 15%
- ✓ Prefer Audio Peaks

Result: Captures key statements, reactions, exchanges
```

## API Integration

For developers wanting to use the service programmatically:

```typescript
import { MagicClipsService } from './services/magicClipsService';

const service = new MagicClipsService();

const preferences = {
    maxClips: 5,
    minDuration: 2,
    maxDuration: 10,
    preferAudioPeaks: true,
    preferMotion: true,
    weights: {
        sceneChange: 0.3,
        audioPeak: 0.4,
        motion: 0.3
    }
};

// Full analysis
const highlights = await service.generateHighlights(
    videoFile,
    preferences,
    (progress) => console.log(`Progress: ${progress}%`)
);

// Quick preview
const quickHighlights = await service.quickAnalyze(
    videoFile,
    preferences,
    (progress) => console.log(`Progress: ${progress}%`)
);

// Export to timeline
const timelineClips = service.exportToTimeline(highlights, videoFile);
```

## Future Enhancements

Planned features for upcoming releases:

- [ ] Face detection for identifying people
- [ ] Object detection (logos, products, etc.)
- [ ] Emotion analysis from audio
- [ ] Custom ML model training
- [ ] Batch processing for multiple videos
- [ ] Export presets for different platforms
- [ ] AI-powered transitions between highlights
- [ ] Automatic music sync
- [ ] Keyword-based highlight search

## Support & Feedback

- Found a bug? Open an issue on GitHub
- Feature request? Submit via GitHub Discussions
- Need help? Check the FAQ or ask in Discord

## Version History

### v1.0.0 (Current)
- Initial release
- Scene detection with histogram comparison
- Audio analysis with peak detection
- Motion intensity analysis
- Weighted scoring algorithm
- Quick preview mode
- Customizable preferences
- Timeline integration

---

**Pro Tip**: Experiment with different weight combinations to find what works best for your content type. Save your favorite configurations as mental presets!
