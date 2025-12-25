# AI Portfolio - Technology Stack

## Programming Languages & Versions

### JavaScript (ES6+)
- **React 18.2.0** - Modern React with hooks and concurrent features
- **JSX** - Component markup with embedded JavaScript
- **ES6+ Features** - Arrow functions, destructuring, template literals, async/await

## Core Dependencies

### Frontend Framework
- **React 18.2.0** - Component-based UI library
- **React DOM 18.2.0** - DOM rendering for React components
- **React Scripts 5.0.1** - Create React App build tooling

### Animation & Interaction
- **Framer Motion 10.16.4** - Advanced animation library for React
- **Lucide React 0.292.0** - Modern icon library with React components

### Styling & Design
- **Tailwind CSS 3.3.5** - Utility-first CSS framework
- **PostCSS 8.4.31** - CSS post-processing tool
- **Autoprefixer 10.4.16** - Automatic vendor prefix addition

### Additional Libraries
- **React Helmet 6.1.0** - Document head management for SEO
- **Webpack Dev Server 5.2.2** - Development server with hot reloading

## Build System & Tooling

### Development Environment
- **Create React App** - Zero-configuration React setup
- **Webpack** - Module bundling and asset processing
- **Babel** - JavaScript transpilation for browser compatibility
- **ESLint** - Code linting with React-specific rules

### CSS Processing
- **PostCSS** - CSS transformation pipeline
- **Tailwind CSS** - Utility-first styling approach
- **Autoprefixer** - Automatic vendor prefix handling

## Development Commands

### Primary Commands
```bash
npm install          # Install all dependencies
npm start           # Start development server (localhost:3000)
npm run build       # Create production build
npm test            # Run test suite
npm run eject       # Eject from Create React App (irreversible)
```

### Development Workflow
1. **Local Development**: `npm start` for hot-reloading dev server
2. **Production Build**: `npm run build` creates optimized bundle
3. **Testing**: `npm test` runs Jest test runner
4. **Deployment**: Build output in `/build` directory ready for hosting

## Browser Support

### Production Targets
- **Modern Browsers**: >0.2% market share
- **Active Browsers**: Not dead browsers only
- **Mobile Optimization**: Excludes Opera Mini for performance

### Development Targets
- **Latest Chrome**: Most recent stable version
- **Latest Firefox**: Most recent stable version  
- **Latest Safari**: Most recent stable version

## Configuration Files

### Build Configuration
- **package.json** - Dependencies, scripts, and project metadata
- **postcss.config.js** - PostCSS plugin configuration
- **tailwind.config.js** - Tailwind CSS customization

### Code Quality
- **ESLint Config** - React app standard linting rules
- **.gitignore** - Version control exclusions for Node.js/React

## Performance Considerations
- **Code Splitting** - Automatic with Create React App
- **Tree Shaking** - Dead code elimination in production
- **Asset Optimization** - Image and bundle size optimization
- **Caching Strategy** - Browser caching for static assets