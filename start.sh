#!/bin/bash

echo "🚀 启动 Career Platform 项目..."

# 杀掉可能存在的旧进程
echo "📍 清理旧进程..."
lsof -ti:5001 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null

# 等待端口释放
sleep 1

# 启动后端
echo "🔧 启动后端服务 (端口 5001)..."
cd /Users/schrodingerspoilt/Trae_WorkSpace/career-platform/backend
npm start &
BACKEND_PID=$!

# 等待后端启动
sleep 3

# 启动前端
echo "🎨 启动前端服务 (端口 5173)..."
cd /Users/schrodingerspoilt/Trae_WorkSpace/career-platform/frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ 项目启动完成！"
echo "📱 前端地址: http://localhost:5173"
echo "🔌 后端地址: http://localhost:5001"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo "后端 PID: $BACKEND_PID"
echo "前端 PID: $FRONTEND_PID"

# 等待用户中断
trap "echo '🛑 停止服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT

wait
