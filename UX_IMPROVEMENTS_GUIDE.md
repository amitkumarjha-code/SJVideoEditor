# UX/UI Improvements Guide

This document outlines the user experience enhancements added to SJ Video Editor.

## Table of Contents
1. [Notification System](#notification-system)
2. [Tooltips](#tooltips)
3. [Loading States](#loading-states)
4. [Error Handling](#error-handling)
5. [Keyboard Shortcuts](#keyboard-shortcuts)

---

## Notification System

### Overview
A toast notification system provides real-time feedback for user actions.

### Features
- **4 Notification Types**:
  - Success (green) - Successful operations
  - Error (red) - Failed operations (5s duration)
  - Warning (yellow) - Important warnings
  - Info (blue) - Informational messages

- **Auto-dismiss**: Notifications automatically disappear after 3 seconds (5s for errors)
- **Manual dismiss**: Click the × button to close
- **Animated entrance**: Smooth slide-in from the right
- **Stacking**: Multiple notifications stack vertically

### Usage

```typescript
import { useNotification } from '../contexts/NotificationContext';

function MyComponent() {
    const { showSuccess, showError, showWarning, showInfo } = useNotification();
    
    // Show success
    showSuccess('File uploaded successfully!');
    
    // Show error
    showError('Failed to process file');
    
    // Show warning
    showWarning('This action cannot be undone');
    
    // Show info
    showInfo('Processing started');
}
```

### Current Integrations
- ✅ Media upload success/failure
- ✅ Video export completion
- ✅ Clipboard operations (copy/paste/duplicate)
- ✅ Undo/Redo actions

---

## Tooltips

### Overview
Helpful tooltips appear on hover to explain button functionality and shortcuts.

### Features
- **4 Positions**: top, bottom, left, right
- **Customizable delay**: Default 300ms
- **Arrow pointer**: Visual connection to element
- **Keyboard shortcuts**: Shows relevant shortcuts in tooltips

### Usage

```typescript
import { Tooltip } from './components/UI/Tooltip';

<Tooltip content="Add text overlays to your video (T)" position="bottom">
    <button onClick={handleClick}>
        Add Text
    </button>
</Tooltip>
```

### Current Integrations
- ✅ Header buttons (Add Text, Effects, Transitions, PIP)
- ✅ Export button
- ✅ Help button
- 🔄 Timeline controls (pending)
- 🔄 Media library buttons (pending)

---

## Loading States

### Overview
Visual feedback during async operations to keep users informed.

### Components

#### LoadingSpinner
Small, medium, or large animated spinner for inline loading states.

```typescript
import { LoadingSpinner } from './components/UI/LoadingSpinner';

<LoadingSpinner size="md" text="Processing..." />
```

**Sizes**:
- `sm`: 16x16px - For small inline elements
- `md`: 24x24px - For buttons and medium areas
- `lg`: 48x48px - For large sections

#### LoadingOverlay
Full-screen overlay for major operations.

```typescript
import { LoadingOverlay } from './components/UI/LoadingSpinner';

<LoadingOverlay text="Exporting video..." />
```

### Current Integrations
- ✅ Media upload progress bar
- ✅ Export progress (built-in to ExportDialog)
- 🔄 FFmpeg loading state (pending)
- 🔄 Thumbnail generation (pending)

---

## Error Handling

### Overview
Graceful error handling with helpful error messages and recovery options.

### ErrorBoundary Component
Catches React errors and displays a helpful error screen instead of crashing.

**Features**:
- Friendly error message
- Stack trace (collapsible)
- "Try Again" button (resets error state)
- "Reload Page" button (full refresh)

**Integration** (in `main.tsx`):
```typescript
<ErrorBoundary>
    <App />
</ErrorBoundary>
```

### Error Notifications
Failed operations show error notifications with specific messages:

**Examples**:
- "Failed to process video.mp4. Please try again."
- "Export failed: Invalid codec settings"
- "Failed to load media metadata"

### Validation Messages
Input validation provides clear feedback:

**Examples**:
- Resolution must be positive numbers
- Bitrate must be between 500-50000 kbps
- Duration cannot be negative

---

## Keyboard Shortcuts

### Overview
Comprehensive keyboard shortcuts with a help dialog (press `?`).

### Help Dialog Features
- **4 Sections**:
  1. Playback Controls (8 shortcuts)
  2. Editing Tools (7 shortcuts)
  3. Timeline Navigation (5 shortcuts)
  4. View Controls (3 shortcuts)

- **Pro Tips**: Advanced usage tips
- **Always Accessible**: Press `?` or click help button
- **Escape to Close**: Quick dismiss

### All Shortcuts

#### Playback
- `Space` - Play/Pause
- `J` - Rewind
- `K` - Pause
- `L` - Fast Forward
- `←` - Back 1 second (Shift: 5 seconds)
- `→` - Forward 1 second (Shift: 5 seconds)
- `Home` - Go to start
- `End` - Go to end

#### Editing
- `Ctrl+C` - Copy clip
- `Ctrl+V` - Paste clip
- `Ctrl+D` - Duplicate clip
- `Delete` - Remove clip
- `S` - Split at playhead
- `T` - Add text
- `E` - Open effects

#### Timeline
- `Ctrl+Z` - Undo
- `Ctrl+Y` / `Ctrl+Shift+Z` - Redo
- `-` - Zoom out
- `+` - Zoom in
- `0` - Reset zoom

#### View
- `?` - Show keyboard shortcuts
- `F` - Toggle fullscreen
- `Ctrl+E` - Export video

### Notification Feedback
Keyboard actions show notifications:
- Copy: "Clip copied"
- Paste: "Clip pasted"
- Duplicate: "Clip duplicated"
- Undo: "Undo"
- Redo: "Redo"

---

## Best Practices

### When to Use Each Feature

**Notifications**:
- ✅ Use for: Actions that complete (success/failure), state changes
- ❌ Don't use for: Constant updates, validation errors (use inline instead)

**Tooltips**:
- ✅ Use for: Icon buttons, advanced features, shortcuts
- ❌ Don't use for: Obvious actions, lengthy descriptions

**Loading States**:
- ✅ Use for: Operations > 200ms, network requests, heavy processing
- ❌ Don't use for: Instant operations, hover states

**Error Boundaries**:
- ✅ Use for: Component-level error isolation, critical sections
- ❌ Don't use for: Expected errors (use try-catch), validation

### Accessibility Considerations

1. **Color + Icons**: Never rely on color alone (use icons too)
2. **Keyboard Navigation**: All interactive elements are keyboard accessible
3. **Focus Management**: Dialogs trap focus, tooltips don't steal focus
4. **Screen Readers**: ARIA labels on icon-only buttons
5. **Motion**: Reduced motion preferences respected (prefers-reduced-motion)

---

## Future Enhancements

### Planned Improvements
- [ ] Add tooltips to timeline controls
- [ ] Progress indicators for media processing
- [ ] Undo/Redo UI buttons with history panel
- [ ] Contextual help for complex features
- [ ] Onboarding tour for first-time users
- [ ] Customizable notification position
- [ ] Notification sound effects (optional)
- [ ] Dark/Light theme toggle
- [ ] Customizable keyboard shortcuts

### Performance Optimizations
- [ ] Lazy load heavy components
- [ ] Virtualized timeline for large projects
- [ ] Debounced search and filters
- [ ] Web Worker for heavy processing
- [ ] Service Worker for offline support

---

## Troubleshooting

### Notifications Not Appearing
**Issue**: Notifications don't show up
**Solution**: Ensure `NotificationProvider` wraps your app in `App.tsx`

### Tooltips Positioning Wrong
**Issue**: Tooltips appear in wrong location
**Solution**: Check parent element doesn't have `overflow: hidden`

### Loading Spinner Not Visible
**Issue**: Spinner doesn't appear
**Solution**: Ensure proper z-index and parent positioning

### Keyboard Shortcuts Not Working
**Issue**: Shortcuts don't trigger
**Solution**: Check if focus is in an input field (shortcuts disabled there)

---

## API Reference

### NotificationContext

```typescript
interface NotificationContextType {
    showNotification: (type: NotificationType, message: string, duration?: number) => void;
    showSuccess: (message: string) => void;
    showError: (message: string) => void;
    showWarning: (message: string) => void;
    showInfo: (message: string) => void;
}
```

### Tooltip Props

```typescript
interface TooltipProps {
    children: React.ReactNode;
    content: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
    delay?: number;
}
```

### LoadingSpinner Props

```typescript
interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    text?: string;
}

interface LoadingOverlayProps {
    text?: string;
}
```

### ErrorBoundary Props

```typescript
interface ErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
}
```

---

## Contributing

When adding new features:

1. **Add Notifications** for user actions
2. **Add Tooltips** for icon buttons
3. **Add Loading States** for async operations
4. **Update Keyboard Shortcuts** help if adding shortcuts
5. **Wrap Risky Code** in ErrorBoundary
6. **Test Accessibility** with keyboard navigation

---

## Credits

**Design Inspiration**:
- Linear (notifications)
- Figma (tooltips)
- Slack (keyboard shortcuts help)

**Icon Library**: Heroicons

**Animation**: CSS3 transitions & keyframes
