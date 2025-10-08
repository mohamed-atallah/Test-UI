/**
 * Page navigation helper
 * Handles dynamic page navigation and viewport management
 */

import { Page } from '@playwright/test';
import * as path from 'path';
import { PageConfig, ViewportConfig } from '../../config/types';
import { getImageDimensions } from '../comparison/image-compare';

/**
 * Navigate to a page with proper waiting and viewport setup
 */
export async function navigateToPage(
  page: Page,
  pageConfig: PageConfig,
  baseUrl: string
): Promise<void> {
  console.log(`📍 Navigating to: ${pageConfig.name} (${pageConfig.url})`);

  // Set viewport if configured or based on design image
  const viewport = await getViewportForPage(pageConfig);
  if (viewport) {
    console.log(`   Setting viewport: ${viewport.width}x${viewport.height}`);
    await page.setViewportSize(viewport);
  }

  // Navigate to page
  const fullUrl = baseUrl + pageConfig.url;
  await page.goto(fullUrl, { waitUntil: 'commit', timeout: 60000 });

  // Wait for specific selector if configured
  if (pageConfig.waitForSelector) {
    console.log(`   Waiting for selector: ${pageConfig.waitForSelector}`);
    await page.waitForSelector(pageConfig.waitForSelector, { state: 'visible', timeout: 10000 });
  }

  // Wait for network idle
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
    console.log('   Note: networkidle timeout - continuing');
  });

  // Additional timeout if configured
  if (pageConfig.waitForTimeout) {
    await page.waitForTimeout(pageConfig.waitForTimeout);
  } else {
    await page.waitForTimeout(1500); // Default wait
  }

  console.log('   ✓ Page loaded successfully');
}

/**
 * Get viewport configuration for a page
 * Uses design image dimensions if available, otherwise page config
 */
async function getViewportForPage(pageConfig: PageConfig): Promise<ViewportConfig | null> {
  // If viewport explicitly configured, use it
  if (pageConfig.viewport) {
    return pageConfig.viewport;
  }

  // If design image exists, get dimensions from it
  if (pageConfig.designImage) {
    const designImagePath = path.join(process.cwd(), 'design-images', pageConfig.designImage);
    try {
      const dimensions = getImageDimensions(designImagePath);
      return {
        width: dimensions.width,
        height: dimensions.height,
      };
    } catch (error) {
      console.log(`   Note: Could not get dimensions from design image: ${error.message}`);
    }
  }

  // Use default viewport
  return {
    width: 1512,
    height: 982,
  };
}

/**
 * Check if page requires authentication
 */
export function requiresAuth(pageConfig: PageConfig): boolean {
  return !pageConfig.skipAuth;
}

/**
 * Get design image path for a page
 */
export function getDesignImagePath(pageConfig: PageConfig): string | null {
  if (!pageConfig.designImage) {
    return null;
  }
  return path.join(process.cwd(), 'design-images', pageConfig.designImage);
}

/**
 * Get screenshot paths for a page
 */
export function getScreenshotPaths(pageName: string) {
  const screenshotsDir = path.join(process.cwd(), 'screenshots');
  const reportsDir = path.join(process.cwd(), 'reports');

  return {
    actual: path.join(screenshotsDir, `${pageName}-actual.png`),
    diff: path.join(screenshotsDir, `${pageName}-diff.png`),
    comparison: path.join(screenshotsDir, `${pageName}-comparison.png`),
    report: path.join(reportsDir, `${pageName}-report.txt`),
  };
}
