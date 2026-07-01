import { test, expect } from '@playwright/test';

test('core UI flows and edge cases', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: '社团展位动线与值守排班预演器' })).toBeVisible();
  await expect(page.getByText('未添加任何值守成员')).toBeVisible();
  await expect(page.getByText('未添加任何时段')).toBeVisible();

  await page.getByText('添加时段').click();
  await page.locator('input[type="text"]').fill('上午高峰');
  await page.getByLabel('高峰时段').check();
  await page.getByRole('button', { name: '添加', exact: true }).click();
  await expect(page.getByText('上午高峰')).toBeVisible();

  await page.getByText('成员管理').click();
  await page.getByText('添加成员').click();
  await page.getByLabel('姓名').fill('小李');
  await page.getByLabel('角色').fill('讲解');
  await page.getByRole('button', { name: '添加', exact: true }).click();
  await expect(page.getByText('小李')).toBeVisible();

  await page.locator('div').filter({ hasText: /^右键点击画布添加元素$/ }).click({ button: 'right' });
  await page.getByRole('button', { name: '展台' }).click();
  await expect(page.getByText('展台 1')).toBeVisible();

  await page.getByText('排班分配').click();
  await page.locator('select').selectOption({ label: '展台 1' });
  await expect(page.getByText('排班数: 1')).toBeVisible();

  await page.getByRole('button', { name: '保存草稿' }).click();
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByText('上午高峰')).toBeVisible();
  await expect(page.getByText('小李')).toBeVisible();
  await expect(page.getByText('画布元素: 1')).toBeVisible();
  await expect(page.getByText('排班数: 1')).toBeVisible();

  await page.getByRole('button', { name: '导入 JSON' }).click();
  await page.locator('textarea').fill('{"id":"bad","name":"坏数据","booths":[],"timeSlots":[],"members":[],"plans":[{"id":"p1","name":"方案坏","isActive":true}],"currentPlanId":"p1"}');
  await page.getByRole('button', { name: '导入' }).click();
  await page.waitForTimeout(500);
  console.log(JSON.stringify({ errors, body: (await page.locator('body').innerText()).slice(0, 1000) }));
});
