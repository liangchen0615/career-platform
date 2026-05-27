#!/bin/bash

echo "🛑 停止 Career Platform 项目..."

# 停止后端
echo "📍 停止后端服务 (端口 5001)..."
lsof -ti:5001 | xargs kill -9 2>/dev/null

# 停止前端
echo "📍 停止前端服务 (端口 5173)..."
lsof -ti:5173 | xargs kill -9 2>/dev/null

sleep 1

echo "✅ 所有服务已停止"