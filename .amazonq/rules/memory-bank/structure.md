# AI Portfolio - Project Structure

## Directory Organization

### Root Level
```
c:\Portfolio/
├── .amazonq/rules/memory-bank/    # AI assistant documentation
├── public/                        # Static assets and entry point
├── src/                          # Source code and components
├── package.json                  # Project dependencies and scripts
├── tailwind.config.js           # Tailwind CSS configuration
├── postcss.config.js            # PostCSS configuration
└── README.md                    # Project documentation
```

### Public Assets (`/public/`)
- `index.html` - Main HTML entry point
- `resume.pdf` - Professional resume document
- `shahoud.jpeg` - Profile picture asset

### Source Code (`/src/`)
```
src/
├── components/           # React component library
│   ├── About.js         # About section with chat interface
│   ├── Certificates.js  # Professional certifications display
│   ├── Contact.js       # Contact form and information
│   ├── CustomCursor.js  # Animated cursor implementation
│   ├── Hero.js          # Landing hero section
│   ├── Layout.jsx       # Main layout wrapper
│   ├── Navigation.js    # Site navigation component
│   ├── NeuralNetwork.js # 3D background visualization
│   ├── PerformanceMonitor.js # Performance tracking
│   ├── ProfilePicture.js # Profile image component
│   └── Projects.js      # Project showcase with modals
├── App.js               # Main application component
├── index.css           # Global styles and Tailwind imports
└── index.js            # React application entry point
```

## Core Component Relationships

### Layout Architecture
- **App.js** - Root component orchestrating all sections
- **Layout.jsx** - Provides consistent structure and navigation
- **Navigation.js** - Handles routing and section navigation

### Feature Components
- **Hero.js** - Landing experience with typing animation
- **About.js** - Interactive chat-style personal information
- **Projects.js** - Portfolio showcase with modal system
- **Certificates.js** - Professional credentials display
- **Contact.js** - Communication and social links

### Enhancement Components
- **CustomCursor.js** - Interactive cursor with magnetic effects
- **NeuralNetwork.js** - 3D background visualization
- **ProfilePicture.js** - Optimized profile image display
- **PerformanceMonitor.js** - Application performance tracking

## Architectural Patterns

### Component Design
- **Functional Components**: Modern React hooks-based architecture
- **Motion Integration**: Framer Motion animations throughout
- **Responsive Design**: Mobile-first Tailwind CSS approach
- **Modular Structure**: Self-contained, reusable components

### State Management
- **Local State**: Component-level useState for UI interactions
- **Effect Hooks**: useEffect for animations and lifecycle management
- **No Global State**: Simple architecture without Redux/Context complexity

### Styling Strategy
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Properties**: CSS variables for theme consistency
- **Responsive Utilities**: Mobile-first breakpoint system
- **Animation Classes**: Custom animation utilities