# AI Portfolio - Development Guidelines

## Code Quality Standards

### File Structure & Naming
- **Component Files**: PascalCase naming (e.g., `Contact.js`, `Projects.js`, `Navigation.js`)
- **File Extensions**: `.js` for React components, `.jsx` for layout components
- **Directory Organization**: Components in `/src/components/`, main app files in `/src/`
- **Import Order**: External libraries first, then internal components, then styles

### Code Formatting Patterns
- **String Literals**: Double quotes for JSX attributes, template literals for dynamic content
- **Indentation**: 2-space indentation consistently applied
- **Line Length**: Reasonable line breaks for readability, especially in JSX
- **Semicolons**: Consistent semicolon usage in JavaScript statements
- **Trailing Commas**: Used in arrays and objects for cleaner diffs

### Structural Conventions
- **"use client" Directive**: Added at top of interactive components (Contact.js, Projects.js)
- **Component Export**: Default export pattern `export default ComponentName`
- **Functional Components**: Arrow function syntax for component definitions
- **Props Destructuring**: Direct destructuring in function parameters when applicable

## React Development Patterns

### State Management (Frequency: 5/5 files)
```javascript
// useState for local component state
const [formData, setFormData] = useState({ name: "", email: "", message: "" })
const [isSubmitting, setIsSubmitting] = useState(false)
const [selectedProject, setSelectedProject] = useState(null)

// useCallback for event handlers to prevent re-renders
const handleSubmit = useCallback(async (e) => {
  // Implementation
}, [])
```

### Effect Hooks (Frequency: 3/5 files)
```javascript
// useEffect for scroll handling and animations
useEffect(() => {
  const handleScroll = () => {
    // Scroll logic with requestAnimationFrame optimization
  }
  window.addEventListener('scroll', handleScroll)
  return () => window.removeEventListener('scroll', handleScroll)
}, [dependency])
```

### Event Handling Patterns (Frequency: 4/5 files)
```javascript
// Consistent event handler naming: handle + Action
const handleProjectClick = useCallback((project) => {
  setSelectedProject(project)
}, [])

const handleCloseModal = useCallback(() => {
  setSelectedProject(null)
}, [])
```

## Animation & Motion Patterns

### Framer Motion Integration (Frequency: 5/5 files)
```javascript
// Standard motion wrapper for sections
<motion.div
  initial={{ opacity: 0, y: 50 }}
  whileInView={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8 }}
  viewport={{ once: true, amount: 0.5 }}
>
```

### Animation Variants (Frequency: 4/5 files)
- **Staggered Animations**: `delay: index * 0.1` for sequential reveals
- **Hover Effects**: `whileHover={{ scale: 1.05 }}` for interactive elements
- **Tap Effects**: `whileTap={{ scale: 0.98 }}` for button feedback
- **Exit Animations**: `AnimatePresence` for modal transitions

## Styling & Design System

### Tailwind CSS Patterns (Frequency: 5/5 files)
```javascript
// Glass morphism effect (most common pattern)
className="glass-effect rounded-2xl p-8 border border-gray-700 hover:border-lavender-500"

// Interactive elements with cursor data
className="interactive group cursor-pointer"
data-cursor-text="Explore"

// Gradient text styling
className="gradient-text"
```

### Color System Usage
- **Primary**: `lavender-500` (#9F7AEA) for primary actions and highlights
- **Background**: `gray-900` for main backgrounds, `gray-800` for cards
- **Text**: `white` for primary text, `gray-400` for secondary text
- **Borders**: `gray-700` default, `lavender-500` on hover

### Responsive Design Patterns (Frequency: 5/5 files)
```javascript
// Mobile-first responsive classes
className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
className="text-xl sm:text-2xl md:text-4xl"
className="flex flex-col sm:flex-row gap-6"
```

## Accessibility Standards

### Semantic HTML (Frequency: 4/5 files)
- **Form Labels**: Proper `htmlFor` and `id` associations
- **ARIA Labels**: `aria-label` for screen reader context
- **Focus Management**: `focus:outline-none focus:ring-2` patterns
- **Skip Links**: Navigation skip links for keyboard users

### Interactive Elements
```javascript
// Consistent button accessibility
<button
  className="interactive"
  data-cursor-text="Action"
  aria-label="Descriptive action text"
>
```

## Performance Optimization

### Code Splitting & Optimization (Frequency: 3/5 files)
- **useCallback**: Memoized event handlers to prevent unnecessary re-renders
- **Conditional Rendering**: Efficient modal and mobile menu rendering
- **Event Cleanup**: Proper event listener cleanup in useEffect

### Animation Performance
- **requestAnimationFrame**: Used in scroll handlers for smooth performance
- **CSS Transforms**: Preferred over layout-affecting properties
- **Viewport Optimization**: `viewport={{ once: true }}` to prevent re-animations

## Data Handling Patterns

### Form Management (Frequency: 2/5 files)
```javascript
// Controlled form inputs with validation
const [formData, setFormData] = useState({ name: "", email: "", message: "" })

const handleChange = useCallback((e) => {
  setFormData(prev => ({
    ...prev,
    [e.target.name]: e.target.value
  }))
}, [])
```

### API Integration
```javascript
// Async form submission with error handling
const response = await fetch(e.target.action, {
  method: "POST",
  body: new FormData(e.target),
  headers: { Accept: "application/json" }
})
```

## Component Architecture

### Reusable Patterns
- **Icon Integration**: Lucide React icons with consistent sizing (`w-5 h-5`, `w-6 h-6`)
- **Modal Systems**: Overlay with backdrop blur and click-outside handling
- **Card Components**: Glass effect with hover states and scaling
- **Social Links**: Structured data arrays with icon, href, and gradient properties

### Configuration Patterns
```javascript
// Data-driven component configuration
const socialLinks = [
  { icon: Linkedin, href: "...", label: "LinkedIn", gradient: "from-blue-500 to-blue-600" }
]

const sections = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' }
]
```