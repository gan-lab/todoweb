<template>
  <div class="todo-container">
    <!-- 顶部导航栏 -->
    <header class="top-nav">
      <div class="nav-left">
        <h1 class="app-title">极简待办</h1>
      </div>
      <div class="nav-right">
        <span class="username">{{ user.username }}</span>
        <button class="nav-button" @click="$router.push('/personal/info')">个人中心</button>
        <button class="nav-button logout" @click="handleLogout">退出登录</button>
      </div>
    </header>

    <!-- 主要内容区 -->
    <main class="main-content">
      <!-- 左侧筛选栏 -->
      <aside class="sidebar">
        <!-- 分类筛选 -->
        <div class="filter-section">
          <h3 class="filter-title">分类筛选</h3>
          <div class="category-filter">
            <label class="category-label">
              <input type="checkbox" v-model="filters.category" value="work" />
              <span class="category-text">工作</span>
            </label>
            <label class="category-label">
              <input type="checkbox" v-model="filters.category" value="life" />
              <span class="category-text">生活</span>
            </label>
            <label class="category-label">
              <input type="checkbox" v-model="filters.category" value="study" />
              <span class="category-text">学习</span>
            </label>
            <label class="category-label">
              <input type="checkbox" v-model="filters.category" value="general" />
              <span class="category-text">通用</span>
            </label>
          </div>
        </div>

        <!-- 优先级筛选 -->
        <div class="filter-section">
          <h3 class="filter-title">优先级筛选</h3>
          <div class="priority-filter">
            <label class="priority-label">
              <input type="radio" v-model="filters.priority" value="" />
              <span class="priority-text">全部</span>
            </label>
            <label class="priority-label">
              <input type="radio" v-model="filters.priority" value="high" />
              <span class="priority-text priority-high">高</span>
            </label>
            <label class="priority-label">
              <input type="radio" v-model="filters.priority" value="medium" />
              <span class="priority-text priority-medium">中</span>
            </label>
            <label class="priority-label">
              <input type="radio" v-model="filters.priority" value="low" />
              <span class="priority-text priority-low">低</span>
            </label>
          </div>
        </div>

        <!-- 状态筛选 -->
        <div class="filter-section">
          <h3 class="filter-title">状态筛选</h3>
          <div class="status-filter">
            <label class="status-label">
              <input type="radio" v-model="filters.status" value="" />
              <span class="status-text">全部</span>
            </label>
            <label class="status-label">
              <input type="radio" v-model="filters.status" value="pending" />
              <span class="status-text">未完成</span>
            </label>
            <label class="status-label">
              <input type="radio" v-model="filters.status" value="finished" />
              <span class="status-text">已完成</span>
            </label>
          </div>
        </div>

        <!-- 待办统计卡片 -->
        <div class="stats-card">
          <h3 class="stats-title">待办统计</h3>
          <div class="stats-content">
            <div class="stat-item">
              <span class="stat-label">总待办</span>
              <span class="stat-value">{{ computedStatistics.totalCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">未完成</span>
              <span class="stat-value pending">{{ computedStatistics.unfinishedCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">已完成</span>
              <span class="stat-value finished">{{ computedStatistics.finishedCount }}</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- 主内容区 -->
      <section class="content-area">
        <!-- 视图切换和筛选 -->
        <div class="view-controls">
          <div class="view-switch">
            <button class="view-button" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'">
              列表视图
            </button>
            <button class="view-button" :class="{ active: viewMode === 'card' }" @click="viewMode = 'card'">
              卡片视图
            </button>
            <button class="view-button" :class="{ active: viewMode === 'calendar' }" @click="viewMode = 'calendar'">
              日历视图
            </button>
          </div>
          <div class="time-filter" v-if="viewMode !== 'calendar'">
            <select v-model="filters.timeRange" class="time-select">
              <option value="">全部时间</option>
              <option value="7">近7天</option>
              <option value="30">近30天</option>
            </select>
          </div>
        </div>

        <!-- 待办列表 -->
        <div class="todo-list" v-if="!loading">
          <!-- 列表视图 -->
          <table class="todo-table" v-if="viewMode === 'list'">
            <thead>
              <tr>
                <th width="50">完成</th>
                <th>优先级</th>
                <th>标题</th>
                <th>分类</th>
                <th>截止时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="todo in paginatedTodos" :key="todo.id" class="todo-item" :class="{ 'todo-finished': todo.status === 'finished' }">
                <td>
                  <input 
                    type="checkbox" 
                    :checked="todo.status === 'finished'" 
                    @change="toggleTodoStatus(todo)"
                    class="todo-checkbox"
                  />
                </td>
                <td>
                  <span class="priority-tag" :class="`priority-${todo.priority}`">{{ getPriorityText(todo.priority) }}</span>
                </td>
                <td class="todo-title" :class="{ 'completed-text': todo.status === 'finished' }">
                  {{ todo.title }}
                </td>
                <td>
                  <span class="category-tag">{{ getCategoryText(todo.category) }}</span>
                </td>
                <td class="deadline">{{ formatDate(todo.deadline) }}</td>
                <td>
                  <span class="status-tag" :class="todo.status">{{ getStatusText(todo.status) }}</span>
                </td>
                <td class="actions">
                  <button class="action-button edit" @click="editTodo(todo)">
                    编辑
                  </button>
                  <button class="action-button delete" @click="confirmDelete(todo.id)">
                    删除
                  </button>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- 卡片视图 -->
          <div class="todo-cards" v-else-if="viewMode === 'card'">
            <div v-for="todo in paginatedTodos" :key="todo.id" class="todo-card" :class="{ 'todo-finished': todo.status === 'finished' }">
              <div class="card-header">
                <div class="card-header-left">
                  <input 
                    type="checkbox" 
                    :checked="todo.status === 'finished'" 
                    @change="toggleTodoStatus(todo)"
                    class="todo-checkbox"
                  />
                  <span class="priority-tag" :class="`priority-${todo.priority}`">{{ getPriorityText(todo.priority) }}</span>
                </div>
                <span class="category-tag">{{ getCategoryText(todo.category) }}</span>
              </div>
              <div class="card-title" :class="{ 'completed-text': todo.status === 'finished' }">
                {{ todo.title }}
              </div>
              <div class="card-description" v-if="todo.description">
                {{ todo.description }}
              </div>
              <div class="card-deadline">
                <span class="deadline-label">截止时间：</span>
                <span class="deadline-value">{{ formatDate(todo.deadline) }}</span>
              </div>
              <div class="card-status">
                <span class="status-tag" :class="todo.status">{{ getStatusText(todo.status) }}</span>
              </div>
              <div class="card-actions">
                <button class="action-button edit" @click="editTodo(todo)">
                  编辑
                </button>
                <button class="action-button delete" @click="confirmDelete(todo.id)">
                  删除
                </button>
              </div>
            </div>
          </div>

          <!-- 日历视图 -->
          <div class="calendar-view" v-else-if="viewMode === 'calendar'">
            <!-- 日历头部：月份切换 -->
            <div class="calendar-header">
              <button class="month-nav-btn" @click="previousMonth">‹</button>
              <h3 class="current-month">{{ currentMonthYear }}</h3>
              <button class="month-nav-btn" @click="nextMonth">›</button>
            </div>

            <!-- 星期标题 -->
            <div class="calendar-weekdays">
              <div class="weekday">日</div>
              <div class="weekday">一</div>
              <div class="weekday">二</div>
              <div class="weekday">三</div>
              <div class="weekday">四</div>
              <div class="weekday">五</div>
              <div class="weekday">六</div>
            </div>

            <!-- 日历日期 -->
            <div class="calendar-days">
              <div 
                v-for="day in calendarDays" 
                :key="day.key"
                class="calendar-day"
                :class="{
                  'other-month': !day.isCurrentMonth,
                  'today': day.isToday,
                  'has-todos': day.todoCount > 0
                }"
                :style="day.todoCount > 0 ? getDayStyle(day.todoCount) : {}"
                @click="day.isCurrentMonth && showDayTodos(day)"
              >
                <div class="day-number">{{ day.date }}</div>
                <div class="day-todo-count" v-if="day.todoCount > 0">
                  {{ day.todoCount }}个待办
                </div>
              </div>
            </div>

            <!-- 日历图例 -->
            <div class="calendar-legend">
              <div class="legend-item">
                <span class="legend-color" style="background-color: #e6f3ff;"></span>
                <span>1-2个待办</span>
              </div>
              <div class="legend-item">
                <span class="legend-color" style="background-color: #99d6ff;"></span>
                <span>3-4个待办</span>
              </div>
              <div class="legend-item">
                <span class="legend-color" style="background-color: #4db8ff;"></span>
                <span>5+个待办</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div class="loading" v-if="loading">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <!-- 空状态 -->
        <div class="empty-state" v-if="!loading && todos.length === 0">
          <div class="empty-icon">📝</div>
          <p>暂无待办事项，点击右下角按钮新增</p>
        </div>

        <!-- 分页 -->
        <div class="pagination" v-if="todos.length > 0">
          <button 
            class="page-button" 
            :disabled="currentPage === 1" 
            @click="currentPage--"
          >
            上一页
          </button>
          <span class="page-info">
            第 {{ currentPage }} / {{ totalPages }} 页
          </span>
          <button 
            class="page-button" 
            :disabled="currentPage === totalPages" 
            @click="currentPage++"
          >
            下一页
          </button>
          <select v-model="pageSize" class="page-size">
            <option value="10">10条/页</option>
            <option value="20">20条/页</option>
            <option value="50">50条/页</option>
          </select>
        </div>
      </section>
    </main>

    <!-- 新增待办按钮 -->
    <button class="add-todo-btn" @click="openAddModal">
      + 新增待办
    </button>

    <!-- 新增/编辑弹窗 -->
    <div class="modal-overlay" v-if="showModal" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingTodo ? '编辑待办' : '新增待办' }}</h2>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveTodo">
            <div class="form-group">
              <label for="title">待办标题 *</label>
              <input 
                id="title" 
                v-model="todoForm.title" 
                type="text" 
                placeholder="1-50字" 
                required
                maxlength="50"
              />
              <div v-if="todoForm.title && todoForm.title.length > 50" class="validation-error">
                标题不能超过50字
              </div>
            </div>
            
            <div class="form-group">
              <label for="description">待办描述</label>
              <textarea 
                id="description" 
                v-model="todoForm.description" 
                placeholder="请输入描述"
                rows="4"
              ></textarea>
            </div>
            
            <div class="form-group">
              <label for="category">分类</label>
              <select id="category" v-model="todoForm.category">
                <option value="work">工作</option>
                <option value="life">生活</option>
                <option value="study">学习</option>
                <option value="general">通用</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>优先级</label>
              <div class="priority-options">
                <label class="priority-option">
                  <input type="radio" v-model="todoForm.priority" value="high" />
                  <span>高</span>
                </label>
                <label class="priority-option">
                  <input type="radio" v-model="todoForm.priority" value="medium" />
                  <span>中</span>
                </label>
                <label class="priority-option">
                  <input type="radio" v-model="todoForm.priority" value="low" />
                  <span>低</span>
                </label>
              </div>
            </div>
            
            <div class="form-group">
              <label for="deadline">截止时间 *</label>
              <input 
                id="deadline" 
                v-model="todoForm.deadline" 
                type="datetime-local" 
                required
              />
            </div>
            
            <div class="form-actions">
              <button type="button" class="cancel-btn" @click="closeModal">取消</button>
              <button type="submit" class="submit-btn">{{ editingTodo ? '确认修改' : '确认新增' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- 删除确认弹窗 -->
    <div class="modal-overlay" v-if="showDeleteModal" @click="showDeleteModal = false">
      <div class="modal-content delete-modal" @click.stop>
        <div class="modal-header">
          <h2>确认删除</h2>
          <button class="close-btn" @click="showDeleteModal = false">×</button>
        </div>
        <div class="modal-body">
          <p>确定删除该待办？删除后不可恢复</p>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showDeleteModal = false">取消</button>
          <button class="delete-btn" @click="deleteTodo">删除</button>
        </div>
      </div>
    </div>

    <!-- 提示消息 -->
    <div class="toast" :class="{ show: showToast, success: toastType === 'success', error: toastType === 'error' }">
      {{ toastMessage }}
    </div>

    <!-- 日历待办详情弹窗 -->
    <div class="modal-overlay" v-if="showDayTodosModal" @click="showDayTodosModal = false">
      <div class="modal-content day-todos-modal" @click.stop>
        <div class="modal-header">
          <h2>{{ selectedDayDate }} 的待办</h2>
          <button class="close-btn" @click="showDayTodosModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="day-todos-list">
            <div 
              v-for="todo in selectedDayTodos" 
              :key="todo.id" 
              class="day-todo-item"
              :class="{ 'completed': todo.status === 'finished' }"
            >
              <div class="todo-item-header">
                <span class="priority-tag" :class="`priority-${todo.priority}`">
                  {{ getPriorityText(todo.priority) }}
                </span>
                <span class="status-tag" :class="todo.status">
                  {{ getStatusText(todo.status) }}
                </span>
              </div>
              <div class="todo-item-title" :class="{ 'completed-text': todo.status === 'finished' }">
                {{ todo.title }}
              </div>
              <div class="todo-item-description" v-if="todo.description">
                {{ todo.description }}
              </div>
              <div class="todo-item-footer">
                <span class="category-tag">{{ getCategoryText(todo.category) }}</span>
                <span class="deadline-time">{{ formatDate(todo.deadline) }}</span>
              </div>
            </div>
          </div>
          <div class="day-todos-empty" v-if="selectedDayTodos.length === 0">
            该日期暂无待办事项
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../utils/api';
import { format } from 'date-fns';

export default {
  name: 'TodoListPage',
  data() {
    return {
      user: {},
      todos: [],
      loading: false,
      viewMode: 'list',
      filters: {
        category: [],
        priority: '',
        status: '',
        timeRange: ''
      },
      currentPage: 1,
      pageSize: 10,
      showAddModal: false,
      showEditModal: false,
      showModal: false,
      editingTodo: null,
      todoForm: {
        title: '',
        description: '',
        category: 'general',
        priority: 'medium',
        deadline: ''
      },
      showDeleteModal: false,
      todoIdToDelete: null,
      showToast: false,
      toastMessage: '',
      toastType: 'success',
      statistics: {
        totalCount: 0,
        unfinishedCount: 0,
        finishedCount: 0
      },
      // 日历视图相关
      currentCalendarDate: new Date(),
      showDayTodosModal: false,
      selectedDayDate: '',
      selectedDayTodos: []
    };
  },
  computed: {
    paginatedTodos() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + parseInt(this.pageSize);
      return this.todos.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.todos.length / this.pageSize);
    },
    // 基于当前待办列表实时计算统计数据
    computedStatistics() {
      const totalCount = this.todos.length;
      const finishedCount = this.todos.filter(t => t.status === 'finished').length;
      const unfinishedCount = this.todos.filter(t => t.status === 'pending').length;
      
      return {
        totalCount,
        finishedCount,
        unfinishedCount
      };
    },
    // 当前月份和年份显示
    currentMonthYear() {
      const year = this.currentCalendarDate.getFullYear();
      const month = this.currentCalendarDate.getMonth() + 1;
      return `${year}年${month}月`;
    },
    // 生成日历日期数组
    calendarDays() {
      const year = this.currentCalendarDate.getFullYear();
      const month = this.currentCalendarDate.getMonth();
      
      // 获取本月第一天和最后一天
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      // 获取本月第一天是星期几 (0=周日, 1=周一...)
      const firstDayWeek = firstDay.getDay();
      
      // 计算需要显示的日期数组
      const days = [];
      
      // 添加上月的日期（填充第一周）
      for (let i = firstDayWeek - 1; i >= 0; i--) {
        const date = new Date(year, month, -i);
        days.push(this.createDayObject(date, false));
      }
      
      // 添加本月的日期
      for (let i = 1; i <= lastDay.getDate(); i++) {
        const date = new Date(year, month, i);
        days.push(this.createDayObject(date, true));
      }
      
      // 添加下月的日期（填充最后一周）
      const remainingDays = 42 - days.length; // 6周 * 7天 = 42天
      for (let i = 1; i <= remainingDays; i++) {
        const date = new Date(year, month + 1, i);
        days.push(this.createDayObject(date, false));
      }
      
      return days;
    }
  },
  mounted() {
    this.initPage();
  },
  watch: {
    filters: {
      deep: true,
      handler() {
        this.currentPage = 1;
        this.fetchTodos();
      }
    },
    pageSize() {
      this.currentPage = 1;
    }
  },
  methods: {
    async initPage() {
      // 获取用户信息
      const userStr = localStorage.getItem('user');
      if (userStr) {
        this.user = JSON.parse(userStr);
      }
      // 获取待办列表
      await this.fetchTodos();
    },
    async fetchTodos() {
      this.loading = true;
      try {
        const params = {};
        
        // 构建查询参数
        if (this.filters.priority) {
          params.priority = this.filters.priority;
        }
        if (this.filters.status) {
          params.status = this.filters.status;
        }
        if (this.filters.category && this.filters.category.length > 0) {
          params.category = this.filters.category.join(',');
        }
        if (this.filters.timeRange) {
          const days = parseInt(this.filters.timeRange);
          const endDate = new Date();
          const startDate = new Date();
          startDate.setDate(endDate.getDate() - days);
          params.startDate = this.formatDateForApi(startDate);
          params.endDate = this.formatDateForApi(endDate);
        }
        
        const response = await api.get('/todo/list', { params });
        this.todos = response;
      } catch (error) {
        this.showToastMessage('获取待办列表失败', 'error');
        console.error('获取待办列表失败:', error);
      } finally {
        this.loading = false;
      }
    },
    async fetchStatistics() {
      try {
        const response = await api.get('/todo/statistics', { params: { type: 'week' } });
        this.statistics.totalCount = response.finishedCount + response.unfinishedCount + (response.expiredCount || 0);
        this.statistics.finishedCount = response.finishedCount;
        this.statistics.unfinishedCount = response.unfinishedCount + (response.expiredCount || 0);
      } catch (error) {
        console.error('获取统计数据失败:', error);
      }
    },
    async saveTodo() {
      try {
        // 转换截止时间格式
        const formattedDeadline = this.formatDateTimeForApi(this.todoForm.deadline);
        
        if (this.editingTodo) {
          // 编辑待办
          await api.post('/todo/update', {
            id: this.editingTodo.id,
            title: this.todoForm.title,
            description: this.todoForm.description,
            category: this.todoForm.category,
            priority: this.todoForm.priority,
            deadline: formattedDeadline,
            status: this.editingTodo.status
          });
          this.showToastMessage('修改成功', 'success');
        } else {
          // 新增待办
          await api.post('/todo/create', {
            title: this.todoForm.title,
            description: this.todoForm.description,
            category: this.todoForm.category,
            priority: this.todoForm.priority,
            deadline: formattedDeadline
          });
          this.showToastMessage('新增成功', 'success');
        }
        
        // 刷新数据
        await this.fetchTodos();
        
        // 关闭弹窗
        this.closeModal();
      } catch (error) {
        this.showToastMessage(this.editingTodo ? '修改失败' : '新增失败', 'error');
        console.error('保存待办失败:', error);
      }
    },
    editTodo(todo) {
      this.editingTodo = todo;
      this.todoForm = {
        title: todo.title,
        description: todo.description || '',
        category: todo.category,
        priority: todo.priority,
        deadline: this.formatDateForInput(todo.deadline)
      };
      this.showModal = true;
    },
    confirmDelete(todoId) {
      this.todoIdToDelete = todoId;
      this.showDeleteModal = true;
    },
    async deleteTodo() {
      try {
        await api.post('/todo/delete', { ids: [this.todoIdToDelete] });
        this.showToastMessage('删除成功', 'success');
        
        // 刷新数据
        await this.fetchTodos();
      } catch (error) {
        this.showToastMessage('删除失败', 'error');
        console.error('删除待办失败:', error);
      } finally {
        this.showDeleteModal = false;
      }
    },
    async toggleTodoStatus(todo) {
      try {
        const newStatus = todo.status === 'finished' ? 'pending' : 'finished';
        
        await api.post('/todo/update', {
          id: todo.id,
          status: newStatus
        });
        
        // 更新本地状态
        todo.status = newStatus;
        
        this.showToastMessage(
          newStatus === 'finished' ? '已标记为完成' : '已取消完成', 
          'success'
        );
      } catch (error) {
        this.showToastMessage('操作失败', 'error');
        console.error('切换待办状态失败:', error);
      }
    },
    handleLogout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.$router.push('/login');
    },
    openAddModal() {
      this.editingTodo = null;
      this.todoForm = {
        title: '',
        description: '',
        category: 'general',
        priority: 'medium',
        deadline: ''
      };
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
      this.editingTodo = null;
      this.todoForm = {
        title: '',
        description: '',
        category: 'general',
        priority: 'medium',
        deadline: ''
      };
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
    getPriorityText(priority) {
      const priorityMap = {
        high: '高',
        medium: '中',
        low: '低'
      };
      return priorityMap[priority] || priority;
    },
    getCategoryText(category) {
      const categoryMap = {
        work: '工作',
        life: '生活',
        study: '学习',
        general: '通用'
      };
      return categoryMap[category] || category;
    },
    getStatusText(status) {
      const statusMap = {
        pending: '未完成',
        finished: '已完成',
        expired: '已过期'
      };
      return statusMap[status] || status;
    },
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return format(date, 'yyyy-MM-dd HH:mm');
    },
    formatDateForInput(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return format(date, "yyyy-MM-dd'T'HH:mm");
    },
    formatDateTimeForApi(dateTimeString) {
      if (!dateTimeString) return '';
      const date = new Date(dateTimeString);
      return format(date, 'yyyy-MM-dd HH:mm:ss');
    },
    formatDateForApi(date) {
      return format(date, 'yyyy-MM-dd');
    },
    // 日历视图相关方法
    createDayObject(date, isCurrentMonth) {
      const dateStr = format(date, 'yyyy-MM-dd');
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // 统计该日期的待办数量
      const todoCount = this.todos.filter(todo => {
        const todoDate = format(new Date(todo.deadline), 'yyyy-MM-dd');
        return todoDate === dateStr;
      }).length;
      
      return {
        key: dateStr,
        date: date.getDate(),
        fullDate: dateStr,
        isCurrentMonth,
        isToday: dateStr === today,
        todoCount
      };
    },
    // 根据待办数量返回颜色样式
    getDayStyle(count) {
      let backgroundColor = '#e6f3ff'; // 默认浅蓝色
      
      if (count >= 5) {
        backgroundColor = '#4db8ff'; // 深蓝色
      } else if (count >= 3) {
        backgroundColor = '#99d6ff'; // 中蓝色
      }
      
      return {
        backgroundColor,
        fontWeight: 'bold'
      };
    },
    // 上一月
    previousMonth() {
      const newDate = new Date(this.currentCalendarDate);
      newDate.setMonth(newDate.getMonth() - 1);
      this.currentCalendarDate = newDate;
    },
    // 下一月
    nextMonth() {
      const newDate = new Date(this.currentCalendarDate);
      newDate.setMonth(newDate.getMonth() + 1);
      this.currentCalendarDate = newDate;
    },
    // 显示某一天的待办列表
    showDayTodos(day) {
      if (day.todoCount === 0) return;
      
      const dayTodos = this.todos.filter(todo => {
        const todoDate = format(new Date(todo.deadline), 'yyyy-MM-dd');
        return todoDate === day.fullDate;
      });
      
      if (dayTodos.length > 0) {
        this.selectedDayDate = day.fullDate;
        this.selectedDayTodos = dayTodos;
        this.showDayTodosModal = true;
      }
    }
  }
};
</script>

