/**
 * Nutrient Web SDK Text Extraction Utilities
 *
 * Provides reusable functions for extracting text from markup annotations
 * and creating highlights from bounding box coordinates.
 *
 * @author Narashiman K
 * @version 1.0.0
 */

/**
 * Extract text from a single markup annotation
 * @param {Object} instance - Nutrient instance
 * @param {Object} annotation - Markup annotation object
 * @returns {Promise<string>} Extracted text
 */
export const extractTextFromAnnotation = async (instance, annotation) => {
  try {
    const text = await instance.getMarkupAnnotationText(annotation);
    return text;
  } catch (error) {
    console.error("Error extracting text from annotation:", error);
    return "";
  }
};

/**
 * Extract text from all markup annotations on a specific page
 * @param {Object} instance - Nutrient instance
 * @param {number} pageIndex - Page index
 * @param {Object} NutrientViewer - NutrientViewer class
 * @returns {Promise<Array>} Array of objects with annotation details and text
 */
export const extractTextFromPage = async (instance, pageIndex, NutrientViewer) => {
  try {
    const annotations = await instance.getAnnotations(pageIndex);
    const markupAnnotations = annotations.filter(
      (annotation) => annotation instanceof NutrientViewer.Annotations.MarkupAnnotation
    );

    const results = await Promise.all(
      markupAnnotations.map(async (annotation) => {
        const text = await instance.getMarkupAnnotationText(annotation);
        return {
          id: annotation.id,
          type: annotation.constructor.name,
          pageIndex: annotation.pageIndex,
          boundingBox: annotation.boundingBox.toJS ? annotation.boundingBox.toJS() : annotation.boundingBox,
          text: text,
        };
      })
    );

    return results;
  } catch (error) {
    console.error(`Error extracting text from page ${pageIndex}:`, error);
    return [];
  }
};

/**
 * Extract text from all markup annotations in the entire document
 * @param {Object} instance - Nutrient instance
 * @param {Object} NutrientViewer - NutrientViewer class
 * @returns {Promise<Array>} Array of all extracted text with metadata
 */
export const extractAllMarkupText = async (instance, NutrientViewer) => {
  try {
    const pageCount = instance.totalPageCount;
    const allResults = [];

    console.log(`🔍 Extracting text from ${pageCount} page(s)...`);

    for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
      const pageResults = await extractTextFromPage(instance, pageIndex, NutrientViewer);
      allResults.push(...pageResults);
    }

    console.log(`✅ Extracted text from ${allResults.length} markup annotation(s)`);
    return allResults;
  } catch (error) {
    console.error("Error extracting all markup text:", error);
    return [];
  }
};

/**
 * Create a highlight annotation from bounding box coordinates
 * @param {Object} instance - Nutrient instance
 * @param {Object} NutrientViewer - NutrientViewer class
 * @param {Object} boundingBox - Bounding box object { left, top, width, height }
 * @param {number} pageIndex - Page index (default: 0)
 * @param {string} color - Highlight color (default: yellow)
 * @returns {Promise<Object>} Created annotation
 */
export const createHighlightFromBoundingBox = async (
  instance,
  NutrientViewer,
  boundingBox,
  pageIndex = 0,
  color = "#FFFF00"
) => {
  try {
    const rect = new NutrientViewer.Geometry.Rect({
      left: boundingBox.left,
      top: boundingBox.top,
      width: boundingBox.width,
      height: boundingBox.height,
    });

    const annotation = new NutrientViewer.Annotations.HighlightAnnotation({
      pageIndex: pageIndex,
      boundingBox: rect,
      rects: new NutrientViewer.Immutable.List([rect]),
      color: NutrientViewer.Color.fromHex(color),
    });

    await instance.create(annotation);
    console.log(`✅ Created highlight annotation on page ${pageIndex}`, annotation);
    return annotation;
  } catch (error) {
    console.error("Error creating highlight from bounding box:", error);
    throw error;
  }
};

/**
 * Create multiple highlights from an array of bounding boxes
 * @param {Object} instance - Nutrient instance
 * @param {Object} NutrientViewer - NutrientViewer class
 * @param {Array} boundingBoxes - Array of bounding box objects with optional pageIndex
 * @param {string} color - Highlight color (default: yellow)
 * @returns {Promise<Array>} Array of created annotations
 */
export const createHighlightsFromBoundingBoxes = async (
  instance,
  NutrientViewer,
  boundingBoxes,
  color = "#FFFF00"
) => {
  try {
    console.log(`🎨 Creating ${boundingBoxes.length} highlight(s)...`);

    const annotations = await Promise.all(
      boundingBoxes.map(async (bbox) => {
        const pageIndex = bbox.pageIndex || 0;
        return await createHighlightFromBoundingBox(
          instance,
          NutrientViewer,
          bbox,
          pageIndex,
          color
        );
      })
    );

    console.log(`✅ Successfully created ${annotations.length} highlight(s)`);
    return annotations;
  } catch (error) {
    console.error("Error creating highlights from bounding boxes:", error);
    throw error;
  }
};

/**
 * Log extracted text in a formatted way
 * @param {Array} extractedData - Array of extracted text data
 */
export const logExtractedText = (extractedData) => {
  console.group("📄 Extracted Markup Text");
  extractedData.forEach((item, index) => {
    console.group(`Annotation ${index + 1}`);
    console.log("Type:", item.type);
    console.log("Page:", item.pageIndex + 1);
    console.log("Bounding Box:", item.boundingBox);
    console.log("Text:", item.text);
    console.groupEnd();
  });
  console.groupEnd();

  // Also return as JSON for easy copying
  console.log("📋 JSON Data:", JSON.stringify(extractedData, null, 2));
};

/**
 * Setup event listener for real-time text extraction on annotation creation
 * @param {Object} instance - Nutrient instance
 * @param {Object} NutrientViewer - NutrientViewer class
 * @returns {Function} Cleanup function to remove event listener
 */
export const setupRealtimeTextExtraction = (instance, NutrientViewer) => {
  const handler = async (annotations) => {
    for (const annotation of annotations) {
      const isMarkupAnnotation =
        annotation instanceof NutrientViewer.Annotations.MarkupAnnotation;

      if (isMarkupAnnotation) {
        console.group(`🆕 New ${annotation.constructor.name} Created`);
        console.log("Page:", annotation.pageIndex + 1);
        console.log("Bounding Box:", annotation.boundingBox.toJS ? annotation.boundingBox.toJS() : annotation.boundingBox);

        try {
          const text = await instance.getMarkupAnnotationText(annotation);
          console.log("📝 Extracted Text:", text);
        } catch (error) {
          console.error("Error extracting text:", error);
        }

        console.groupEnd();
      }
    }
  };

  instance.addEventListener("annotations.create", handler);

  // Return cleanup function
  return () => {
    instance.removeEventListener("annotations.create", handler);
  };
};

export default {
  extractTextFromAnnotation,
  extractTextFromPage,
  extractAllMarkupText,
  createHighlightFromBoundingBox,
  createHighlightsFromBoundingBoxes,
  logExtractedText,
  setupRealtimeTextExtraction,
};
