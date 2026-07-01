import { useState, useEffect, useCallback } from 'react';
import { Upload, Save, RefreshCw, Layout } from 'lucide-react';
import type { ProjectData, Plan, Conflict } from './types';
import { generateId, validateJson } from './utils';
import { saveToStorage, loadFromStorage, saveHistory, getHistory, downloadJson, importFromJson } from './services/storage';
import CanvasEditor from './components/CanvasEditor';
import SchedulePanel from './components/SchedulePanel';
import ConflictPanel, { validateData } from './components/ConflictPanel';
import PlanSwitcher from './components/PlanSwitcher';
import ExportPreview from './components/ExportPreview';
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;
const createInitialProject = (): ProjectData => {
 const defaultPlan: Plan = {
 id: generateId(),
 name: '方案一',
 isActive: true,
 canvasElements: [],
 schedules: [],
 };
 return {
 id: generateId(),
 name: '社团展位布置方案',
 createdAt: new Date().toISOString(),
 updatedAt: new Date().toISOString(),
 booths: [],
 timeSlots: [],
 members: [],
 supplyPoints: [],
 plans: [defaultPlan],
 currentPlanId: defaultPlan.id,
 };
};
function App() {
 const [projectData, setProjectData] = useState<ProjectData>(createInitialProject);
 const [conflicts, setConflicts] = useState<Conflict[]>([]);
 const [showImportModal, setShowImportModal] = useState(false);
 const [importError, setImportError] = useState('');
 const [importText, setImportText] = useState('');
 const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
 useEffect(() => {
 const savedData = loadFromStorage();
 if (savedData) {
 setProjectData(savedData);
 }
 }, []);
 useEffect(() => {
 const currentPlan = projectData.plans.find(p => p.id === projectData.currentPlanId);
 if (!currentPlan)
 return;
 const newConflicts = validateData(currentPlan.schedules, projectData.members, currentPlan.canvasElements, CANVAS_WIDTH, CANVAS_HEIGHT, projectData.timeSlots);
 setConflicts(newConflicts);
 }, [projectData]);
 useEffect(() => {
 if (saveStatus === 'unsaved') {
 const timer = setTimeout(() => {
 saveHistory({ projectData, timestamp: Date.now() });
 saveToStorage(projectData);
 setSaveStatus('saved');
 }, 1000);
 return () => clearTimeout(timer);
 }
 }, [projectData, saveStatus]);
 const markUnsaved = useCallback(() => {
 setSaveStatus('unsaved');
 }, []);
 const handleSave = useCallback(() => {
 saveHistory({ projectData, timestamp: Date.now() });
 saveToStorage(projectData);
 setSaveStatus('saved');
 }, [projectData]);
 const handleUndo = useCallback(() => {
 const history = getHistory();
 if (history.length > 0) {
 const previousState = history[history.length - 1];
 setProjectData(previousState.projectData);
 }
 }, []);
 const handleExport = useCallback(() => {
 downloadJson(projectData);
 }, [projectData]);
 const handleImport = useCallback(() => {
 const validation = validateJson(importText);
 if (!validation.valid) {
 setImportError(validation.error || 'JSON 无效');
 return;
 }
 const importedData = importFromJson(importText);
 if (importedData) {
 saveHistory({ projectData, timestamp: Date.now() });
 setProjectData({
 ...importedData,
 updatedAt: new Date().toISOString(),
 });
 setShowImportModal(false);
 setImportText('');
 setImportError('');
 }
 }, [importText, projectData]);
 const handleCanvasElementsChange = useCallback((elements: typeof projectData.plans[0]['canvasElements']) => {
 setProjectData(prev => {
 const updatedPlans = prev.plans.map(p => p.id === prev.currentPlanId ? { ...p, canvasElements: elements } : p);
 return { ...prev, plans: updatedPlans };
 });
 markUnsaved();
 }, [markUnsaved]);
 const handleTimeSlotsChange = useCallback((slots: typeof projectData.timeSlots) => {
 setProjectData(prev => ({ ...prev, timeSlots: slots }));
 markUnsaved();
 }, [markUnsaved]);
 const handleMembersChange = useCallback((members: typeof projectData.members) => {
 setProjectData(prev => ({ ...prev, members }));
 markUnsaved();
 }, [markUnsaved]);
 const handleSchedulesChange = useCallback((schedules: typeof projectData.plans[0]['schedules']) => {
 setProjectData(prev => {
 const updatedPlans = prev.plans.map(p => p.id === prev.currentPlanId ? { ...p, schedules } : p);
 return { ...prev, plans: updatedPlans };
 });
 markUnsaved();
 }, [markUnsaved]);
 const handlePlanChange = useCallback((planId: string) => {
 setProjectData(prev => ({ ...prev, currentPlanId: planId }));
 }, []);
 const handleAddPlan = useCallback((plan: Plan) => {
 setProjectData(prev => ({ ...prev, plans: [...prev.plans, plan] }));
 markUnsaved();
 }, [markUnsaved]);
 const handleDeletePlan = useCallback((planId: string) => {
 setProjectData(prev => {
 const newPlans = prev.plans.filter(p => p.id !== planId);
 const newCurrentId = prev.currentPlanId === planId ? newPlans[0]?.id || '' : prev.currentPlanId;
 return { ...prev, plans: newPlans, currentPlanId: newCurrentId };
 });
 markUnsaved();
 }, [markUnsaved]);
 const handleDuplicatePlan = useCallback((planId: string) => {
 setProjectData(prev => {
 const planToCopy = prev.plans.find(p => p.id === planId);
 if (!planToCopy)
 return prev;
 const newPlan: Plan = {
 ...planToCopy,
 id: generateId(),
 name: `${planToCopy.name} (复制)`,
 };
 return { ...prev, plans: [...prev.plans, newPlan] };
 });
 markUnsaved();
 }, [markUnsaved]);
 const handleReset = useCallback(() => {
 saveHistory({ projectData, timestamp: Date.now() });
 setProjectData(createInitialProject());
 }, [projectData]);
 const currentPlan = projectData.plans.find(p => p.id === projectData.currentPlanId);
 const canUndo = getHistory().length > 0;
 return (<div className="min-h-screen bg-gray-100">
 <header className="bg-white shadow-sm">
 <div className="max-w-7xl mx-auto px-4 py-4">
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-3">
 <Layout className="w-8 h-8 text-blue-600"/>
 <div>
 <h1 className="text-xl font-bold text-gray-800">社团展位动线与值守排班预演器</h1>
 <p className="text-sm text-gray-500">拖拽摆放展台，智能分配值守</p>
 </div>
 </div>
 <div className="flex items-center gap-2">
 <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
 <Save size={18}/>
 保存草稿
 </button>
 <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
 <Upload size={18}/>
 导入 JSON
 </button>
 <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
 <RefreshCw size={18}/>
 重置
 </button>
 </div>
 </div>
 {saveStatus !== 'saved' && (<div className="mt-2 text-sm text-yellow-600">
 未保存的更改
 </div>)}
 </div>
 </header>

 <main className="max-w-7xl mx-auto px-4 py-6">
 <div className="flex gap-6">
 <div className="flex-1 flex flex-col gap-6">
 <CanvasEditor elements={currentPlan?.canvasElements || []} onElementsChange={handleCanvasElementsChange} canvasWidth={CANVAS_WIDTH} canvasHeight={CANVAS_HEIGHT}/>
 
 <div className="grid grid-cols-2 gap-6">
 <ConflictPanel conflicts={conflicts} schedules={currentPlan?.schedules || []} members={projectData.members} canvasElements={currentPlan?.canvasElements || []} canvasWidth={CANVAS_WIDTH} canvasHeight={CANVAS_HEIGHT}/>
 <PlanSwitcher plans={projectData.plans} currentPlanId={projectData.currentPlanId} onPlanChange={handlePlanChange} onAddPlan={handleAddPlan} onDeletePlan={handleDeletePlan} onDuplicatePlan={handleDuplicatePlan} canUndo={canUndo} onUndo={handleUndo}/>
 </div>

 <ExportPreview projectData={projectData} onExport={handleExport}/>
 </div>

 <SchedulePanel timeSlots={projectData.timeSlots} members={projectData.members} schedules={currentPlan?.schedules || []} canvasElements={currentPlan?.canvasElements || []} onTimeSlotsChange={handleTimeSlotsChange} onMembersChange={handleMembersChange} onSchedulesChange={handleSchedulesChange}/>
 </div>
 </main>

 {showImportModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
 <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl m-4">
 <div className="flex items-center justify-between p-4 border-b">
 <h3 className="font-semibold text-gray-800">导入 JSON</h3>
 <button onClick={() => {
 setShowImportModal(false);
 setImportText('');
 setImportError('');
 }} className="p-1 hover:bg-gray-100 rounded">
 <span className="text-gray-500 text-xl">&times;</span>
 </button>
 </div>
 <div className="p-4">
 {importError && (<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
 {importError}
 </div>)}
 <textarea value={importText} onChange={(e) => {
 setImportText(e.target.value);
 setImportError('');
 }} placeholder="粘贴 JSON 内容..." className="w-full h-64 p-3 border border-gray-300 rounded-lg font-mono text-sm resize-none"/>
 <div className="flex gap-2 mt-4">
 <button onClick={() => {
 setShowImportModal(false);
 setImportText('');
 setImportError('');
 }} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">
 取消
 </button>
 <button onClick={handleImport} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
 导入
 </button>
 </div>
 </div>
 </div>
 </div>)}
 </div>);
}
export default App;