<style scoped>
.todo-container {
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
  display: flex;
  flex: 1;
  height: calc(100vh - 60px);
}

/* 左侧筛选栏 */
.sidebar {
  width: 240px;
  background-color: white;
  padding: 20px;
  box-shadow: 1px 0 3px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
}

.filter-section {
  margin-bottom: 25px;
}

.filter-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #333;
}

.category-filter {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.category-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.priority-filter, .status-filter {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.priority-label, .status-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

/* 统计卡片 */
.stats-card {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 15px;
  margin-top: 30px;
}

.stats-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #333;
}

.stats-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
}

.stat-value.pending {
  color: #f0ad4e;
}

.stat-value.finished {
  color: #5cb85c;
}

/* 主内容区 */
.content-area {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 视图控制 */
.view-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.view-switch {
  display: flex;
  gap: 10px;
}

.view-button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.view-button.active {
  background-color: #667eea;
  color: white;
  border-color: #667eea;
}

.time-select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

/* 待办列表 */
.todo-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.todo-table th,
.todo-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.todo-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.todo-item:hover {
  background-color: #f8f9fa;
}

/* 已完成的待办样式 */
.todo-item.todo-finished {
  opacity: 0.7;
}

/* 复选框样式 */
.todo-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #5cb85c;
}

/* 已完成文本样式（删除线） */
.completed-text {
  text-decoration: line-through;
  color: #999;
}

