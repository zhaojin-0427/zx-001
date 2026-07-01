import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Plus, Trash2, Move } from 'lucide-react';
import type { CanvasElement, CanvasElementType, Position } from '../types';
import { generateId } from '../utils';

interface CanvasEditorProps {
  elements: CanvasElement[];
  onElementsChange: (elements: CanvasElement[]) => void;
  canvasWidth: number;
  canvasHeight: number;
}

const ELEMENT_CONFIG: Record<CanvasElementType, { color: string; label: string; defaultSize: { width: number; height: number } }> = {
  booth: { color: 'bg-blue-500', label: '展台', defaultSize: { width: 80, height: 80 } },
  entrance: { color: 'bg-green-500', label: '入口', defaultSize: { width: 60, height: 40 } },
  guide_sign: { color: 'bg-yellow-500', label: '指引牌', defaultSize: { width: 40, height: 60 } },
  congestion_zone: { color: 'bg-red-300', label: '拥堵区', defaultSize: { width: 100, height: 100 } },
  supply_point: { color: 'bg-purple-500', label: '物资点', defaultSize: { width: 30, height: 30 } },
};

const CanvasEditor: React.FC<CanvasEditorProps> = ({ elements, onElementsChange, canvasWidth, canvasHeight }) => {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState<Position>({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target !== canvasRef.current) return;
    setSelectedElementId(null);
    setShowAddMenu(false);
  }, []);

  const handleElementClick = useCallback((e: React.MouseEvent, elementId: string) => {
    e.stopPropagation();
    setSelectedElementId(elementId);
    setShowAddMenu(false);
  }, []);

  const handleAddMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setMenuPosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      setShowAddMenu(true);
    }
  }, []);

  const addElement = useCallback((type: CanvasElementType) => {
    const config = ELEMENT_CONFIG[type];
    const newElement: CanvasElement = {
      id: generateId(),
      type,
      position: { x: menuPosition.x - config.defaultSize.width / 2, y: menuPosition.y - config.defaultSize.height / 2 },
      size: config.defaultSize,
      label: `${config.label} ${elements.length + 1}`,
    };
    onElementsChange([...elements, newElement]);
    setShowAddMenu(false);
  }, [elements, menuPosition, onElementsChange]);

  const deleteElement = useCallback((id: string) => {
    onElementsChange(elements.filter(el => el.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  }, [elements, onElementsChange, selectedElementId]);

  const handleMouseDown = useCallback((e: React.MouseEvent, elementId: string) => {
    e.stopPropagation();
    const element = elements.find(el => el.id === elementId);
    if (!element) return;
    
    setDraggingId(elementId);
    setDragOffset({
      x: e.clientX - element.position.x,
      y: e.clientY - element.position.y,
    });
    setSelectedElementId(elementId);
  }, [elements]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingId) return;
      
      const newX = Math.max(0, Math.min(e.clientX - dragOffset.x, canvasWidth - 20));
      const newY = Math.max(0, Math.min(e.clientY - dragOffset.y, canvasHeight - 20));
      
      onElementsChange(elements.map(el => 
        el.id === draggingId 
          ? { ...el, position: { x: newX, y: newY } }
          : el
      ));
    };

    const handleMouseUp = () => {
      setDraggingId(null);
    };

    if (draggingId) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingId, dragOffset, elements, onElementsChange, canvasWidth, canvasHeight]);

  const selectedElement = elements.find(el => el.id === selectedElementId);

  return (
    <div className="flex-1 flex flex-col bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">平面布局编辑区</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">画布尺寸: {canvasWidth} x {canvasHeight}</span>
          {selectedElement && (
            <button
              onClick={() => deleteElement(selectedElementId!)}
              className="flex items-center gap-1 px-3 py-1.5 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              <Trash2 size={16} />
              删除
            </button>
          )}
        </div>
      </div>
      
      <div
        ref={canvasRef}
        className="flex-1 border-2 border-dashed border-gray-200 rounded-lg relative overflow-hidden bg-gray-50"
        style={{ width: canvasWidth, height: canvasHeight }}
        onClick={handleCanvasClick}
        onContextMenu={handleAddMenu}
      >
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />
        
        {elements.map(element => {
          const config = ELEMENT_CONFIG[element.type];
          const isSelected = element.id === selectedElementId;
          const isDragging = element.id === draggingId;
          
          return (
            <div
              key={element.id}
              className={`absolute cursor-move flex items-center justify-center rounded-lg shadow transition-all ${config.color} ${isSelected ? 'ring-2 ring-blue-600 ring-offset-2' : ''} ${isDragging ? 'opacity-75' : ''}`}
              style={{
                left: element.position.x,
                top: element.position.y,
                width: element.size.width,
                height: element.size.height,
              }}
              onClick={(e) => handleElementClick(e, element.id)}
              onMouseDown={(e) => handleMouseDown(e, element.id)}
            >
              <span className="text-white text-xs font-medium text-center px-1 break-words">
                {element.label}
              </span>
              <Move className="absolute top-0.5 right-0.5 w-3 h-3 text-white/70" />
            </div>
          );
        })}
        
        {showAddMenu && (
          <div
            className="absolute bg-white rounded-lg shadow-lg border py-2 z-50"
            style={{ left: menuPosition.x, top: menuPosition.y }}
          >
            {(Object.keys(ELEMENT_CONFIG) as CanvasElementType[]).map(type => (
              <button
                key={type}
                onClick={() => addElement(type)}
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 w-full text-left"
              >
                <div className={`w-4 h-4 rounded ${ELEMENT_CONFIG[type].color}`} />
                <span className="text-sm text-gray-700">{ELEMENT_CONFIG[type].label}</span>
              </button>
            ))}
          </div>
        )}
        
        {elements.length === 0 && (
          <div 
            className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 pointer-events-none"
            style={{ zIndex: 0 }}
          >
            <Plus size={48} className="mb-2 opacity-50" />
            <p className="text-sm">右键点击画布添加元素</p>
          </div>
        )}
      </div>
      
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-sm text-gray-500">图例:</span>
        {(Object.keys(ELEMENT_CONFIG) as CanvasElementType[]).map(type => (
          <div key={type} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded ${ELEMENT_CONFIG[type].color}`} />
            <span className="text-xs text-gray-600">{ELEMENT_CONFIG[type].label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CanvasEditor;
