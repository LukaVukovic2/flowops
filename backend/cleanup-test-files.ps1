# Cleanup script to remove test files created during debugging

Write-Host "🧹 Cleaning up test files..." -ForegroundColor Cyan

$testFiles = @(
    "check-constraints.js",
    "fix-priority-masculine.js",
    "fix-status-to-masculine.js",
    "test-database-values.js",
    "quick-test-ticket.js",
    "final-test.js"
)

foreach ($file in $testFiles) {
    $path = Join-Path $PSScriptRoot $file
    if (Test-Path $path) {
        Remove-Item $path
        Write-Host "  ✓ Removed $file" -ForegroundColor Green
    }
}

Write-Host "`n✅ Cleanup complete!" -ForegroundColor Green
