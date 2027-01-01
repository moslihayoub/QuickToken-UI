// --- DEMO DATA ---
export const DEMO_DATA_STR = JSON.stringify({
  "id": "demo-collection",
  "name": "Demo Collection",
  "modes": { "mode-1": "Default" },
  "variableIds": [],
  "variables": [
    // Colors - Lynch Gray Series
    ...[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step, i) => ({
      "id": `color-lynch-${step}`,
      "name": `Color/Lynch Gray/${step}`,
      "type": "COLOR",
      "resolvedValuesByMode": {
        "mode-1": { "resolvedValue": { "r": 0.4 + (i * 0.05), "g": 0.45 + (i * 0.05), "b": 0.5 + (i * 0.05), "a": 1 } }
      }
    })),
    // Colors - Azure Radiance
    ...[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step, i) => ({
      "id": `color-azure-${step}`,
      "name": `Color/Azure Radiance/${step}`,
      "type": "COLOR",
      "resolvedValuesByMode": {
        "mode-1": { "resolvedValue": { "r": 0.0 + (i * 0.02), "g": 0.5 - (i * 0.05), "b": 1.0 - (i * 0.05), "a": 1 } }
      }
    })),
    // Colors - Semantic
    { "id": "sem-success", "name": "Color/Semantic/Success", "type": "COLOR", "resolvedValuesByMode": { "mode-1": { "resolvedValue": { "r": 0.1, "g": 0.8, "b": 0.3, "a": 1 } } } },
    { "id": "sem-warning", "name": "Color/Semantic/Warning", "type": "COLOR", "resolvedValuesByMode": { "mode-1": { "resolvedValue": { "r": 0.9, "g": 0.7, "b": 0.1, "a": 1 } } } },
    { "id": "sem-error", "name": "Color/Semantic/Error", "type": "COLOR", "resolvedValuesByMode": { "mode-1": { "resolvedValue": { "r": 0.9, "g": 0.2, "b": 0.2, "a": 1 } } } },
    
    // Spacing
    { "id": "size-xs", "name": "Size/Spacing/XS", "type": "FLOAT", "resolvedValuesByMode": { "mode-1": { "resolvedValue": 4 } } },
    { "id": "size-sm", "name": "Size/Spacing/SM", "type": "FLOAT", "resolvedValuesByMode": { "mode-1": { "resolvedValue": 8 } } },
    { "id": "size-md", "name": "Size/Spacing/MD", "type": "FLOAT", "resolvedValuesByMode": { "mode-1": { "resolvedValue": 16 } } },
    { "id": "size-lg", "name": "Size/Spacing/LG", "type": "FLOAT", "resolvedValuesByMode": { "mode-1": { "resolvedValue": 24 } } },
    { "id": "size-xl", "name": "Size/Spacing/XL", "type": "FLOAT", "resolvedValuesByMode": { "mode-1": { "resolvedValue": 32 } } },

    // Font Families
    { "id": "font-main", "name": "Font/Family/Primary", "type": "STRING", "resolvedValuesByMode": { "mode-1": { "resolvedValue": "Inter" } } },
    { "id": "font-mono", "name": "Font/Family/Mono", "type": "STRING", "resolvedValuesByMode": { "mode-1": { "resolvedValue": "JetBrains Mono" } } }
  ]
});
