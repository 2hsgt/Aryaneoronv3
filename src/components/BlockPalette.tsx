import { useState, useEffect, useCallback, useRef } from "react";
import { Search, X, Layers, Grid3X3, Database, Sparkles } from "lucide-react";
import { Input } from "./ui/input";
import { DatasetSelector } from "./DatasetSelector";
import { AIHelper } from "./AIHelper";
import { getLayerTypes } from "../lib/layer-definitions";
import { getLayerCategories } from "../lib/categories";
import {
  getAllTemplates,
  templateCategories,
  getTemplateCategoryColors,
  type NetworkTemplate,
} from "../lib/templates";

const CONFIG = {
  POLLING_INTERVAL: 100,
  DRAG_CURSOR: { GRAB: "grab", GRABBING: "grabbing" },
  TABS: { LAYERS: "layers", TEMPLATES: "templates", DATASETS: "datasets" },
} as const;

type LayerType = {
  type: string;
  icon: string;
  description: string;
};

type CategoryType = {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  description: string;
  layerTypes: string[];
};

type TemplatesByCategory = {
  [key: string]: {
    category: string;
    name: string;
    color: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    hoverColor: string;
    description: string;
    icon: string;
    templates: NetworkTemplate[];
  };
};

interface BlockPaletteProps {
  className?: string;
}