/* 优先级标签 */
.priority-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  color: white;
}

.priority-high {
  background-color: #ff6b6b;
}

.priority-medium {
  background-color: #f0ad4e;
}

.priority-low {
  background-color: #5cb85c;
}

/* 分类标签 */
.category-tag {
  padding: 4px 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  font-size: 12px;
  color: #495057;
}

/* 状态标签 */
.status-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-tag.pending {
  background-color: #e7f3ff;
  color: #0066cc;
}

.status-tag.finished {
  background-color: #d4edda;
  color: #155724;
}

.status-tag.expired {
  background-color: #f8d7da;
  color: #721c24;
}

/* 操作按钮 */
.actions {
  display: flex;
  gap: 8px;
}

.action-button {
  padding: 4px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.3s;
}

.action-button.edit {
  background-color: #667eea;
  color: white;
}

.action-button.delete {
  background-color: #ff6b6b;
  color: white;
}

/* 卡片视图 */
.todo-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.todo-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.todo-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 卡片已完成样式 */
.todo-card.todo-finished {
  opacity: 0.7;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
}

.card-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  line-height: 1.5;
}

.card-deadline {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
}

.deadline-label {
  font-weight: 500;
}

.card-status {
  margin-bottom: 15px;
}

.card-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 30px;
}

