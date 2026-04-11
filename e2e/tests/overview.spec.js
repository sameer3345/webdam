import { test, expect } from '@playwright/test'

test('compositions are visible on the overview', async ({ page }) => {
  await page.goto('/login')
  await page.getByText('sameer', { exact: true }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByText('Book of Water')).toBeVisible()
  await expect(page.getByText('River Sketches')).toBeVisible()
})

test('clicking a composition navigates to detail page', async ({ page }) => {
  await page.goto('/login')
  await page.getByText('sameer', { exact: true }).click()

  await page.getByText('Book of Water').click()
  await expect(page).toHaveURL(/\/composition\//)
  await expect(page.getByText('VERSIONS')).toBeVisible()
})