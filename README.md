# Nutrient Web SDK - PDF Viewer with Advanced Features

A modern React-based PDF viewer application built with Nutrient Web SDK that provides advanced PDF manipulation capabilities text extraction from annotations, and programmatic highlighting.

## Problem Statement

When working with PDFs in web applications, developers often face challenges such as:
- Extracting text from highlighted or annotated regions
- Programmatically creating highlights from specific coordinates
- Real-time annotation tracking and text extraction

This project provides a comprehensive solution to these problems with reusable utilities and a clean React-based architecture.

## What This Project Does

This application demonstrates how to:

1. **Automatic Widget Management**: Removes signature form field widgets after signing to prevent re-signing
2. **Text Extraction**: Extracts text from markup annotations (highlights, underlines, strikeouts) with bounding box information
3. **Programmatic Highlighting**: Creates highlight annotations from JSON bounding box coordinates
4. **Real-time Annotation Tracking**: Monitors and extracts text from newly created markup annotations
5. **Custom Toolbar**: Provides custom toolbar buttons for text extraction and highlight creation

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- A valid Nutrient Web SDK license key

### Clone the Repository

```bash
# Clone the repository
git clone https://github.com/Narashiman-K/using-boundingbox-highlight-text-and-extract-text.git

# Navigate to the project directory
cd using-boundingbox-highlight-text-and-extract-text
```

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory and add your Nutrient license key:
```env
VITE_lkey=YOUR_LICENSE_KEY_HERE
```

### Running the Application

Start the development server:
```bash
npm run dev
```

The application will open at `http://localhost:5173` (or another port if 5173 is busy).

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## File Structure

```
nutrient-vite-cdn-general-carsync-poc/
├── public/
│   ├── document.pdf           # Sample PDF document
│   ├── logo.svg                # Logo assets
│   └── nutrient-icon.svg       # Favicon
├── src/
│   ├── components/
│   │   ├── header.jsx          # Application header component
│   │   ├── pdf-viewer-component.jsx  # Main PDF viewer component
│   │   └── custom-toolbar.css  # Custom toolbar styles
│   ├── utils/
│   │   ├── signature-decorator.js    # Signature decoration logic
│   │   └── text-extraction.js        # Text extraction utilities
│   ├── app.jsx                 # Main App component
│   ├── main.jsx                # React entry point
│   └── app.css                 # Global styles
├── index.html                  # HTML template with CDN script
├── vite.config.js              # Vite configuration
├── biome.json                  # Code formatter configuration
├── package.json                # Project dependencies
├── .env                        # Environment variables (license key)
└── README.md                   # This file
```

## Key Logic and Features

### 1. Text Extraction (`text-extraction.js`)

**Purpose**: Extracts text content from markup annotations.

**Key Features**:
- Extracts text from highlights, underlines, and strikeouts
- Works on single annotations, pages, or entire documents
- Returns text with metadata (type, page index, bounding box)
- Real-time extraction on annotation creation
- Formatted console logging

**How it works**:
- Uses `getMarkupAnnotationText()` API to extract text
- Filters annotations by `MarkupAnnotation` type
- Processes all pages asynchronously for full-document extraction

**Code Reference**: [src/utils/text-extraction.js](src/utils/text-extraction.js)

### 2. Programmatic Highlighting

**Purpose**: Creates highlight annotations from JSON coordinate data.

**Key Features**:
- Creates highlights from bounding box objects `{left, top, width, height}`
- Supports multi-page highlighting
- Customizable highlight colors
- Batch processing for multiple highlights

**Use Case**: Useful when you have coordinate data from external sources (OCR, ML models, search results) and want to visualize them as highlights.

**Example Usage**:
```javascript
const boundingBoxes = [
  {
    left: 165.70,
    top: 358.38,
    width: 281.93,
    height: 52.13,
    pageIndex: 0
  }
];

await createHighlightsFromBoundingBoxes(
  instance,
  NutrientViewer,
  boundingBoxes,
  "#FFFF00"
);
```

### 3. Custom Toolbar Integration

**Added Buttons**:
1. **Extract Text Button**: Extracts and logs text from all markup annotations
2. **Highlight from JSON Button**: Creates highlights from predefined bounding boxes

**Implementation**: Custom toolbar items are defined in [src/components/pdf-viewer-component.jsx](src/components/pdf-viewer-component.jsx#L27-L118)

### 4. React Component Architecture

**App Component** ([app.jsx](src/app.jsx)):
- Manages document state
- Handles file uploads via input field
- Renders header and viewer components

**PDF Viewer Component** ([pdf-viewer-component.jsx](src/components/pdf-viewer-component.jsx)):
- Initializes Nutrient Web SDK with CDN version
- Configures custom toolbar items
- Sets up signature decorator and text extraction
- Manages component lifecycle (cleanup on unmount)

## Technologies Used

- **React 19.1.0**: UI framework
- **Vite 6.3.5**: Build tool and dev server
- **Nutrient Web SDK 1.8.0**: PDF rendering and manipulation (loaded via CDN)
- **Biome**: Code formatting and linting

## Code Quality Tools

```bash
# Format code
npm run format

# Lint code
npm run lint

# Check and fix issues
npm run check
```

## Browser Support

This application works in all modern browsers that support:
- ES6 modules
- Async/await
- SVG
- Web Workers (used by Nutrient Web SDK)

## Key Implementation Details

### Loading Nutrient Web SDK via CDN

The SDK is loaded directly in [index.html](index.html#L19):
```html
<script src="https://cdn.cloud.pspdfkit.com/pspdfkit-web@1.8.0/nutrient-viewer.js"></script>
```

### Configuration

The viewer is configured with:
- Rich text editing enabled
- History/undo-redo enabled
- Clipboard actions enabled
- Linearized loading for faster initial render
- Custom renderers for signature decoration
- Custom toolbar with additional buttons

### Event Handling

Two main event listeners are used:
1. `annotations.create` - Handles signature decoration and widget deletion
2. `annotations.create` - Handles real-time text extraction from markup annotations

## Use Cases

This project is ideal for:
- PDF review and annotation systems
- Text extraction and analysis tools
- Integration with ML/AI systems that provide bounding box coordinates
- Custom PDF viewers with advanced features

## Author

**[Narashiman K]**(https://www.linkedin.com/in/narashimank/)

## License
Please contact sales@nutrient.io

## Additional Resources

- [Nutrient Web SDK Documentation](https://www.nutrient.io/guides/web/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)

## Notes

- The Nutrient Web SDK is loaded from CDN in [index.html](index.html#L19)
- License key is required and should be stored in `.env` file (never commit this file)
- Sample PDF is included in the `public` folder for testing
- All utility functions are modular and reusable in other projects
- The project uses Biome for consistent code formatting instead of ESLint/Prettier
