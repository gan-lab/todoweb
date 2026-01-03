<template>
  <div class="personal-container">
    <!-- 顶部导航栏 -->
    <header class="top-nav">
      <div class="nav-left">
        <h1 class="app-title">极简待办</h1>
      </div>
      <div class="nav-right">
        <span class="username">{{ userInfo.username }}</span>
        <button class="nav-button active" @click="$router.push('/personal/info')">个人中心</button>
        <button class="nav-button logout" @click="handleLogout">退出登录</button>
      </div>
    </header>

    <!-- 主要内容区 -->
    <main class="main-content">
      <div class="personal-card">
        <div class="card-header">
          <h2>个人信息</h2>
          <button class="back-button" @click="$router.push('/todo/list')">返回首页</button>
        </div>
        <div class="card-body">
          <div class="info-section">
            <div class="info-item">
              <label class="info-label">用户ID</label>
              <span class="info-value">{{ userInfo.id }}</span>
            </div>
            <div class="info-item">
              <label class="info-label">用户名</label>
              <span class="info-value">{{ userInfo.username }}</span>
            </div>
            <div class="info-item">
              <label class="info-label">昵称</label>
              <div class="nickname-edit">
                <input 
                  v-if="editingNickname" 
                  v-model="nicknameInput" 
                  type="text" 
                  class="nickname-input"
                  @keyup.enter="saveNickname"
                  @blur="saveNickname"
                />
                <span v-else class="info-value" @click="startEditNickname">{{ userInfo.nickname || userInfo.username }}</span>
                <button v-if="!editingNickname" class="edit-icon" @click="startEditNickname">
                  ✎
                </button>
              </div>
            </div>
            <div class="info-item">
              <label class="info-label">注册时间</label>
              <span class="info-value">{{ formatDate(userInfo.create_time) }}</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 提示消息 -->
    <div class="toast" :class="{ show: showToast, success: toastType === 'success', error: toastType === 'error' }">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script>
import api from '../utils/api';
import { format } from 'date-fns';

export default {
  name: 'PersonalInfoPage',
  data() {
    return {
      userInfo: {},
      editingNickname: false,
      nicknameInput: '',
      showToast: false,
      toastMessage: '',
      toastType: 'success'
    };
  },
  mounted() {
    this.fetchUserInfo();
  },
  methods: {
    async fetchUserInfo() {
      try {
        // 调用后端获取用户信息的接口
        const user = await api.get('/user/info');
        this.userInfo = {
          id: user.id,
          username: user.username,
          nickname: user.nickname || user.username,
          create_time: user.create_time
        };
      } catch (error) {
        console.error('获取用户信息失败:', error);
        // 如果后端接口失败，从localStorage获取基本信息
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          this.userInfo = {
            id: 0,
            username: user.username,
            nickname: user.username,
            create_time: new Date().toISOString()
          };
        }
      }
    },
    startEditNickname() {
      this.editingNickname = true;
      this.nicknameInput = this.userInfo.nickname || this.userInfo.username;
      
      // 延迟聚焦，确保DOM已更新
      this.$nextTick(() => {
        const input = document.querySelector('.nickname-input');
        if (input) {
          input.focus();
        }
      });
    },
    async saveNickname() {
      if (this.nicknameInput.trim() === (this.userInfo.nickname || this.userInfo.username)) {
        this.editingNickname = false;
        return;
      }
      
      try {
        // 调用后端修改昵称接口
        await api.post('/user/update', {
          nickname: this.nicknameInput.trim()
        });
        
        // 更新本地信息
        this.userInfo.nickname = this.nicknameInput.trim();
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          user.nickname = this.nicknameInput.trim();
          localStorage.setItem('user', JSON.stringify(user));
        }
        
        this.editingNickname = false;
        this.showToastMessage('昵称修改成功', 'success');
      } catch (error) {
        this.showToastMessage('昵称修改失败', 'error');
        console.error('修改昵称失败:', error);
      }
    },
    handleLogout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.$router.push('/login');
    },
    showToastMessage(message, type = 'success') {
      this.toastMessage = message;
      this.toastType = type;
      this.showToast = true;
      
      // 3秒后自动关闭
      setTimeout(() => {
        this.showToast = false;
      }, 3000);
    },
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return format(date, 'yyyy-MM-dd HH:mm:ss');
    }
  }
};
</script>

<style scoped>
.personal-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

/* 顶部导航栏 */
.top-nav {
  width: 100%;
  height: 60px;
  background-color: #667eea;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.app-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.username {
  font-weight: 500;
}

.nav-button {
  background-color: transparent;
  color: white;
  border: 1px solid white;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.nav-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-button.active {
  background-color: rgba(255, 255, 255, 0.2);
}

.nav-button.logout {
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.nav-button.logout:hover {
  background-color: #ff6b6b;
  color: white;
}

/* 主要内容区 */
.main-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px;
}

.personal-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 600px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  border-bottom: 1px solid #eee;
}

.card-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.back-button {
  background-color: #667eea;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.back-button:hover {
  background-color: #5a6fd8;
}

.card-body {
  padding: 30px;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.info-label {
  width: 100px;
  font-weight: 600;
  color: #666;
  font-size: 16px;
}

.info-value {
  flex: 1;
  font-size: 16px;
  color: #333;
  padding: 8px 0;
}

/* 昵称编辑 */
.nickname-edit {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.nickname-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #667eea;
  border-radius: 4px;
  font-size: 16px;
}

.edit-icon {
  background-color: transparent;
  border: none;
  color: #667eea;
  font-size: 14px;
  cursor: pointer;
  padding: 4px;
  opacity: 0.6;
  transition: opacity 0.3s;
}

.edit-icon:hover {
  opacity: 1;
}

/* 提示消息 */
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 24px;
  border-radius: 4px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  opacity: 0;
  transform: translateY(-20px);
  transition: all 0.3s;
  z-index: 2000;
}

.toast.show {
  opacity: 1;
  transform: translateY(0);
}

.toast.success {
  background-color: #5cb85c;
}

.toast.error {
  background-color: #d9534f;
}
</style>