import React, { useState } from 'react';
import { Download, FileText, Eye, X } from 'lucide-react';
import type { ProjectData, CanvasElement, Schedule } from '../types';

interface ExportPreviewProps {
  projectData: ProjectData;
  onExport: () => void;
}

const ExportPreview: React.FC<ExportPreviewProps> = ({ projectData, onExport }) => {
  const [showPreview, setShowPreview] = useState(false);

  const currentPlan = projectData.plans.find(p => p.id === projectData.currentPlanId);

  const getElementColor = (type: CanvasElement['type']) => {
    const colors: Record<CanvasElement['type'], string> = {
      booth: '#3B82F6',
      entrance: '#22C55E',
      guide_sign: '#EAB308',
      congestion_zone: '#F87171',
      supply_point: '#A855F7',
    };
    return colors[type];
  };

  const getElementLabel = (type: CanvasElement['type']) => {
    const labels: Record<CanvasElement['type'], string> = {
      booth: '展台',
      entrance: '入口',
      guide_sign: '指引牌',
      congestion_zone: '拥堵区',
      supply_point: '物资点',
    };
    return labels[type];
  };

  const formatSchedule = (schedule: Schedule) => {
    const timeSlot = projectData.timeSlots?.find(t => t.id === schedule.timeSlotId);
    const member = projectData.members?.find(m => m.id === schedule.memberId);
    const position = currentPlan?.canvasElements?.find(el => el.id === schedule.positionId);
    
    return {
      timeSlot: timeSlot?.name || '未知时段',
      member: member?.name || '未知成员',
      position: position?.label || '未知位置',
    };
  };

  const timeSlots = projectData.timeSlots || [];
  const members = projectData.members || [];
  const canvasElements = currentPlan?.canvasElements || [];
  const schedules = currentPlan?.schedules || [];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">导出预览</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Eye size={16} />
            预览
          </button>
          <button
            onClick={onExport}
            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download size={16} />
            导出 JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="font-medium text-gray-700 mb-2">项目信息</div>
          <div className="space-y-1 text-gray-600">
            <p>名称: {projectData.name || '未命名'}</p>
            <p>展位数量: {timeSlots.length}</p>
            <p>时段数量: {members.length}</p>
            <p>成员数量: {(projectData.booths || []).length}</p>
          </div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="font-medium text-gray-700 mb-2">当前方案</div>
          <div className="space-y-1 text-gray-600">
            <p>名称: {currentPlan?.name || '未选择'}</p>
            <p>画布元素: {canvasElements.length}</p>
            <p>排班数: {schedules.length}</p>
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden m-4">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-gray-800">导出预览</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <FileText size={16} />
                  项目概览
                </h4>
                <div className="p-3 bg-gray-50 rounded-lg space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">项目名称:</span>
                    <span className="font-medium">{projectData.name || '未命名'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">创建时间:</span>
                    <span>{projectData.createdAt || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">更新时间:</span>
                    <span>{projectData.updatedAt || '-'}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-2">时段列表</h4>
                {timeSlots.length > 0 ? (
                  <div className="space-y-2">
                    {timeSlots.map(slot => (
                      <div key={slot.id || Math.random()} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <span className="font-medium">{slot.name || '未命名时段'}</span>
                          {slot.isPeak && (
                            <span className="ml-2 px-2 py-0.5 text-xs bg-red-100 text-red-600 rounded-full">高峰</span>
                          )}
                        </div>
                        <span className="text-sm text-gray-500">{slot.startTime || '-'} - {slot.endTime || '-'}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500 text-sm">
                    暂无时段
                  </div>
                )}
              </div>

              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-2">成员列表</h4>
                {members.length > 0 ? (
                  <div className="space-y-2">
                    {members.map(member => (
                      <div key={member.id || Math.random()} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <span className="font-medium">{member.name || '未命名成员'}</span>
                          {member.role && (
                            <span className="ml-2 text-sm text-gray-500">({member.role})</span>
                          )}
                        </div>
                        {member.phone && (
                          <span className="text-sm text-gray-500">{member.phone}</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500 text-sm">
                    暂无成员
                  </div>
                )}
              </div>

              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-2">画布元素</h4>
                {canvasElements.length > 0 ? (
                  <div className="space-y-2">
                    {canvasElements.map(el => (
                      <div key={el.id || Math.random()} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: getElementColor(el.type) }}
                          />
                          <span className="font-medium">{el.label || '未命名元素'}</span>
                          <span className="text-xs text-gray-500">({getElementLabel(el.type)})</span>
                        </div>
                        <span className="text-sm text-gray-500">
                          ({Math.round(el.position?.x || 0)}, {Math.round(el.position?.y || 0)})
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500 text-sm">
                    暂无画布元素
                  </div>
                )}
              </div>

              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-2">排班表</h4>
                {schedules.length > 0 ? (
                  <div className="space-y-2">
                    {schedules.map(schedule => {
                      const info = formatSchedule(schedule);
                      return (
                        <div key={schedule.id || Math.random()} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-4">
                            <span className="font-medium">{info.timeSlot}</span>
                            <span className="text-gray-500">→</span>
                            <span>{info.member}</span>
                          </div>
                          <span className="text-sm text-gray-600">{info.position}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500 text-sm">
                    暂无排班
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportPreview;