.page-button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.page-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.page-size {
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

/* 新增按钮 */
.add-todo-btn {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background-color: #667eea;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  transition: all 0.3s;
}

.add-todo-btn:hover {
  background-color: #5a6fd8;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.close-btn {
  background-color: transparent;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.close-btn:hover {
  background-color: #f8f9fa;
}

.modal-body {
  padding: 20px;
}

/* 表单样式 */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
}

.priority-options {
  display: flex;
  gap: 20px;
}

.priority-option {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.validation-error {
  color: #e74c3c;
  font-size: 12px;
  margin-top: 5px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
}

.cancel-btn,
.submit-btn,
.delete-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.3s;
}

.cancel-btn {
  background-color: #f8f9fa;
  color: #666;
  border: 1px solid #ddd;
}

.submit-btn {
  background-color: #667eea;
  color: white;
}

.delete-btn {
  background-color: #ff6b6b;
  color: white;
}

.cancel-btn:hover {
  background-color: #e9ecef;
}

.submit-btn:hover {
  background-color: #5a6fd8;
}

.delete-btn:hover {
  background-color: #ff5252;
}

/* 删除弹窗 */
.delete-modal .modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #eee;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* 加载状态 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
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

/* 日历视图样式 */
.calendar-view {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 日历头部 */
.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #667eea;
}

.current-month {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.month-nav-btn {
  background-color: #667eea;
  color: white;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.month-nav-btn:hover {
  background-color: #5a6fd8;
}

/* 星期标题 */
.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10px;
  margin-bottom: 10px;
}

.weekday {
  text-align: center;
  font-weight: 600;
  color: #666;
  padding: 10px;
  font-size: 14px;
}

/* 日历日期网格 */
.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10px;
}

/* 单个日期格子 */
.calendar-day {
  aspect-ratio: 1;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  background-color: white;
  position: relative;
}

.calendar-day:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

/* 非当前月的日期 */
.calendar-day.other-month {
  opacity: 0.3;
  background-color: #f8f9fa;
  cursor: default;
}

.calendar-day.other-month:hover {
  box-shadow: none;
  border-color: #e0e0e0;
}

/* 今天 */
.calendar-day.today {
  border: 2px solid #667eea;
  font-weight: bold;
}

/* 有待办的日期 */
.calendar-day.has-todos {
  color: white;
}

.day-number {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.day-todo-count {
  font-size: 11px;
  margin-top: 4px;
  white-space: nowrap;
}

/* 日历图例 */
.calendar-legend {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

/* 日历待办详情弹窗 */
.day-todos-modal {
  max-width: 600px;
}

.day-todos-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: 500px;
  overflow-y: auto;
}

.day-todo-item {
  background-color: #f8f9fa;
  border-left: 4px solid #667eea;
  border-radius: 4px;
  padding: 15px;
  transition: all 0.3s;
}

.day-todo-item:hover {
  background-color: #e9ecef;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.day-todo-item.completed {
  opacity: 0.7;
  border-left-color: #5cb85c;
}

.todo-item-header {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.todo-item-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.todo-item-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
  line-height: 1.5;
}

.todo-item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.deadline-time {
  color: #999;
}

.day-todos-empty {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 14px;
}
</style>