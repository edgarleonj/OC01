const API_BASE = 'http://localhost:3000/api';

const STATUSES = {
  'todo': { label: 'Por Hacer', color: '#3b82f6' },
  'in-progress': { label: 'En Progreso', color: '#f59e0b' },
  'done': { label: 'Hecho', color: '#10b981' },
  'blocked': { label: 'Bloqueado', color: '#8b5cf6' }
};

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

async function getProjects() {
  return apiRequest('/projects');
}

async function getCurrentProjectId() {
  const projects = await getProjects();
  return projects[0]?.id || null;
}

async function createProject(name) {
  const project = {
    id: generateId(),
    name,
    createdAt: Date.now()
  };
  return apiRequest('/projects', {
    method: 'POST',
    body: JSON.stringify(project)
  });
}

async function deleteProject(projectId) {
  return apiRequest(`/projects/${projectId}`, { method: 'DELETE' });
}

async function getTasks(projectId) {
  return apiRequest(`/tasks?projectId=${projectId}`);
}

async function createTask(projectId, taskData) {
  const task = {
    id: generateId(),
    projectId,
    title: taskData.title,
    description: taskData.description || '',
    status: taskData.status || 'todo',
    dueDate: taskData.dueDate || null,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  return apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(task)
  });
}

async function updateTask(taskId, taskData) {
  return apiRequest(`/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  });
}

async function deleteTask(taskId) {
  return apiRequest(`/tasks/${taskId}`, { method: 'DELETE' });
}

async function moveTask(taskId, newStatus) {
  return updateTask(taskId, { status: newStatus });
}

function renderHeader(projects, currentProject, onProjectChange, onNewProject) {
  return `
    <header class="bg-white border-b border-[#e2e5eb] px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      <div class="flex items-center gap-3">
        <svg class="w-8 h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="32" rx="8" fill="#3b82f6"/>
          <path d="M8 10h4v12H8V10zm6 4h4v8h-4V14zm6-2h4v10h-4V12z" fill="white" opacity="0.9"/>
        </svg>
        <h1 class="text-xl font-semibold text-[#1a1d26]">ProyectoFlow</h1>
      </div>
      
      <div class="flex items-center gap-3">
        ${projects.length > 0 ? `
          <div class="relative">
            <select 
              id="projectSelector" 
              class="appearance-none bg-[#f1f3f6] border border-[#e2e5eb] rounded-lg px-4 py-2 pr-10 text-sm font-medium text-[#1a1d26] cursor-pointer hover:border-[#d1d5db] transition-colors focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20"
            >
              ${projects.map(p => `
                <option value="${p.id}" ${p.id === currentProject?.id ? 'selected' : ''}>${p.name}</option>
              `).join('')}
            </select>
            <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
        ` : ''}
        
        <button 
          id="newProjectBtn" 
          class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nuevo Proyecto
        </button>
      </div>
    </header>
  `;
}

function renderColumn(status, tasks, onTaskClick, onAddTask) {
  const statusInfo = STATUSES[status];
  const columnTasks = tasks.filter(t => t.status === status);
  
  return `
    <div class="kanban-column flex flex-col bg-[#f1f3f6] rounded-xl p-4 min-h-[500px]" data-status="${status}">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full" style="background-color: ${statusInfo.color}"></span>
          <h2 class="font-semibold text-[#1a1d26]">${statusInfo.label}</h2>
          <span class="bg-white/60 text-[#6b7280] text-xs font-medium px-2 py-0.5 rounded-full">${columnTasks.length}</span>
        </div>
      </div>
      
      <div class="task-list flex-1 overflow-y-auto space-y-3 min-h-[300px]" data-status="${status}">
        ${columnTasks.length === 0 ? `
          <div class="text-center text-[#6b7280] text-sm py-8 opacity-60">
            ${status === 'todo' ? '¡Las tareas te esperan!' : 
              status === 'in-progress' ? '¿En qué estás trabajando?' :
              status === 'done' ? '¡Completaste todo! 🎉' :
              '¿Hay algún bloqueo?'}
          </div>
        ` : columnTasks.map(task => renderTaskCard(task, onTaskClick)).join('')}
      </div>
      
      <button 
        class="add-task-btn mt-4 w-full py-2 text-sm text-[#6b7280] hover:text-[#3b82f6] hover:bg-white/60 rounded-lg transition-colors flex items-center justify-center gap-1"
        data-status="${status}"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Nueva tarea
      </button>
    </div>
  `;
}

function renderTaskCard(task, onTaskClick) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const isDueSoon = task.dueDate && !isOverdue && (new Date(task.dueDate) - new Date()) < 3 * 24 * 60 * 60 * 1000;
  
  return `
    <div 
      class="task-card bg-white rounded-lg p-4 border-l-4 shadow-sm ${'status-' + task.status}" 
      data-task-id="${task.id}"
      draggable="true"
    >
      <h3 class="font-medium text-[#1a1d26] mb-1 ${task.status === 'done' ? 'line-through opacity-60' : ''}">${task.title}</h3>
      ${task.description ? `<p class="text-sm text-[#6b7280] line-clamp-2 mb-2">${task.description}</p>` : ''}
      ${task.dueDate ? `
        <div class="flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500' : isDueSoon ? 'text-amber-500' : 'text-[#6b7280]'}">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          ${new Date(task.dueDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
          ${isOverdue ? '(Vencida)' : ''}
        </div>
      ` : ''}
    </div>
  `;
}

function renderKanbanBoard(projectId, tasks, onTaskClick, onAddTask) {
  return `
    <div class="kanban-board grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      ${Object.keys(STATUSES).map(status => renderColumn(status, tasks, onTaskClick, onAddTask)).join('')}
    </div>
  `;
}

function renderEmptyState(onCreateProject) {
  return `
    <div class="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-8 text-center">
      <div class="w-20 h-20 bg-[#f1f3f6] rounded-full flex items-center justify-center mb-6">
        <svg class="w-10 h-10 text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"/>
        </svg>
      </div>
      <h2 class="text-2xl font-semibold text-[#1a1d26] mb-2">No hay proyectos aún</h2>
      <p class="text-[#6b7280] mb-6 max-w-md">Crea tu primer proyecto para comenzar a organizar tus tareas con el sistema Kanban.</p>
      <button id="createFirstProject" class="btn-primary px-6 py-3 rounded-lg font-medium flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Crear Proyecto
      </button>
    </div>
  `;
}

function renderTaskModal(task = null, statuses = STATUSES) {
  const isEdit = !!task;
  const today = new Date().toISOString().split('T')[0];
  
  return `
    <div id="taskModal" class="modal-overlay fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="modal-content bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div class="p-6 border-b border-[#e2e5eb]">
          <h2 class="text-lg font-semibold text-[#1a1d26]">${isEdit ? 'Editar tarea' : 'Nueva tarea'}</h2>
        </div>
        
        <form id="taskForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-[#1a1d26] mb-1">Título *</label>
            <input 
              type="text" 
              id="taskTitle" 
              required
              placeholder="Nombre de la tarea"
              value="${task?.title || ''}"
              class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26] placeholder-[#9ca3af]"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-[#1a1d26] mb-1">Descripción</label>
            <textarea 
              id="taskDescription" 
              rows="3"
              placeholder="Añade una descripción..."
              class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26] placeholder-[#9ca3af] resize-none"
            >${task?.description || ''}</textarea>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-[#1a1d26] mb-1">Fecha límite</label>
            <input 
              type="date" 
              id="taskDueDate" 
              value="${task?.dueDate || ''}"
              min="${today}"
              class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26]"
            />
          </div>
          
          ${isEdit ? `
            <div>
              <label class="block text-sm font-medium text-[#1a1d26] mb-1">Estado</label>
              <select id="taskStatus" class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26] bg-white">
                ${Object.entries(statuses).map(([key, val]) => `
                  <option value="${key}" ${task?.status === key ? 'selected' : ''}>${val.label}</option>
                `).join('')}
              </select>
            </div>
          ` : ''}
          
          <input type="hidden" id="taskId" value="${task?.id || ''}" />
          <input type="hidden" id="taskProjectId" value="${task?.projectId || ''}" />
        </form>
        
        <div class="p-6 border-t border-[#e2e5eb] flex items-center justify-between">
          <div>
            ${isEdit ? `
              <button id="deleteTaskBtn" class="btn-danger px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
                Eliminar
              </button>
            ` : ''}
          </div>
          <div class="flex items-center gap-3">
            <button id="cancelTaskBtn" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Cancelar</button>
            <button type="submit" form="taskForm" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium">
              ${isEdit ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderProjectModal() {
  return `
    <div id="projectModal" class="modal-overlay fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="modal-content bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div class="p-6 border-b border-[#e2e5eb]">
          <h2 class="text-lg font-semibold text-[#1a1d26]">Nuevo Proyecto</h2>
        </div>
        
        <form id="projectForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-[#1a1d26] mb-1">Nombre del proyecto</label>
            <input 
              type="text" 
              id="projectName" 
              required
              placeholder="Mi nuevo proyecto"
              class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26] placeholder-[#9ca3af]"
            />
          </div>
        </form>
        
        <div class="p-6 border-t border-[#e2e5eb] flex items-center justify-end gap-3">
          <button id="cancelProjectBtn" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Cancelar</button>
          <button type="submit" form="projectForm" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium">Crear</button>
        </div>
      </div>
    </div>
  `;
}

function renderConfirmModal(message, onConfirm) {
  return `
    <div id="confirmModal" class="modal-overlay fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="modal-content bg-white rounded-xl shadow-2xl w-full max-w-sm">
        <div class="p-6">
          <h2 class="text-lg font-semibold text-[#1a1d26] mb-2">¿Estás seguro?</h2>
          <p class="text-[#6b7280]">${message}</p>
        </div>
        
        <div class="p-6 border-t border-[#e2e5eb] flex items-center justify-end gap-3">
          <button id="cancelConfirmBtn" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Cancelar</button>
          <button id="confirmDeleteBtn" class="btn-danger px-4 py-2 rounded-lg text-sm font-medium">Eliminar</button>
        </div>
      </div>
    </div>
  `;
}

async function initApp() {
  const app = document.getElementById('app');
  let state = {
    projects: [],
    currentProject: null,
    tasks: []
  };
  
  try {
    state.projects = await getProjects();
    state.currentProject = state.projects[0] || null;
    if (state.currentProject) {
      state.tasks = await getTasks(state.currentProject.id);
    }
  } catch (e) {
    console.error('Error loading data:', e);
  }
  
  function render() {
    if (state.projects.length === 0) {
      app.innerHTML = renderEmptyState(handleCreateFirstProject);
      attachEmptyStateListeners();
    } else {
      app.innerHTML = `
        ${renderHeader(state.projects, state.currentProject, handleProjectChange, handleNewProject)}
        ${state.currentProject 
          ? renderKanbanBoard(state.currentProject.id, state.tasks, handleTaskClick, handleAddTask)
          : '<div class="p-8 text-center text-[#6b7280]">Selecciona un proyecto para ver sus tareas</div>'
        }
      `;
      attachMainListeners();
    }
  }
  
  function attachEmptyStateListeners() {
    const createBtn = document.getElementById('createFirstProject');
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        app.innerHTML += renderProjectModal();
        attachProjectModalListeners();
      });
    }
  }
  
  function attachMainListeners() {
    const projectSelector = document.getElementById('projectSelector');
    if (projectSelector) {
      projectSelector.addEventListener('change', async (e) => {
        state.currentProject = state.projects.find(p => p.id === e.target.value);
        state.tasks = await getTasks(state.currentProject.id);
        render();
      });
    }
    
    const newProjectBtn = document.getElementById('newProjectBtn');
    if (newProjectBtn) {
      newProjectBtn.addEventListener('click', () => {
        app.innerHTML += renderProjectModal();
        attachProjectModalListeners();
      });
    }
    
    document.querySelectorAll('.add-task-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const status = e.currentTarget.dataset.status;
        app.innerHTML += renderTaskModal(null, STATUSES);
        document.getElementById('taskForm').dataset.status = status;
        attachTaskModalListeners(status);
      });
    });
    
    document.querySelectorAll('.task-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const taskId = e.currentTarget.dataset.taskId;
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          app.innerHTML += renderTaskModal(task, STATUSES);
          attachTaskModalListeners(null, task);
        }
      });
    });
    
    setupDragAndDrop();
  }
  
  function attachProjectModalListeners() {
    const modal = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const cancelBtn = document.getElementById('cancelProjectBtn');
    
    const closeModal = () => {
      modal?.remove();
      render();
    };
    
    cancelBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('projectName').value.trim();
      if (name) {
        const project = await createProject(name);
        state.projects = await getProjects();
        state.currentProject = project;
        state.tasks = [];
        modal?.remove();
        render();
      }
    });
  }
  
  function attachTaskModalListeners(initialStatus, existingTask = null) {
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const cancelBtn = document.getElementById('cancelTaskBtn');
    const deleteBtn = document.getElementById('deleteTaskBtn');
    
    const closeModal = () => {
      modal?.remove();
      render();
    };
    
    cancelBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('taskTitle').value.trim();
      const description = document.getElementById('taskDescription').value.trim();
      const dueDate = document.getElementById('taskDueDate').value;
      const status = document.getElementById('taskStatus')?.value || initialStatus;
      const taskId = document.getElementById('taskId').value;
      const projectId = document.getElementById('taskProjectId').value;
      
      if (title) {
        if (taskId && projectId) {
          await updateTask(taskId, { title, description, dueDate, status });
        } else {
          await createTask(state.currentProject.id, { title, description, dueDate, status });
        }
        state.tasks = await getTasks(state.currentProject.id);
        modal?.remove();
        render();
      }
    });
    
    deleteBtn?.addEventListener('click', async () => {
      const taskId = document.getElementById('taskId').value;
      app.innerHTML += renderConfirmModal('Esta acción eliminará la tarea permanentemente.', async () => {
        await deleteTask(taskId);
        state.tasks = await getTasks(state.currentProject.id);
        document.getElementById('confirmModal')?.remove();
        modal?.remove();
        render();
      });
      attachConfirmModalListeners();
    });
  }
  
  function attachConfirmModalListeners() {
    const modal = document.getElementById('confirmModal');
    const cancelBtn = document.getElementById('cancelConfirmBtn');
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    
    const closeModal = () => {
      modal?.remove();
      render();
    };
    
    cancelBtn?.addEventListener('click', closeModal);
    confirmBtn?.addEventListener('click', () => {
      modal?.dataset.action === 'true';
      closeModal();
    });
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  
  function setupDragAndDrop() {
    const taskCards = document.querySelectorAll('.task-card');
    const columns = document.querySelectorAll('.task-list');
    
    taskCards.forEach(card => {
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', card.dataset.taskId);
        card.classList.add('dragging');
      });
      
      card.addEventListener('dragend', (e) => {
        card.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
      });
    });
    
    columns.forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        column.classList.add('drag-over');
      });
      
      column.addEventListener('dragleave', (e) => {
        if (!column.contains(e.relatedTarget)) {
          column.classList.remove('drag-over');
        }
      });
      
      column.addEventListener('drop', async (e) => {
        e.preventDefault();
        column.classList.remove('drag-over');
        const taskId = e.dataTransfer.getData('text/plain');
        const newStatus = column.dataset.status;
        
        if (taskId && newStatus) {
          await moveTask(taskId, newStatus);
          state.tasks = await getTasks(state.currentProject.id);
          render();
        }
      });
    });
  }
  
  function handleProjectChange(projectId) {
    state.currentProject = state.projects.find(p => p.id === projectId);
    state.tasks = getTasks(state.currentProject.id);
    render();
  }
  
  function handleNewProject() {
    app.innerHTML += renderProjectModal();
    attachProjectModalListeners();
  }
  
  function handleTaskClick(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (task) {
      app.innerHTML += renderTaskModal(task, STATUSES);
      attachTaskModalListeners(null, task);
    }
  }
  
  function handleAddTask(status) {
    app.innerHTML += renderTaskModal(null, STATUSES);
    document.getElementById('taskForm').dataset.status = status;
    attachTaskModalListeners(status);
  }
  
  async function handleCreateFirstProject() {
    app.innerHTML += renderProjectModal();
    attachProjectModalListeners();
  }
  
  render();
}

document.addEventListener('DOMContentLoaded', initApp);
