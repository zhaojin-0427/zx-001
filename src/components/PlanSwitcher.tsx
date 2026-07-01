import React from 'react';
import { ArrowLeft, Copy, Trash2, Eye, EyeOff } from 'lucide-react';
import type { Plan } from '../types';
import { generateId } from '../utils';

interface PlanSwitcherProps {
  plans: Plan[];
  currentPlanId: string;
  onPlanChange: (planId: string) => void;
  onAddPlan: (plan: Plan) => void;
  onDeletePlan: (planId: string) => void;
  onDuplicatePlan: (planId: string) => void;
  canUndo: boolean;
  onUndo: () => void;
}

const PlanSwitcher: React.FC<PlanSwitcherProps> = ({
  plans,
  currentPlanId,
  onPlanChange,
  onAddPlan,
  onDeletePlan,
  onDuplicatePlan,
  canUndo,
  onUndo,
}) => {
  const currentPlan = plans.find(p => p.id === currentPlanId);

  const handleAddPlan = () => {
    const newPlan: Plan = {
      id: generateId(),
      name: `方案 ${plans.length + 1}`,
      isActive: false,
      canvasElements: [],
      schedules: [],
    };
    onAddPlan(newPlan);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">方案管理</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
              canUndo
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
          >
            <ArrowLeft size={16} />
            撤销
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
              plan.id === currentPlanId
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPlanChange(plan.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  plan.id === currentPlanId
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300'
                }`}
              >
                {plan.id === currentPlanId && (
                  <Eye className="w-3 h-3 text-white" />
                )}
              </button>
              <div>
                <span className="font-medium text-gray-800">{plan.name}</span>
                {plan.id === currentPlanId && (
                  <span className="ml-2 text-xs text-blue-600">当前</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onDuplicatePlan(plan.id)}
                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                title="复制方案"
              >
                <Copy size={14} />
              </button>
              {plans.length > 1 && (
                <button
                  onClick={() => onDeletePlan(plan.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                  title="删除方案"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {plans.length < 2 && (
        <button
          onClick={handleAddPlan}
          className="w-full mt-3 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
        >
          <EyeOff className="inline mr-1" />
          添加第二方案
        </button>
      )}

      {plans.length >= 2 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            当前方案: <span className="font-medium">{currentPlan?.name}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            点击其他方案可切换查看不同布置方案
          </p>
        </div>
      )}
    </div>
  );
};

export default PlanSwitcher;
