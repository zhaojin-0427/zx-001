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
