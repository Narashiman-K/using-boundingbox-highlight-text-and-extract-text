// src/components/pdf-viewer-component.jsx
import { useEffect, useRef } from "react";
import {
  createSignatureRenderer,
  initializeSignatureDecorator,
} from "../utils/signature-decorator";
import {
  extractAllMarkupText,
  logExtractedText,
  setupRealtimeTextExtraction,
  createHighlightsFromBoundingBoxes,
} from "../utils/text-extraction";
import "./custom-toolbar.css";

export default function PdfViewerComponent(props) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    let instance = null;
    let cleanupSignatureDecorator;
    let cleanupTextExtraction;
    const LOGGED_IN_USER = "Nutrient";
    const { NutrientViewer } = window;

    // Custom toolbar items
    const customToolbarItems = [
      ...NutrientViewer.defaultToolbarItems,
      { type: "undo" },
      { type: "redo" },
      { type: "spacer" },
      // Extract Text Button
      {
        type: "custom",
        id: "extract-text",
        title: "Extract Text from All Highlights",
        className: "extract-text-button",
        icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M14 2V8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M16 13H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M16 17H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M10 9H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        onPress: async () => {
          console.log("🔍 Extracting all markup text...");
          const extractedData = await extractAllMarkupText(
            instance,
            NutrientViewer,
          );
          logExtractedText(extractedData);
          alert(
            `Extracted text from ${extractedData.length} annotation(s). Check console for details.`,
          );
        },
      },
      // Highlight from JSON Button
      {
        type: "custom",
        id: "highlight-json",
        title: "Create Highlights from Bounding Boxes",
        className: "highlight-json-button",
        icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 11H15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M9 15H15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
          <path d="M9 7H15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>`,
        onPress: async () => {
          // Sample bounding boxes from your requirements
          const boundingBoxes = [
            {
              left: 165.70019700482115,
              top: 358.3880409857297,
              width: 281.92966342998204,
              height: 52.13039091809634,
              pageIndex: 0,
            },
            {
              left: 136.97523467433393,
              top: 113.43888354805492,
              width: 339.9113724328796,
              height: 163.30641463294623,
              pageIndex: 1,
            },
            {
              left: 140.16694923830065,
              top: 703.639606301369,
              width: 334.0600259392776,
              height: 31.384622668923157,
              pageIndex: 2,
            },
          ];

          try {
            console.log("🎨 Creating highlights from bounding boxes...");
            console.log(
              "Bounding Boxes JSON:",
              JSON.stringify(boundingBoxes, null, 2),
            );

            const annotations = await createHighlightsFromBoundingBoxes(
              instance,
              NutrientViewer,
              boundingBoxes,
              "#FFFF00", // Yellow color
            );

            alert(
              `Created ${annotations.length} highlight(s) from bounding boxes!`,
            );
          } catch (error) {
            console.error("Error creating highlights:", error);
            alert("Error creating highlights. Check console for details.");
          }
        },
      },
    ];

    const config = {
      licenseKey: import.meta.env.VITE_lkey,
      container,
      document: props.document,
      enableRichText: () => true,
      enableHistory: true,
      enableClipboardActions: true,
      allowLinearizedLoading: true,
      processorEngine: PSPDFKit.ProcessorEngine.fasterProcessing,
      toolbarItems: customToolbarItems,
      customRenderers: {
        Annotation: createSignatureRenderer(NutrientViewer, {
          loggedInUser: LOGGED_IN_USER,
        }),
      },
    };

    const loadViewer = async () => {
      if (!container || !NutrientViewer) return;

      try {
        // Unload any existing instance before loading
        try {
          await NutrientViewer.unload(container);
        } catch {
          // Ignore errors if no instance exists
        }

        instance = await NutrientViewer.load(config);

        console.log("Nutrient Viewer loaded successfully", instance);

        // Initialize signature decorator (handles widget deletion)
        cleanupSignatureDecorator = initializeSignatureDecorator(
          instance,
          NutrientViewer,
          {
            loggedInUser: LOGGED_IN_USER,
          },
        );

        // Setup real-time text extraction on annotation creation
        cleanupTextExtraction = setupRealtimeTextExtraction(
          instance,
          NutrientViewer,
        );
        console.log(
          "✅ Real-time text extraction enabled for markup annotations",
        );
      } catch (error) {
        console.error("Error loading Nutrient Viewer:", error);
      }
    };

    loadViewer();

    return () => {
      // Only call cleanup if it was initialized
      if (cleanupSignatureDecorator) {
        cleanupSignatureDecorator();
      }
      // Cleanup text extraction event listener
      if (cleanupTextExtraction) {
        cleanupTextExtraction();
      }
      // Unload the instance
      if (container && NutrientViewer) {
        try {
          NutrientViewer.unload(container);
        } catch {
          // Ignore errors during cleanup
        }
      }
    };
  }, [props.document]);

  return <div ref={containerRef} style={{ width: "100%", height: "100vh" }} />;
}
