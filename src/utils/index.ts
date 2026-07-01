export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const validateJson = (jsonString: string): { valid: boolean; error?: string } => {
  try {
    const data = JSON.parse(jsonString);
    const requiredFields = ['id', 'name', 'booths', 'timeSlots', 'members', 'plans', 'currentPlanId'];
    
    for (const field of requiredFields) {
      if (!(field in data)) {
        return { valid: false, error: `缺少必要字段: ${field}` };
      }
    }
    
    if (!Array.isArray(data.booths)) {
      return { valid: false, error: 'booths 必须是数组' };
    }
    if (!Array.isArray(data.timeSlots)) {
      return { valid: false, error: 'timeSlots 必须是数组' };
    }
    if (!Array.isArray(data.members)) {
      return { valid: false, error: 'members 必须是数组' };
    }
    if (!Array.isArray(data.plans)) {
      return { valid: false, error: 'plans 必须是数组' };
    }
    
    for (let i = 0; i < data.plans.length; i++) {
      const plan = data.plans[i];
      if (!plan.id) {
        return { valid: false, error: `方案 #${i + 1} 缺少标识(id)` };
      }
      if (!plan.name) {
        return { valid: false, error: `方案 #${i + 1} 缺少名称(name)` };
      }
      if (!Array.isArray(plan.canvasElements)) {
        return { valid: false, error: `方案 #${i + 1} 的 canvasElements 必须是数组` };
      }
      if (!Array.isArray(plan.schedules)) {
        return { valid: false, error: `方案 #${i + 1} 的 schedules 必须是数组` };
      }
      
      for (let j = 0; j < plan.canvasElements.length; j++) {
        const element = plan.canvasElements[j];
        if (!element.id) {
          return { valid: false, error: `方案 #${i + 1} 的元素 #${j + 1} 缺少标识(id)` };
        }
        if (!element.type) {
          return { valid: false, error: `方案 #${i + 1} 的元素 #${j + 1} 缺少类型(type)` };
        }
        if (element.position === undefined || typeof element.position.x !== 'number' || typeof element.position.y !== 'number') {
          return { valid: false, error: `方案 #${i + 1} 的元素 #${j + 1} 缺少或无效的坐标(position)` };
        }
        if (element.size === undefined || typeof element.size.width !== 'number' || typeof element.size.height !== 'number') {
          return { valid: false, error: `方案 #${i + 1} 的元素 #${j + 1} 缺少或无效的尺寸(size)` };
        }
        if (!element.label) {
          return { valid: false, error: `方案 #${i + 1} 的元素 #${j + 1} 缺少标签(label)` };
        }
      }
      
      for (let j = 0; j < plan.schedules.length; j++) {
        const schedule = plan.schedules[j];
        if (!schedule.id) {
          return { valid: false, error: `方案 #${i + 1} 的排班 #${j + 1} 缺少标识(id)` };
        }
        if (!schedule.timeSlotId) {
          return { valid: false, error: `方案 #${i + 1} 的排班 #${j + 1} 缺少时段引用(timeSlotId)` };
        }
        if (!schedule.memberId) {
          return { valid: false, error: `方案 #${i + 1} 的排班 #${j + 1} 缺少成员引用(memberId)` };
        }
        if (!schedule.positionId) {
          return { valid: false, error: `方案 #${i + 1} 的排班 #${j + 1} 缺少位置引用(positionId)` };
        }
      }
    }
    
    for (let i = 0; i < data.timeSlots.length; i++) {
      const slot = data.timeSlots[i];
      if (!slot.id) {
        return { valid: false, error: `时段 #${i + 1} 缺少标识(id)` };
      }
      if (!slot.name) {
        return { valid: false, error: `时段 #${i + 1} 缺少名称(name)` };
      }
      if (!slot.startTime) {
        return { valid: false, error: `时段 #${i + 1} 缺少开始时间(startTime)` };
      }
      if (!slot.endTime) {
        return { valid: false, error: `时段 #${i + 1} 缺少结束时间(endTime)` };
      }
    }
    
    for (let i = 0; i < data.members.length; i++) {
      const member = data.members[i];
      if (!member.id) {
        return { valid: false, error: `成员 #${i + 1} 缺少标识(id)` };
      }
      if (!member.name) {
        return { valid: false, error: `成员 #${i + 1} 缺少名称(name)` };
      }
    }
    
    return { valid: true };
  } catch (e) {
    return { valid: false, error: 'JSON 格式错误' };
  }
};

export const debounce = <T extends (...args: unknown[]) => void>(fn: T, delay: number): T => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return ((...args: unknown[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
};
