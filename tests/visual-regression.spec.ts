/**
 * Dynamic Visual Regression Testing
 * Tests all pages configured in test.config.json
 */

import { test } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { loadTestConfig, getCurrentEnvironment } from '../config/config-loader';
import { navigateToPage, getDesignImagePath, getScreenshotPaths } from '../core/navigation/page-navigator';
import { compareImages, generateSideBySideComparison } from '../core/comparison/image-compare';
import {
  analyzeDiffRegions,
  generateIssues,
  generateTextualReport,
  saveReport,
} from '../core/comparison/report-generator';

// Load configuration
const config = loadTestConfig();
const environment = getCurrentEnvironment(config);

console.log(`\n🧪 Running tests for: ${config.project.name}`);
console.log(`📍 Environment: ${environment.name} (${environment.config.baseUrl})\n`);

// Generate tests for each configured page
config.pages.forEach((pageConfig) => {
  test(`Visual regression: ${pageConfig.name}`, async ({ page }) => {
    console.log(`\n${'═'.repeat(80)}`);
    console.log(`📄 Testing Page: ${pageConfig.name.toUpperCase()}`);
    console.log(`${'─'.repeat(80)}\n`);

    // Navigate to page
    await navigateToPage(page, pageConfig, environment.config.baseUrl);

    // Get paths
    const paths = getScreenshotPaths(pageConfig.name);
    const designImagePath = getDesignImagePath(pageConfig);

    // Check if design image exists
    if (!designImagePath || !fs.existsSync(designImagePath)) {
      console.log(`⚠️  Design image not found: ${designImagePath || 'not configured'}`);
      console.log(`   Skipping visual comparison for ${pageConfig.name}\n`);
      return;
    }

    // Take screenshot
    console.log('📸 Taking screenshot...');
    await page.screenshot({ path: paths.actual, fullPage: false });
    console.log(`   ✓ Screenshot saved: ${paths.actual}`);

    // Compare with design
    console.log('\n🔍 Comparing with design...');
    const result = await compareImages(
      paths.actual,
      designImagePath,
      paths.diff,
      {
        threshold: config.testing.threshold,
        pixelmatchThreshold: config.testing.pixelmatchThreshold,
      }
    );

    // Generate side-by-side comparison
    generateSideBySideComparison(paths.actual, designImagePath, paths.comparison);

    // Generate analysis and report
    const analysis = analyzeDiffRegions(paths.actual, designImagePath, paths.diff);
    const issues = generateIssues(analysis);
    const report = generateTextualReport(
      `${pageConfig.name} Page`,
      result.mismatchedPixels,
      result.totalPixels,
      result.diffPercentage,
      result.passed,
      analysis,
      issues,
      {
        actual: paths.actual,
        expected: designImagePath,
        diff: paths.diff,
        comparison: paths.comparison,
      }
    );

    // Save report
    saveReport(paths.report, report);

    // Log results
    console.log(`\n📊 Results:`);
    console.log(`   Difference: ${result.diffPercentage.toFixed(2)}%`);
    console.log(`   Threshold: ${(config.testing.threshold * 100).toFixed(2)}%`);
    console.log(`   Status: ${result.passed ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`\n📁 Output files:`);
    console.log(`   Actual: ${paths.actual}`);
    console.log(`   Diff: ${paths.diff}`);
    console.log(`   Comparison: ${paths.comparison}`);
    console.log(`   Report: ${paths.report}\n`);

    // Assert based on threshold
    if (!result.passed) {
      throw new Error(
        `Visual regression test failed: ${result.diffPercentage.toFixed(2)}% difference ` +
        `exceeds threshold of ${(config.testing.threshold * 100).toFixed(2)}%`
      );
    }
  });
});

// Add summary test
test.afterAll(async () => {
  console.log(`\n${'═'.repeat(80)}`);
  console.log(`✅ Visual Regression Testing Complete`);
  console.log(`${'═'.repeat(80)}\n`);
  console.log(`📊 Summary:`);
  console.log(`   Project: ${config.project.name}`);
  console.log(`   Environment: ${environment.name}`);
  console.log(`   Pages tested: ${config.pages.length}`);
  console.log(`   Screenshots saved to: screenshots/`);
  console.log(`   Reports saved to: reports/\n`);
});
