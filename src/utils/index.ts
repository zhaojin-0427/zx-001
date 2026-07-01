export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const PLAN_FIELDS: Array<{ key: string; type: 'array' | 'string'; required: boolean }> = [
  { key: 'id', type: 'string', required: true },
  { key: 'name', type: 'string', required: true },
  { key: 'canvasElements', type: 'array', required: true },
  { key: 'schedules', type: 'array', required: true },
];

export const validateJson = (jsonString: string): { valid: boolean; error?: string } => {
  let data: unknown;
  try {
    data = JSON.parse(jsonString);
  } catch {
    return { valid: false, error: 'JSON 格式错误' };
  }

  if (!isPlainObject(data)) {
    return { valid: false, error: 'JSON 根节点必须是对象' };
  }

  const requiredTopFields = ['id', 'name', 'booths', 'timeSlots', 'members', 'plans', 'currentPlanId'];
  for (const field of requiredTopFields) {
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
    if (!isPlainObject(plan)) {
      return { valid: false, error: `plans[${i}] 必须是对象` };
    }
    for (const { key, type, required } of PLAN_FIELDS) {
      if (!(key in plan)) {
        if (required) {
          return { valid: false, error: `plans[${i}] 缺少必要字段: ${key}` };
        }
        continue;
      }
      const value = plan[key];
      if (type === 'array' && !Array.isArray(value)) {
        return { valid: false, error: `plans[${i}].${key} 必须是数组` };
      }
      if (type === 'string' && typeof value !== 'string') {
        return { valid: false, error: `plans[${i}].${key} 必须是字符串` };
      }
    }
  }

  if (typeof data.currentPlanId !== 'string') {
    return { valid: false, error: 'currentPlanId 必须是字符串' };
  }

  if (data.currentPlanId !== '' && !data.plans.some((p) => isPlainObject(p) && p.id === data.currentPlanId)) {
    return { valid: false, error: 'currentPlanId 引用了不存在的方案' };
  }

  return { valid: true };
};

export const debounce = <T extends (...args: unknown[]) => void>(fn: T, delay: number): T => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return ((...args: unknown[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
};
