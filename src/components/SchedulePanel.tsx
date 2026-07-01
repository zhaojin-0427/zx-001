import React, { useState } from 'react';
import { Plus, Trash2, Clock, User, MapPin } from 'lucide-react';
import type { TimeSlot, Member, Schedule, CanvasElement, CanvasElementType } from '../types';
import { generateId } from '../utils';

interface SchedulePanelProps {
  timeSlots: TimeSlot[];
  members: Member[];
  schedules: Schedule[];
  canvasElements: CanvasElement[];
  onTimeSlotsChange: (slots: TimeSlot[]) => void;
  onMembersChange: (members: Member[]) => void;
  onSchedulesChange: (schedules: Schedule[]) => void;
}

const SchedulePanel: React.FC<SchedulePanelProps> = ({
  timeSlots,
  members,
  schedules,
  canvasElements,
  onTimeSlotsChange,
  onMembersChange,
  onSchedulesChange,
}) => {
  const [activeTab, setActiveTab] = useState<'slots' | 'members' | 'schedule'>('slots');
  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [newSlot, setNewSlot] = useState({ name: '', startTime: '09:00', endTime: '10:00', isPeak: false });
  const [newMember, setNewMember] = useState({ name: '', phone: '', role: '' });

  const addTimeSlot = () => {
    if (!newSlot.name) return;
    onTimeSlotsChange([...timeSlots, {
      id: generateId(),
      ...newSlot,
    }]);
    setNewSlot({ name: '', startTime: '09:00', endTime: '10:00', isPeak: false });
    setShowAddSlotModal(false);
  };

  const deleteTimeSlot = (id: string) => {
    onTimeSlotsChange(timeSlots.filter(slot => slot.id !== id));
    onSchedulesChange(schedules.filter(sched => sched.timeSlotId !== id));
  };

  const addMember = () => {
    if (!newMember.name) return;
    onMembersChange([...members, {
      id: generateId(),
      ...newMember,
    }]);
    setNewMember({ name: '', phone: '', role: '' });
    setShowAddMemberModal(false);
  };

  const deleteMember = (id: string) => {
    onMembersChange(members.filter(m => m.id !== id));
    onSchedulesChange(schedules.filter(sched => sched.memberId !== id));
  };

  const assignMember = (timeSlotId: string, memberId: string, positionId: string, positionType: CanvasElementType) => {
    const existingIndex = schedules.findIndex(
      s => s.timeSlotId === timeSlotId && s.memberId === memberId
    );
    
    if (existingIndex >= 0) {
      const updated = [...schedules];
      updated[existingIndex] = { ...updated[existingIndex], positionId, positionType };
      onSchedulesChange(updated);
    } else {
      onSchedulesChange([...schedules, {
        id: generateId(),
        timeSlotId,
        memberId,
        positionId,
        positionType,
      }]);
    }
  };

  const removeAssignment = (scheduleId: string) => {
    onSchedulesChange(schedules.filter(s => s.id !== scheduleId));
  };

  const getMemberSchedule = (timeSlotId: string, memberId: string) => {
    return schedules.find(s => s.timeSlotId === timeSlotId && s.memberId === memberId);
  };

  const getAvailablePositions = () => {
    return canvasElements.filter(el => el.type === 'booth' || el.type === 'guide_sign');
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 w-96">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">时段排班面板</h2>
      
      <div className="flex border-b mb-4">
        <button
          onClick={() => setActiveTab('slots')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'slots' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock className="inline-block w-4 h-4 mr-1" />
          时段管理
        </button>
        <button
          onClick={() => setActiveTab('members')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'members' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <User className="inline-block w-4 h-4 mr-1" />
          成员管理
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
            activeTab === 'schedule' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <MapPin className="inline-block w-4 h-4 mr-1" />
          排班分配
        </button>
      </div>

      {activeTab === 'slots' && (
        <div className="space-y-3">
          {timeSlots.map(slot => (
            <div key={slot.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">{slot.name}</span>
                  {slot.isPeak && (
                    <span className="px-2 py-0.5 text-xs bg-red-100 text-red-600 rounded-full">高峰</span>
                  )}
                </div>
                <span className="text-sm text-gray-500">{slot.startTime} - {slot.endTime}</span>
              </div>
              <button
                onClick={() => deleteTimeSlot(slot.id)}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            onClick={() => setShowAddSlotModal(true)}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Plus size={18} className="inline mr-1" />
            添加时段
          </button>
        </div>
      )}

      {activeTab === 'members' && (
        <div className="space-y-3">
          {members.map(member => (
            <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="font-medium text-gray-800">{member.name}</div>
                {member.role && <span className="text-sm text-gray-500">{member.role}</span>}
              </div>
              <button
                onClick={() => deleteMember(member.id)}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            onClick={() => setShowAddMemberModal(true)}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Plus size={18} className="inline mr-1" />
            添加成员
          </button>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="space-y-4 max-h-80 overflow-y-auto">
          {timeSlots.map(slot => (
            <div key={slot.id} className="border rounded-lg">
              <div className={`px-3 py-2 border-b ${slot.isPeak ? 'bg-red-50' : 'bg-gray-50'}`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-800">{slot.name}</span>
                  {slot.isPeak && <span className="text-xs text-red-600">高峰时段</span>}
                </div>
                <span className="text-xs text-gray-500">{slot.startTime} - {slot.endTime}</span>
              </div>
              <div className="p-2 space-y-2">
                {members.map(member => {
                  const schedule = getMemberSchedule(slot.id, member.id);
                  return (
                    <div key={member.id} className="flex items-center gap-2">
                      <span className="text-sm text-gray-700 w-16 truncate">{member.name}</span>
                      <select
                        value={schedule?.positionId || ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            const pos = canvasElements.find(el => el.id === e.target.value);
                            if (pos) assignMember(slot.id, member.id, pos.id, pos.type);
                          } else if (schedule) {
                            removeAssignment(schedule.id);
                          }
                        }}
                        className="flex-1 text-sm px-2 py-1 border rounded"
                      >
                        <option value="">未分配</option>
                        {getAvailablePositions().map(pos => (
                          <option key={pos.id} value={pos.id}>{pos.label}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddSlotModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-80">
            <h3 className="font-semibold mb-3">添加时段</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">时段名称</label>
                <input
                  type="text"
                  value={newSlot.name}
                  onChange={(e) => setNewSlot({ ...newSlot, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">开始时间</label>
                  <input
                    type="time"
                    value={newSlot.startTime}
                    onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">结束时间</label>
                  <input
                    type="time"
                    value={newSlot.endTime}
                    onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={newSlot.isPeak}
                  onChange={(e) => setNewSlot({ ...newSlot, isPeak: e.target.checked })}
                  id="isPeak"
                  className="mr-2"
                />
                <label htmlFor="isPeak" className="text-sm text-gray-600">高峰时段</label>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setShowAddSlotModal(false)}
                  className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={addTimeSlot}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  添加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddMemberModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-80">
            <h3 className="font-semibold mb-3">添加成员</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">姓名</label>
                <input
                  type="text"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">手机号</label>
                <input
                  type="tel"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">角色</label>
                <input
                  type="text"
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setShowAddMemberModal(false)}
                  className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={addMember}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  添加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulePanel;
