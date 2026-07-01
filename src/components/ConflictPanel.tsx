import React from 'react';
import { AlertTriangle, AlertCircle, XCircle, CheckCircle } from 'lucide-react';
import type { Conflict, Schedule, Member, CanvasElement, TimeSlot } from '../types';

interface ConflictPanelProps {
  conflicts: Conflict[];
  schedules: Schedule[];
  members: Member[];
  canvasElements: CanvasElement[];
  canvasWidth: number;
  canvasHeight: number;
}

const ConflictPanel: React.FC<ConflictPanelProps> = ({ conflicts }) => {
  const getConflictIcon = (type: Conflict['type']) => {
    switch (type) {
      case 'duplicate_member':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'out_of_bounds':
        return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'missing_field':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getConflictColor = (type: Conflict['type']) => {
    switch (type) {
      case 'duplicate_member':
        return 'bg-red-50 border-red-200';
      case 'out_of_bounds':
        return 'bg-orange-50 border-orange-200';
      case 'missing_field':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">冲突提示区</h2>
        <div className="flex items-center gap-2">
          {conflicts.length === 0 ? (
            <div className="flex items-center gap-1 text-green-600 text-sm">
              <CheckCircle size={16} />
              暂无冲突
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-600 text-sm">
              <AlertTriangle size={16} />
              {conflicts.length} 个冲突
            </div>
          )}
        </div>
      </div>

      {conflicts.length > 0 ? (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {conflicts.map(conflict => (
            <div
              key={conflict.id}
              className={`p-3 rounded-lg border ${getConflictColor(conflict.type)}`}
            >
              <div className="flex items-start gap-2">
                {getConflictIcon(conflict.type)}
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{conflict.message}</p>
                  {conflict.details && Object.keys(conflict.details).length > 0 && (
                    <div className="mt-1 text-xs text-gray-500">
                      {Object.entries(conflict.details).map(([key, value]) => (
                        <span key={key} className="mr-2">
                          {key}: {String(value)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-gray-400">
          <CheckCircle size={48} className="mb-2 opacity-50" />
          <p className="text-sm">所有配置校验通过</p>
        </div>
      )}
    </div>
  );
};

export const validateData = (
  schedules: Schedule[],
  members: Member[],
  canvasElements: CanvasElement[],
  canvasWidth: number,
  canvasHeight: number,
  timeSlots: TimeSlot[]
): Conflict[] => {
  const conflicts: Conflict[] = [];
  const seen = new Map<string, string[]>();

  schedules.forEach(schedule => {
    const key = `${schedule.timeSlotId}-${schedule.memberId}`;
    if (!seen.has(key)) {
      seen.set(key, []);
    }
    seen.get(key)!.push(schedule.positionId);
  });

  seen.forEach((positions, key) => {
    if (positions.length > 1) {
      const [timeSlotId, memberId] = key.split('-');
      const member = members.find(m => m.id === memberId);
      conflicts.push({
        id: `dup-${key}`,
        type: 'duplicate_member',
        message: `${member?.name || '未知成员'} 在同时段被重复分配到多个位置`,
        details: {
          member: member?.name,
          timeSlotId,
          positions: positions.length,
        },
      });
    }
  });

  canvasElements.forEach(element => {
    const right = element.position.x + element.size.width;
    const bottom = element.position.y + element.size.height;

    if (element.position.x < 0 || element.position.y < 0) {
      conflicts.push({
        id: `bounds-negative-${element.id}`,
        type: 'out_of_bounds',
        message: `${element.label} 位置超出画布边界（左上角）`,
        details: {
          element: element.label,
          x: element.position.x,
          y: element.position.y,
        },
      });
    }

    if (right > canvasWidth || bottom > canvasHeight) {
      conflicts.push({
        id: `bounds-positive-${element.id}`,
        type: 'out_of_bounds',
        message: `${element.label} 位置超出画布边界（右下角）`,
        details: {
          element: element.label,
          right,
          bottom,
          canvasWidth,
          canvasHeight,
        },
      });
    }
  });

  if (members.length === 0) {
    conflicts.push({
      id: 'missing-members',
      type: 'missing_field',
      message: '未添加任何值守成员',
      details: {},
    });
  }

  if (timeSlots.length === 0) {
    conflicts.push({
      id: 'missing-slots',
      type: 'missing_field',
      message: '未添加任何时段',
      details: {},
    });
  }

  schedules.forEach(schedule => {
    const memberExists = members.some(m => m.id === schedule.memberId);
    const positionExists = canvasElements.some(el => el.id === schedule.positionId);

    if (!memberExists) {
      conflicts.push({
        id: `invalid-member-${schedule.id}`,
        type: 'missing_field',
        message: `排班引用了不存在的成员`,
        details: { scheduleId: schedule.id },
      });
    }

    if (!positionExists) {
      conflicts.push({
        id: `invalid-position-${schedule.id}`,
        type: 'missing_field',
        message: `排班引用了不存在的位置`,
        details: { scheduleId: schedule.id },
      });
    }
  });

  return conflicts;
};

export default ConflictPanel;