// Drag-and-drop interface for React Flow
export default function BlockPalette({
  className = "",
}: BlockPaletteProps = {}) {
  const [activeTab, setActiveTab] = useState<string>(CONFIG.TABS.LAYERS);
  const [layerTypes, setLayerTypes] = useState<LayerType[]>([]);
  const [layerCategories, setLayerCategories] = useState<CategoryType[]>([]);
  const [templates, setTemplates] = useState<NetworkTemplate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAIHelper, setShowAIHelper] = useState(false);
  const [selectedLayerType, setSelectedLayerType] = useState("");
  const aiHelperRef = useRef<HTMLDivElement>(null);

  const updateData = useCallback(() => {
    const types = getLayerTypes();
    const categories = getLayerCategories();
    const allTemplates = getAllTemplates();

    console.log(
      `🔄 BlockPalette updateData: ${types.length} types, ${categories.length} categories, ${allTemplates.length} templates`
    );

    setLayerTypes(types);
    setLayerCategories(categories);
    setTemplates(allTemplates);
  }, []);

  const handleDragStart = useCallback(
    (event: React.DragEvent, layerType: string) => {
      event.dataTransfer.setData("layerType", layerType);
      event.dataTransfer.setData("application/reactflow", "default");
      event.dataTransfer.effectAllowed = "move";
    },
    []
  );

  const handleTemplateDragStart = useCallback(
    (event: React.DragEvent, templateId: string) => {
      event.dataTransfer.setData("templateId", templateId);
      event.dataTransfer.setData("application/reactflow", "template");
      event.dataTransfer.effectAllowed = "move";
    },
    []
  );

  const handleLayerClick = useCallback((layerType: string) => {
    setSelectedLayerType(layerType);
    setShowAIHelper(true);
  }, []);

  const clearSearch = useCallback(() => setSearchTerm(""), []);

  // Close AI helper when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (aiHelperRef.current && !aiHelperRef.current.contains(event.target as Node)) {
        setShowAIHelper(false);
      }
    };

    if (showAIHelper) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showAIHelper]);

  useEffect(() => {
    updateData();

    // Poll until data loads (YAML loading is async)
    const interval = setInterval(() => {
      const currentTypes = getLayerTypes();
      const currentCategories = getLayerCategories();
      const currentTemplates = getAllTemplates();

      if (
        currentTypes.length > 0 &&
        currentCategories.length > 0 &&
        currentTemplates.length > 0 &&
        (currentTypes.length !== layerTypes.length ||
          currentCategories.length !== layerCategories.length ||
          currentTemplates.length !== templates.length)
      ) {
        updateData();
        clearInterval(interval);
      }
    }, CONFIG.POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [layerTypes.length, layerCategories.length, templates.length, updateData]);

  // Filter layers by search term
  const filteredCategories = layerCategories
    .map((category) => {
      const matchingLayers = layerTypes.filter(
        (layer) =>
          category.layerTypes.includes(layer.type) &&
          (layer.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            layer.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );

      return { ...category, layers: matchingLayers };
    })
    .filter((category) => category.layers.length > 0);

  // Group templates by category and filter by search term
  const templatesByCategory: TemplatesByCategory = {};

  Object.entries(templateCategories).forEach(([key, category]) => {
    const categoryTemplates = templates.filter(
      (template) =>
        template.category === key &&
        (searchTerm === "" ||
          template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          template.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          template.tags.some((tag) =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
          ))
    );

    if (categoryTemplates.length > 0) {
      const colors = getTemplateCategoryColors(key);
      templatesByCategory[key] = {
        category: key,
        name: category.name,
        color: category.color,
        bgColor: colors.bg,
        borderColor: colors.border,
        textColor: colors.text,
        hoverColor: colors.hover,
        description: category.description,
        icon: category.icon,
        templates: categoryTemplates,
      };
    }
  });

  const hasNoResults =
    (activeTab === CONFIG.TABS.LAYERS
      ? filteredCategories.length === 0
      : Object.keys(templatesByCategory).length === 0) && searchTerm;

  const handleAddToCanvas = () => {
    setShowAIHelper(false);
  };

  const handleCloseAIHelper = () => {
    setShowAIHelper(false);
  };

  return (
    <div
      className={`space-y-6 p-6 h-full overflow-y-auto bg-slate-50/80 dark:bg-background/80 ${className}`}
    >
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-white rounded-lg p-1 border border-slate-200 dark:border-border dark:bg-card">
        <button
          onClick={() => setActiveTab(CONFIG.TABS.LAYERS)}
          className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium transition-colors ${
            activeTab === CONFIG.TABS.LAYERS
              ? "bg-slate-900 text-white"
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
          }`}
        >
          <Layers className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">Layers</span>
        </button>
        <button
          onClick={() => setActiveTab(CONFIG.TABS.TEMPLATES)}
          className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium transition-colors ${
            activeTab === CONFIG.TABS.TEMPLATES
              ? "bg-slate-900 text-white"
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
          }`}
        >
          <Grid3X3 className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">Templates</span>
        </button>
        <button
          onClick={() => setActiveTab(CONFIG.TABS.DATASETS)}
          className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium transition-colors ${
            activeTab === CONFIG.TABS.DATASETS
              ? "bg-slate-900 text-white"
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
          }`}
        >
          <Database className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">Datasets</span>
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          type="text"
          placeholder={
            activeTab === CONFIG.TABS.LAYERS
              ? "Search layers..."
              : activeTab === CONFIG.TABS.TEMPLATES
              ? "Search templates..."
              : "Search datasets..."
          }
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchTerm && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {hasNoResults ? (
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>
            No {activeTab === CONFIG.TABS.LAYERS ? "layers" : activeTab === CONFIG.TABS.TEMPLATES ? "templates" : "datasets"} found
            matching "{searchTerm}"
          </p>
        </div>
      ) : (
          activeTab === CONFIG.TABS.LAYERS
            ? filteredCategories.length === 0
            : activeTab === CONFIG.TABS.TEMPLATES
            ? Object.keys(templatesByCategory).length === 0
            : false
        ) ? (
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mx-auto mb-2"></div>
          <p>
            Loading {activeTab === CONFIG.TABS.LAYERS ? "layers" : activeTab === CONFIG.TABS.TEMPLATES ? "templates" : "datasets"}
            ...
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === CONFIG.TABS.LAYERS
            ? // Layers View
              filteredCategories.map((category) => (
                <div key={category.name} className="space-y-3">
                  <h3
                    className={`text-sm font-medium ${category.textColor} border-b border-slate-200 pb-1 dark:border-border`}
                  >
                    {category.name}
                  </h3>
                  <div className="space-y-2">
                    {category.layers.map((layer) => (
                      <div
                        key={layer.type}
                        className={`cursor-move hover:shadow-lg transition-all duration-300 hover:scale-[1.02] ${category.borderColor} ${category.bgColor} rounded-xl shadow-sm border-2 p-3 relative group`}
                        draggable
                        onDragStart={(event) =>
                          handleDragStart(event, layer.type)
                        }
                        onClick={() => handleLayerClick(layer.type)}
                        style={{ cursor: CONFIG.DRAG_CURSOR.GRAB }}
                        onMouseDown={(e) =>
                          (e.currentTarget.style.cursor =
                            CONFIG.DRAG_CURSOR.GRABBING)
                        }
                        onMouseUp={(e) =>
                          (e.currentTarget.style.cursor =
                            CONFIG.DRAG_CURSOR.GRAB)
                        }
                      >
                        <div
                          className={`flex items-center gap-2 mb-1 ${category.textColor} dark:text-foreground`}
                        >
                          <span className="text-base">{layer.icon}</span>
                          <span className="font-medium text-sm">
                            {layer.type}
                          </span>
                          <Sparkles className="h-3 w-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
                          {layer.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            : activeTab === CONFIG.TABS.TEMPLATES
            ? // Templates View
              Object.values(templatesByCategory).map((categoryData) => (
                <div key={categoryData.category} className="space-y-3">
                  <h3
                    className={`text-sm font-medium ${categoryData.textColor} border-b border-slate-200 pb-1 flex items-center gap-2 dark:border-border`}
                  >
                    <span>{categoryData.icon}</span>
                    {categoryData.name}
                  </h3>
                  <div className="space-y-2">
                    {categoryData.templates.map((template) => (
                      <div
                        key={template.id}
                        className={`cursor-move hover:shadow-lg transition-all duration-300 hover:scale-[1.02] ${categoryData.borderColor} ${categoryData.bgColor} rounded-xl shadow-sm border-2 p-3`}
                        draggable
                        onDragStart={(event) =>
                          handleTemplateDragStart(event, template.id)
                        }
                        style={{ cursor: CONFIG.DRAG_CURSOR.GRAB }}
                        onMouseDown={(e) =>
                          (e.currentTarget.style.cursor =
                            CONFIG.DRAG_CURSOR.GRABBING)
                        }
                        onMouseUp={(e) =>
                          (e.currentTarget.style.cursor =
                            CONFIG.DRAG_CURSOR.GRAB)
                        }
                      >
                        <div
                          className={`flex items-center gap-2 mb-1 ${categoryData.textColor}`}
                        >
                          <span className="text-base">{template.icon}</span>
                          <span className="font-medium text-sm">
                            {template.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mb-2 dark:text-slate-400">
                          {template.description}
                        </p>
                        <div className="flex gap-1 flex-wrap">
                          {template.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-1 bg-slate-200 text-slate-600 rounded dark:bg-slate-700 dark:text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                          {template.tags.length > 3 && (
                            <span className="text-xs px-2 py-1 bg-slate-200 text-slate-600 rounded dark:bg-slate-700 dark:text-slate-300">
                              +{template.tags.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            : // Datasets View
              <DatasetSelector searchTerm={searchTerm} />}
        </div>
      )}

      {/* AI Helper Popup */}
      {showAIHelper && (
        <div 
          ref={aiHelperRef}
          className="fixed bottom-4 right-4 z-50"
        >
          <AIHelper 
            layerType={selectedLayerType} 
            onAddToCanvas={handleAddToCanvas}
            onClose={handleCloseAIHelper}
          />
        </div>
      )}
    </div>
  );
}