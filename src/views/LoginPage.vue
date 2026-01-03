<template>
  <div class="login-container">
    <div class="login-form-container">
      <h1 class="form-title">极简待办</h1>
      
      <!-- 登录表单 -->
      <div v-if="isLogin" class="form-wrapper">
        <h2 class="section-title">登录</h2>
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="login-username">用户名</label>
            <input 
              id="login-username" 
              v-model="loginForm.username" 
              type="text" 
              placeholder="请输入注册的用户名"
              required
            />
          </div>
          <div class="form-group">
            <label for="login-password">密码</label>
            <div class="password-input">
              <input 
                id="login-password" 
                v-model="loginForm.password" 
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                required
              />
              <button 
                type="button" 
                class="toggle-password" 
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? '隐藏' : '显示' }}
              </button>
            </div>
          </div>
          <div v-if="loginError" class="error-message">{{ loginError }}</div>
          <button type="submit" class="primary-button login-button">登录</button>
        </form>
        <div class="form-switch">
          还没有账号？<a href="#" @click.prevent="isLogin = false">立即注册</a>
        </div>
      </div>
      
      <!-- 注册表单 -->
      <div v-else class="form-wrapper">
        <h2 class="section-title">注册</h2>
        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label for="register-username">用户名</label>
            <input 
              id="register-username" 
              v-model="registerForm.username" 
              type="text" 
              placeholder="3-16位用户名"
              required
            />
            <div v-if="registerForm.username && (registerForm.username.length < 3 || registerForm.username.length > 16)" class="validation-error">
              用户名长度应在3-16位之间
            </div>
          </div>
          <div class="form-group">
            <label for="register-password">密码</label>
            <input 
              id="register-password" 
              v-model="registerForm.password" 
              type="password"
              placeholder="6-20位密码"
              required
            />
            <div v-if="registerForm.password && (registerForm.password.length < 6 || registerForm.password.length > 20)" class="validation-error">
              密码长度应在6-20位之间
            </div>
          </div>
          <div class="form-group">
            <label for="confirm-password">确认密码</label>
            <input 
              id="confirm-password" 
              v-model="registerForm.confirmPassword" 
              type="password"
              placeholder="请再次输入密码"
              required
            />
            <div v-if="registerForm.confirmPassword && registerForm.confirmPassword !== registerForm.password" class="validation-error">
              两次输入的密码不一致
            </div>
          </div>
          <div class="form-group">
            <label for="nickname">昵称（可选）</label>
            <input 
              id="nickname" 
              v-model="registerForm.nickname" 
              type="text"
              placeholder="请输入昵称"
            />
          </div>
          <div v-if="registerError" class="error-message">{{ registerError }}</div>
          <button type="submit" class="primary-button register-button">注册</button>
        </form>
        <div class="form-switch">
          已有账号？<a href="#" @click.prevent="isLogin = true">立即登录</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../utils/api';

export default {
  name: 'LoginPage',
  data() {
    return {
      isLogin: true,
      showPassword: false,
      loginForm: {
        username: '',
        password: ''
      },
      registerForm: {
        username: '',
        password: '',
        confirmPassword: '',
        nickname: ''
      },
      loginError: '',
      registerError: ''
    };
  },
  methods: {
    async handleLogin() {
      this.loginError = '';
      try {
        const data = await api.post('/user/login', this.loginForm);
        // 保存token和用户信息
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({ username: data.username }));
        // 跳转首页
        this.$router.push('/todo/list');
      } catch (error) {
        this.loginError = error.message;
      }
    },
    async handleRegister() {
      this.registerError = '';
      
      // 表单验证
      if (this.registerForm.username.length < 3 || this.registerForm.username.length > 16) {
        this.registerError = '用户名长度应在3-16位之间';
        return;
      }
      
      if (this.registerForm.password.length < 6 || this.registerForm.password.length > 20) {
        this.registerError = '密码长度应在6-20位之间';
        return;
      }
      
      if (this.registerForm.confirmPassword !== this.registerForm.password) {
        this.registerError = '两次输入的密码不一致';
        return;
      }
      
      try {
        await api.post('/user/register', {
          username: this.registerForm.username,
          password: this.registerForm.password,
          nickname: this.registerForm.nickname
        });
        // 注册成功，切换到登录表单
        this.isLogin = true;
        this.loginError = '注册成功，请登录';
      } catch (error) {
        this.registerError = error.message;
      }
    }
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-form-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.form-title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 28px;
  font-weight: 600;
}

.section-title {
  text-align: center;
  color: #555;
  margin-bottom: 25px;
  font-size: 22px;
  font-weight: 500;
}

.form-wrapper {
  width: 100%;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #666;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.password-input {
  position: relative;
}

.toggle-password {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  font-size: 14px;
}

.error-message {
  color: #e74c3c;
  margin-bottom: 15px;
  text-align: center;
}

.validation-error {
  color: #e74c3c;
  font-size: 12px;
  margin-top: 5px;
}

.primary-button {
  width: 100%;
  padding: 14px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
}

.primary-button:hover {
  background: #5a6fd8;
}

.form-switch {
  text-align: center;
  margin-top: 20px;
  color: #666;
}

.form-switch a {
  color: #667eea;
  text-decoration: none;
}

.form-switch a:hover {
  text-decoration: underline;
}
</style>
