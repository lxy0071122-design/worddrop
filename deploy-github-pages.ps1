# WordDrop GitHub Pages 一键部署脚本
# 在 PowerShell 中执行: ./deploy-github-pages.ps1

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=== WordDrop · 词落 GitHub Pages 部署 ===" -ForegroundColor Cyan
Write-Host ""

# 1. 获取仓库信息
$repoName = "worddrop"
$repoAnswer = Read-Host "请输入 GitHub 仓库名 (默认: worddrop)"
if ($repoAnswer.Trim()) { $repoName = $repoAnswer.Trim() }

# 2. 检查 gh CLI 登录
Write-Host ""
Write-Host "[1/5] 检查 GitHub 登录状态..." -ForegroundColor Yellow
$ghStatus = gh auth status 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "需要先登录 GitHub" -ForegroundColor Red
    gh auth login --hostname github.com --git-protocol https --web
    if ($LASTEXITCODE -ne 0) {
        Write-Host "登录失败，退出" -ForegroundColor Red
        exit 1
    }
}
Write-Host "  ✓ 已登录" -ForegroundColor Green

# 3. 获取用户名
$user = (gh api user --jq '.login')
Write-Host "  ✓ GitHub 用户: $user" -ForegroundColor Green

# 4. 初始化 Git 仓库
Write-Host ""
Write-Host "[2/5] 初始化 Git 仓库..." -ForegroundColor Yellow
Set-Location $PSScriptRoot

# 清理之前的部署文件
if (Test-Path ".git") {
    Write-Host "  - 发现已有 .git，重置..."
    Remove-Item -Recurse -Force .git
}

git init
git config user.email "worddrop@users.noreply.github.com"
git config user.name $user

# 5. 创建远程仓库
Write-Host ""
Write-Host "[3/5] 创建 GitHub 仓库: $repoName ..." -ForegroundColor Yellow
$existing = gh repo view "$user/$repoName" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  - 仓库已存在，使用现有仓库" -ForegroundColor Gray
} else {
    gh repo create $repoName --public --description "WordDrop 词落 - 用游戏的方式高效记单词" --source . --push
    if ($LASTEXITCODE -ne 0) {
        Write-Host "创建仓库失败，尝试手动推送..." -ForegroundColor Yellow
        git remote add origin "https://github.com/$user/$repoName.git"
        git branch -M main
    }
}

# 6. 添加文件并推送
Write-Host ""
Write-Host "[4/5] 推送到 GitHub..." -ForegroundColor Yellow
git add .
git commit -m "WordDrop 词落 - 静态部署" 2>&1 | Out-Null
git branch -M main

# 确保 remote 存在
git remote remove origin 2>$null
git remote add origin "https://github.com/$user/$repoName.git"

git push -u origin main --force
if ($LASTEXITCODE -ne 0) {
    Write-Host "推送失败" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ 推送成功" -ForegroundColor Green

# 7. 启用 GitHub Pages
Write-Host ""
Write-Host "[5/5] 启用 GitHub Pages (main 分支 / 根目录)..." -ForegroundColor Yellow
try {
    gh api --method PUT "/repos/$user/$repoName/pages" -f build_type=workflow -f source.branch=main -f source.path=/ 2>&1 | Out-Null
} catch {
    try {
        gh api --method PUT "/repos/$user/$repoName/pages" -f build_type=legacy -f source.branch=main -f source.path=/ 2>&1 | Out-Null
    } catch {
        Write-Host "  (部分账户需在网页端手动开启 Pages，见下方说明)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  🎉 部署完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "GitHub 仓库: https://github.com/$user/$repoName"
Write-Host "Pages 地址:  https://$user.github.io/$repoName/"
Write-Host ""
Write-Host "注意: GitHub Pages 首次开启后可能需要 1-2 分钟生效" -ForegroundColor Yellow
Write-Host "如果 Pages 未自动开启，请访问:" -ForegroundColor Yellow
Write-Host "  https://github.com/$user/$repoName/settings/pages" -ForegroundColor Cyan
Write-Host "  Source 选择: Deploy from a branch → main → /root" -ForegroundColor Cyan
Write-Host ""
