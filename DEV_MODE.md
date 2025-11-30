# Dev Mode Feature

## Overview

The Dev Mode feature provides a quick way to switch between different user roles during development without needing to log in/out repeatedly. It's designed to be easily toggled on and off.

## How to Enable/Disable Dev Mode

### Keyboard Shortcut

Press **`Ctrl + D`** (Windows/Linux) or **`Cmd + D`** (Mac) to toggle Dev Mode on/off.

### What Happens When Enabled

- A **DevNavbar** appears at the top of the screen
- Shows current logged-in user
- Provides quick role-switching buttons
- Bypasses normal login flow

### What Happens When Disabled

- DevNavbar disappears
- Normal login flow is restored
- Landing page with login buttons appears
- Regular authentication required

## DevNavbar Features

When Dev Mode is active, the DevNavbar provides:

### Quick Role Switching

- **Customer** (Gray) - External user, no login required
- **Helper** (Dark Amber) - Driver's assistant for QR scanning
- **Staff** (Yellow/Gold) - Staff member with order management
- **Driver** (Dark Amber) - Delivery driver with QR code generation
- **Admin** (Red) - Administrator with full access

### Visual Feedback

- **Active role** - Highlighted with role color and white ring
- **Inactive roles** - Gray background
- **Current user** - Displayed on the right side

### Login Indicator

Shows "Logged in as: [Username]" for authenticated roles.

## Use Cases

### During Development

✅ **Enable Dev Mode**

- Quickly test different user roles
- Switch between dashboards instantly
- Skip login process for testing
- Debug role-specific features

### For Production/Demo

✅ **Disable Dev Mode**

- Normal login flow active
- Proper authentication required
- Professional landing page shown
- Realistic user experience

### For User Testing

✅ **Enable or Disable** based on need

- Enable for quick role demo
- Disable for realistic user flow testing

## Technical Details

### State Management

Dev Mode state is stored in Zustand and persists across page refreshes:

```javascript
// In store/useStore.js
isDevMode: false,
toggleDevMode: () => set((state) => ({ isDevMode: !state.isDevMode })),
```

### Keyboard Listener

The keyboard shortcut is registered in `App.jsx`:

```javascript
useEffect(() => {
  const handleKeyPress = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "d") {
      e.preventDefault();
      useStore.getState().toggleDevMode();
    }
  };
  window.addEventListener("keydown", handleKeyPress);
  return () => window.removeEventListener("keydown", handleKeyPress);
}, []);
```

### Conditional Rendering

DevNavbar only renders when Dev Mode is active:

```javascript
return (
  <>
    {isDevMode && <DevNavbar onRoleSwitch={handleRoleSwitch} />}
    {renderContent()}
    <StorageDebugger />
  </>
);
```

## Console Feedback

When you toggle Dev Mode, you'll see console messages:

```
💡 Press Ctrl+D (or Cmd+D) to toggle Dev Mode
```

When toggling:

```
Dev Mode: ON
```

or

```
Dev Mode: OFF
```

## Default Behavior

### On First Load

- **Dev Mode is OFF** by default
- Landing page with login buttons appears
- Users must authenticate to access dashboards

### After Toggle

- State persists in localStorage
- Remains on/off across page refreshes
- Must manually toggle to change

## Login Flow Comparison

### With Dev Mode OFF (Normal)

1. User sees landing page
2. Clicks "Admin Login" or "Staff Login"
3. Enters credentials in modal
4. Authenticated and redirected to dashboard

### With Dev Mode ON (Development)

1. DevNavbar visible at top
2. Click any role button
3. Instantly switch to that role's view
4. No authentication required

## Security Note

⚠️ **Important**: Dev Mode should be disabled for production deployments. It bypasses authentication and should only be used during development and testing.

### For Production

Add environment-based check:

```javascript
// Only allow Dev Mode in development
const isDevelopment = import.meta.env.DEV;

useEffect(() => {
  if (!isDevelopment) {
    useStore.getState().toggleDevMode(false);
  }
}, []);
```

## Tips

### Quick Testing Workflow

1. Enable Dev Mode (`Ctrl/Cmd + D`)
2. Click through different roles to test
3. Check role-specific functionality
4. Disable Dev Mode to test login flow

### Demo Preparation

1. Disable Dev Mode before demo
2. Prepare login credentials
3. Show realistic user experience

### Development Efficiency

1. Keep Dev Mode ON during active development
2. Quickly switch roles to test features
3. Toggle OFF periodically to test login

## Troubleshooting

### Dev Mode Won't Toggle

- Check browser console for errors
- Try refreshing the page
- Clear localStorage: `localStorage.clear()`

### DevNavbar Not Showing

- Press `Ctrl/Cmd + D` to enable
- Check console for "Dev Mode: ON"
- Refresh the page

### Can't Access Login

- Press `Ctrl/Cmd + D` to disable Dev Mode
- Landing page should appear
- Try logging in normally

## Keyboard Shortcuts Summary

| Shortcut                   | Action          |
| -------------------------- | --------------- |
| `Ctrl + D` (Windows/Linux) | Toggle Dev Mode |
| `Cmd + D` (Mac)            | Toggle Dev Mode |

## Related Files

- `src/App.jsx` - Main app with Dev Mode logic
- `src/store/useStore.js` - Dev Mode state management
- `src/components/DevNavbar.jsx` - Dev navbar component
- `src/components/Header.jsx` - Landing page header with login buttons
- `src/components/MainContent.jsx` - Landing page content
- `src/components/LoginModal.jsx` - Login modal component
