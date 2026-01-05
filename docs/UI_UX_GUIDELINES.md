# UI/UX Design Guidelines

## Overview
This document outlines the design principles and guidelines for the AI Interview Simulator project. We aim for a clean, professional, and nature-inspired interface that reduces anxiety and promotes focus during the interview preparation process.

## Color Palette
We use the **Kodama Grove** theme, which features a harmonious blend of natural greens and earthy tones.

### Primary Colors
- **Primary**: A deep, calming green used for primary actions (buttons, active states).
- **Secondary**: A softer, lighter green or earth tone for secondary actions and accents.
- **Background**: A clean, off-white or very light grey/green tint to maintain readability and reduce eye strain.
- **Foreground**: Dark grey or almost black for text, ensuring high contrast.

### Semantic Colors
- **Destructive**: A muted red for dangerous actions (deleting resumes).
- **Muted**: Greyish tones for secondary text, disabled states, and borders.
- **Accent**: A distinct color for highlighting specific elements without overwhelming the primary theme.

## Typography
- **Font Family**: Sans-serif (Inter or system default) for clarity and modern readability.
- **Headings**: Bold, tracking-tight for a professional and structured look.
- **Body Text**: Regular weight, comfortable line height for readability.

## Components & Styling (Shadcn/UI)
We utilize the Shadcn/UI component library to ensure consistency and accessibility.

### Buttons
- **Primary**: Solid background (Primary color), white text. Used for main calls to action (e.g., "Start Interview", "Create Resume").
- **Secondary/Outline**: Bordered, transparent background. Used for alternative actions (e.g., "Cancel", "Back").
- **Ghost**: Transparent background, hover effect only. Used for less prominent actions (e.g., icon buttons).

### Cards
- Used to group related content (e.g., Resume item, Interview session summary).
- subtle shadow and border to define boundaries.
- Consistent padding (p-4 or p-6).

### Forms
- **Labels**: Clear, descriptive labels placed above input fields.
- **Inputs**: Consistent height and border radius. Focus states should have a clear ring indicator.
- **Validation**: Error messages displayed in red (Destructive) below the relevant field.

### Feedback
- **Toast Notifications**: Use `sonner` for non-intrusive success, error, and information messages.
  - Success: "Resume created successfully"
  - Error: "Failed to fetch resumes"

## Layout
- **Container**: Centered content with a max-width (max-w-3xl, max-w-4xl) to prevent lines from becoming too long.
- **Spacing**: Use a consistent spacing scale (Tailwind's spacing scale). ample whitespace to create a breathing room.
- **Navigation**: Simple top navigation bar with the application title and essential links.

## Accessibility
- Ensure sufficient color contrast between text and backgrounds.
- Use semantic HTML elements (headings, buttons, forms).
- Provide visual feedback for interactive elements (hover, focus, active states).

## Interaction Patterns
- **Optimistic UI**: For chat interfaces, display the user's message immediately before the server response to make the app feel responsive.
- **Loading States**: Use skeletons or spinners (Loader2) to indicate active processes.
- **Confirmation**: Use Alert Dialogs for destructive actions.
