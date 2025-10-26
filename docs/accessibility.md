# Accessibility Guide

Complete guide to accessibility features and implementation in SkillSwap Network.

---

## Table of Contents

- [Overview](#overview)
- [WCAG Compliance](#wcag-compliance)
- [Implementation](#implementation)
- [Testing](#testing)
- [Checklist](#checklist)
- [Resources](#resources)

---

## Overview

SkillSwap Network is committed to providing an accessible experience for all users, including those with disabilities. We follow WCAG 2.1 Level AA standards.

### Supported Assistive Technologies

- **Screen Readers:**
  - NVDA (Windows)
  - JAWS (Windows)
  - VoiceOver (Mac/iOS)
  - TalkBack (Android)

- **Input Methods:**
  - Keyboard navigation
  - Touch screen
  - Voice control
  - Switch control

- **Browser Features:**
  - Text zoom (up to 200%)
  - High contrast mode
  - Reduced motion
  - Dark mode

---

## WCAG Compliance

### Level A (Must Have)

✅ **1.1.1 Non-text Content**
- All images have alt text
- Decorative images have empty alt
- Icons have aria-label

✅ **1.3.1 Info and Relationships**
- Semantic HTML elements
- Proper heading hierarchy
- Form labels associated with inputs

✅ **2.1.1 Keyboard**
- All functionality available via keyboard
- No keyboard traps
- Logical tab order

✅ **2.4.1 Bypass Blocks**
- Skip to main content link
- Proper heading structure
- Landmarks (nav, main, etc.)

✅ **3.3.1 Error Identification**
- Form errors clearly identified
- Error messages descriptive
- Errors announced to screen readers

✅ **4.1.2 Name, Role, Value**
- All UI components have accessible names
- Roles defined with ARIA
- States communicated

### Level AA (Should Have)

✅ **1.4.3 Contrast (Minimum)**
- Text: 4.5:1 contrast ratio
- Large text: 3:1 contrast ratio
- UI components: 3:1 contrast ratio

✅ **1.4.5 Images of Text**
- Avoid images of text
- Use actual text when possible

✅ **2.4.6 Headings and Labels**
- Descriptive headings
- Clear form labels
- Logical structure

✅ **2.4.7 Focus Visible**
- Visible focus indicators
- High contrast focus styles
- Never remove outlines

✅ **3.3.3 Error Suggestion**
- Provide error correction suggestions
- Help text for complex fields
- Inline validation

---

## Implementation

### 1. Semantic HTML

**Use proper HTML5 elements:**

```jsx
// ✅ Good
<nav aria-label="Main navigation">
  <ul>
    <li><a href="/">Home</a></li>
  </ul>
</nav>

<main id="main-content">
  <article>
    <h1>Page Title</h1>
    <section>
      <h2>Section Title</h2>
    </section>
  </article>
</main>

// ❌ Bad
<div class="nav">
  <div class="link">Home</div>
</div>

<div class="content">
  <div class="title">Page Title</div>
</div>
```

### 2. Keyboard Navigation

**Implement keyboard shortcuts:**

```javascript
import { useKeyboardShortcuts } from './hooks/useAccessibility';

function App() {
  useKeyboardShortcuts({
    '/': () => focusSearch(),
    'Escape': () => closeModal(),
    'ctrl+k': () => openCommandPalette(),
  });
}
```

**Ensure tab order:**

```jsx
// Use tabindex only when necessary
<button tabIndex={0}>Normal button</button>
<div tabIndex={-1}>Not in tab order</div>

// Skip decorative elements
<img src="decoration.svg" alt="" tabIndex={-1} />
```

### 3. ARIA Attributes

**Button with icon:**

```jsx
<button aria-label="Close dialog" onClick={onClose}>
  <X aria-hidden="true" />
</button>
```

**Form with error:**

```jsx
<div>
  <label htmlFor="email">Email</label>
  <input
    id="email"
    type="email"
    aria-invalid={hasError}
    aria-describedby="email-error"
  />
  {hasError && (
    <span id="email-error" role="alert">
      Please enter a valid email
    </span>
  )}
</div>
```

**Dropdown menu:**

```jsx
<button
  aria-haspopup="true"
  aria-expanded={isOpen}
  onClick={toggle}
>
  Menu
</button>
{isOpen && (
  <ul role="menu">
    <li role="menuitem">Item 1</li>
  </ul>
)}
```

**Live region:**

```jsx
<div aria-live="polite" aria-atomic="true">
  {notification}
</div>
```

### 4. Focus Management

**Modal focus trap:**

```jsx
import { useFocusTrap } from './hooks/useAccessibility';

const Modal = ({ isOpen }) => {
  const trapRef = useFocusTrap(isOpen);
  
  return (
    <div ref={trapRef} role="dialog" aria-modal="true">
      {/* Modal content */}
    </div>
  );
};
```

**Restore focus:**

```jsx
const [isOpen, setIsOpen] = useState(false);
const buttonRef = useRef();

const openModal = () => {
  setIsOpen(true);
};

const closeModal = () => {
  setIsOpen(false);
  buttonRef.current?.focus(); // Restore focus
};
```

### 5. Color & Contrast

**Check contrast ratios:**

```javascript
import { meetsWCAGAA } from './utils/accessibility';

const isAccessible = meetsWCAGAA('#667eea', '#ffffff');
// Returns true if contrast ratio >= 4.5:1
```

**Don't rely on color alone:**

```jsx
// ❌ Bad
<span className="text-red-500">Error</span>

// ✅ Good
<span className="text-red-500">
  <AlertCircle aria-hidden="true" />
  <span className="sr-only">Error:</span>
  Invalid input
</span>
```

### 6. Screen Reader Support

**Screen reader only text:**

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

**Announce changes:**

```javascript
import { announceToScreenReader } from './utils/accessibility';

const handleSubmit = () => {
  // Submit form
  announceToScreenReader('Form submitted successfully');
};
```

**Descriptive links:**

```jsx
// ❌ Bad
<a href="/profile">Click here</a>

// ✅ Good
<a href="/profile">View your profile</a>
```

### 7. Forms

**Accessible form:**

```jsx
<form onSubmit={handleSubmit}>
  <div>
    <label htmlFor="name">
      Name <span aria-label="required">*</span>
    </label>
    <input
      id="name"
      type="text"
      required
      aria-required="true"
      aria-invalid={errors.name ? 'true' : 'false'}
      aria-describedby={errors.name ? 'name-error' : undefined}
    />
    {errors.name && (
      <span id="name-error" role="alert">
        {errors.name}
      </span>
    )}
  </div>
  
  <button type="submit">Submit</button>
</form>
```

### 8. Images

**Alt text guidelines:**

```jsx
// Decorative
<img src="pattern.svg" alt="" role="presentation" />

// Informative
<img src="user.jpg" alt="John Doe's profile picture" />

// Functional (button)
<button>
  <img src="search.svg" alt="Search" />
</button>

// Complex
<img 
  src="chart.png" 
  alt="Bar chart showing user growth from 100 to 500 users over 6 months"
  longdesc="#chart-description"
/>
```

---

## Testing

### Automated Testing

**Install tools:**

```bash
npm install --save-dev @axe-core/react jest-axe
```

**Test component:**

```javascript
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('should have no accessibility violations', async () => {
  const { container } = render(<MyComponent />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing

**Keyboard navigation:**
1. Tab through all interactive elements
2. Shift+Tab to go backwards
3. Enter/Space to activate buttons
4. Arrow keys for lists/menus
5. Escape to close modals

**Screen reader testing:**
1. Install NVDA (Windows) or use VoiceOver (Mac)
2. Navigate through the page
3. Verify all content is announced
4. Check form labels and errors
5. Test dynamic content updates

**Zoom testing:**
1. Zoom to 200% (Ctrl/Cmd + +)
2. Check for horizontal scroll
3. Verify all content is readable
4. Test on mobile (320px width)

**Color blindness:**
1. Use browser extensions (Colorblindly)
2. Test with different types
3. Verify information isn't color-dependent

### Lighthouse Audit

```bash
lighthouse http://localhost:3000 --view
```

**Target scores:**
- Accessibility: 90+
- Performance: 90+
- Best Practices: 90+
- SEO: 90+

---

## Checklist

### Component Checklist

- [ ] Uses semantic HTML
- [ ] Has proper ARIA attributes
- [ ] Keyboard accessible
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG AA
- [ ] Works with screen readers
- [ ] Responsive (320px+)
- [ ] Touch targets 44x44px
- [ ] No axe violations
- [ ] Tested with keyboard
- [ ] Tested with screen reader

### Form Checklist

- [ ] Labels associated with inputs
- [ ] Required fields indicated
- [ ] Error messages clear
- [ ] Errors announced
- [ ] Help text provided
- [ ] Validation on submit
- [ ] Focus on first error
- [ ] Error summary at top

### Modal Checklist

- [ ] Focus trapped
- [ ] Escape to close
- [ ] Focus restored on close
- [ ] aria-modal="true"
- [ ] Descriptive title
- [ ] Close button labeled
- [ ] Background not focusable

### Image Checklist

- [ ] Alt text provided
- [ ] Decorative images alt=""
- [ ] Complex images described
- [ ] Functional images labeled
- [ ] No text in images

---

## Resources

### Guidelines

- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM](https://webaim.org/)
- [A11y Project](https://www.a11yproject.com/)

### Tools

- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE](https://wave.webaim.org/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [Color Contrast Analyzer](https://www.tpgi.com/color-contrast-checker/)
- [NVDA Screen Reader](https://www.nvaccess.org/)

### Testing

- [WebAIM Screen Reader Testing](https://webaim.org/articles/screenreader_testing/)
- [Keyboard Testing](https://webaim.org/articles/keyboard/)
- [Color Blindness Simulator](https://www.color-blindness.com/coblis-color-blindness-simulator/)

---

## Contact

If you encounter accessibility issues:

- **Email:** accessibility@skillswap.com
- **GitHub Issues:** [Report accessibility bug](https://github.com/yourusername/skillswap/issues/new?labels=accessibility)

We are committed to fixing accessibility issues promptly.

---

## Commitment

SkillSwap Network is committed to ensuring digital accessibility for people with disabilities. We are continually improving the user experience for everyone and applying the relevant accessibility standards.

**Last updated:** October 26, 2025
