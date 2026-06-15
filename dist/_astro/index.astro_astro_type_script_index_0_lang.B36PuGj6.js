const L="proyectoflow_data",b={todo:{label:"Por Hacer",color:"#3b82f6"},"in-progress":{label:"En Progreso",color:"#f59e0b"},done:{label:"Hecho",color:"#10b981"},blocked:{label:"Bloqueado",color:"#8b5cf6"}};function P(){return Date.now().toString(36)+Math.random().toString(36).substr(2,9)}function m(){try{const e=localStorage.getItem(L);return e?JSON.parse(e):{projects:[],tasks:[],currentProjectId:null}}catch(e){return console.error("Error reading localStorage:",e),{projects:[],tasks:[],currentProjectId:null}}}function g(e){try{localStorage.setItem(L,JSON.stringify({...e,lastUpdated:Date.now()}))}catch(t){console.error("Error saving to localStorage:",t)}}function C(e){const t=m(),n={id:P(),name:e,createdAt:Date.now()};return t.projects.push(n),t.currentProjectId||(t.currentProjectId=n.id),g(t),n}function E(){return m().projects}function S(){const e=m();return e.projects.find(t=>t.id===e.currentProjectId)||null}function H(e){const t=m();t.currentProjectId=e,g(t)}function v(e){return m().tasks.filter(t=>t.projectId===e)}function A(e,t){const n=m(),s={id:P(),projectId:e,title:t.title,description:t.description||"",status:t.status||"todo",dueDate:t.dueDate||null,createdAt:Date.now(),updatedAt:Date.now()};return n.tasks.push(s),g(n),s}function D(e,t){const n=m(),s=n.tasks.findIndex(c=>c.id===e);return s!==-1?(n.tasks[s]={...n.tasks[s],...t,updatedAt:Date.now()},g(n),n.tasks[s]):null}function N(e,t){return D(e,{status:t})}function V(e,t,n,s){return`
    <header class="bg-white border-b border-[#e2e5eb] px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      <div class="flex items-center gap-3">
        <svg class="w-8 h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="32" rx="8" fill="#3b82f6"/>
          <path d="M8 10h4v12H8V10zm6 4h4v8h-4V14zm6-2h4v10h-4V12z" fill="white" opacity="0.9"/>
        </svg>
        <h1 class="text-xl font-semibold text-[#1a1d26]">ProyectoFlow</h1>
      </div>
      
      <div class="flex items-center gap-3">
        ${e.length>0?`
          <div class="relative">
            <select 
              id="projectSelector" 
              class="appearance-none bg-[#f1f3f6] border border-[#e2e5eb] rounded-lg px-4 py-2 pr-10 text-sm font-medium text-[#1a1d26] cursor-pointer hover:border-[#d1d5db] transition-colors focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20"
            >
              ${e.map(c=>`
                <option value="${c.id}" ${c.id===t?.id?"selected":""}>${c.name}</option>
              `).join("")}
            </select>
            <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
        `:""}
        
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
  `}function z(e,t,n,s){const c=b[e],u=t.filter(p=>p.status===e);return`
    <div class="kanban-column flex flex-col bg-[#f1f3f6] rounded-xl p-4 min-h-[500px]" data-status="${e}">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full" style="background-color: ${c.color}"></span>
          <h2 class="font-semibold text-[#1a1d26]">${c.label}</h2>
          <span class="bg-white/60 text-[#6b7280] text-xs font-medium px-2 py-0.5 rounded-full">${u.length}</span>
        </div>
      </div>
      
      <div class="task-list flex-1 overflow-y-auto space-y-3 min-h-[300px]" data-status="${e}">
        ${u.length===0?`
          <div class="text-center text-[#6b7280] text-sm py-8 opacity-60">
            ${e==="todo"?"¡Las tareas te esperan!":e==="in-progress"?"¿En qué estás trabajando?":e==="done"?"¡Completaste todo! 🎉":"¿Hay algún bloqueo?"}
          </div>
        `:u.map(p=>F(p)).join("")}
      </div>
      
      <button 
        class="add-task-btn mt-4 w-full py-2 text-sm text-[#6b7280] hover:text-[#3b82f6] hover:bg-white/60 rounded-lg transition-colors flex items-center justify-center gap-1"
        data-status="${e}"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Nueva tarea
      </button>
    </div>
  `}function F(e,t){const n=e.dueDate&&new Date(e.dueDate)<new Date&&e.status!=="done",s=e.dueDate&&!n&&new Date(e.dueDate)-new Date<4320*60*1e3;return`
    <div 
      class="task-card bg-white rounded-lg p-4 border-l-4 shadow-sm ${"status-"+e.status}" 
      data-task-id="${e.id}"
      draggable="true"
    >
      <h3 class="font-medium text-[#1a1d26] mb-1 ${e.status==="done"?"line-through opacity-60":""}">${e.title}</h3>
      ${e.description?`<p class="text-sm text-[#6b7280] line-clamp-2 mb-2">${e.description}</p>`:""}
      ${e.dueDate?`
        <div class="flex items-center gap-1 text-xs ${n?"text-red-500":s?"text-amber-500":"text-[#6b7280]"}">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          ${new Date(e.dueDate).toLocaleDateString("es-ES",{day:"numeric",month:"short"})}
          ${n?"(Vencida)":""}
        </div>
      `:""}
    </div>
  `}function q(e,t,n){const s=v(e);return`
    <div class="kanban-board grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      ${Object.keys(b).map(c=>z(c,s)).join("")}
    </div>
  `}function O(e){return`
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
  `}function B(e=null,t=b){const n=!!e,s=new Date().toISOString().split("T")[0];return`
    <div id="taskModal" class="modal-overlay fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="modal-content bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div class="p-6 border-b border-[#e2e5eb]">
          <h2 class="text-lg font-semibold text-[#1a1d26]">${n?"Editar tarea":"Nueva tarea"}</h2>
        </div>
        
        <form id="taskForm" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-[#1a1d26] mb-1">Título *</label>
            <input 
              type="text" 
              id="taskTitle" 
              required
              placeholder="Nombre de la tarea"
              value="${e?.title||""}"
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
            >${e?.description||""}</textarea>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-[#1a1d26] mb-1">Fecha límite</label>
            <input 
              type="date" 
              id="taskDueDate" 
              value="${e?.dueDate||""}"
              min="${s}"
              class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26]"
            />
          </div>
          
          ${n?`
            <div>
              <label class="block text-sm font-medium text-[#1a1d26] mb-1">Estado</label>
              <select id="taskStatus" class="input-field w-full px-4 py-2 border border-[#e2e5eb] rounded-lg text-[#1a1d26] bg-white">
                ${Object.entries(t).map(([c,u])=>`
                  <option value="${c}" ${e?.status===c?"selected":""}>${u.label}</option>
                `).join("")}
              </select>
            </div>
          `:""}
          
          <input type="hidden" id="taskId" value="${e?.id||""}" />
          <input type="hidden" id="taskProjectId" value="${e?.projectId||""}" />
        </form>
        
        <div class="p-6 border-t border-[#e2e5eb] flex items-center justify-between">
          <div>
            ${n?`
              <button id="deleteTaskBtn" class="btn-danger px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
                Eliminar
              </button>
            `:""}
          </div>
          <div class="flex items-center gap-3">
            <button id="cancelTaskBtn" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Cancelar</button>
            <button type="submit" form="taskForm" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium">
              ${n?"Guardar":"Crear"}
            </button>
          </div>
        </div>
      </div>
    </div>
  `}function I(){return`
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
  `}function K(e,t){return`
    <div id="confirmModal" class="modal-overlay fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div class="modal-content bg-white rounded-xl shadow-2xl w-full max-w-sm">
        <div class="p-6">
          <h2 class="text-lg font-semibold text-[#1a1d26] mb-2">¿Estás seguro?</h2>
          <p class="text-[#6b7280]">${e}</p>
        </div>
        
        <div class="p-6 border-t border-[#e2e5eb] flex items-center justify-end gap-3">
          <button id="cancelConfirmBtn" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Cancelar</button>
          <button id="confirmDeleteBtn" class="btn-danger px-4 py-2 rounded-lg text-sm font-medium">Eliminar</button>
        </div>
      </div>
    </div>
  `}function G(){const e=document.getElementById("app");let t={projects:E(),currentProject:S(),tasks:[]};t.currentProject&&(t.tasks=v(t.currentProject.id));function n(){t.projects.length===0?(e.innerHTML=O(),s()):(e.innerHTML=`
        ${V(t.projects,t.currentProject)}
        ${t.currentProject?q(t.currentProject.id):'<div class="p-8 text-center text-[#6b7280]">Selecciona un proyecto para ver sus tareas</div>'}
      `,c())}function s(){const a=document.getElementById("createFirstProject");a&&a.addEventListener("click",()=>{e.innerHTML+=I(),u()})}function c(){const a=document.getElementById("projectSelector");a&&a.addEventListener("change",r=>{t.currentProject=t.projects.find(o=>o.id===r.target.value),H(t.currentProject.id),t.tasks=v(t.currentProject.id),n()});const i=document.getElementById("newProjectBtn");i&&i.addEventListener("click",()=>{e.innerHTML+=I(),u()}),document.querySelectorAll(".add-task-btn").forEach(r=>{r.addEventListener("click",o=>{const d=o.currentTarget.dataset.status;e.innerHTML+=B(null,b),document.getElementById("taskForm").dataset.status=d,p(d)})}),document.querySelectorAll(".task-card").forEach(r=>{r.addEventListener("click",o=>{const d=o.currentTarget.dataset.taskId,l=t.tasks.find(f=>f.id===d);l&&(e.innerHTML+=B(l,b),p(null,l))})}),M()}function u(){const a=document.getElementById("projectModal"),i=document.getElementById("projectForm"),r=document.getElementById("cancelProjectBtn"),o=()=>{a?.remove(),n()};r?.addEventListener("click",o),a?.addEventListener("click",d=>{d.target===a&&o()}),i?.addEventListener("submit",d=>{d.preventDefault();const l=document.getElementById("projectName").value.trim();if(l){const f=C(l);t.projects=E(),t.currentProject=f,t.tasks=[],a?.remove(),n()}})}function p(a,i=null){const r=document.getElementById("taskModal"),o=document.getElementById("taskForm"),d=document.getElementById("cancelTaskBtn"),l=document.getElementById("deleteTaskBtn"),f=()=>{r?.remove(),n()};d?.addEventListener("click",f),r?.addEventListener("click",x=>{x.target===r&&f()}),o?.addEventListener("submit",x=>{x.preventDefault();const h=document.getElementById("taskTitle").value.trim(),k=document.getElementById("taskDescription").value.trim(),y=document.getElementById("taskDueDate").value,j=document.getElementById("taskStatus")?.value||a,w=document.getElementById("taskId").value,T=document.getElementById("taskProjectId").value;h&&(w&&T?D(w,{title:h,description:k,dueDate:y,status:j}):A(t.currentProject.id,{title:h,description:k,dueDate:y,status:j}),t.tasks=v(t.currentProject.id),r?.remove(),n())}),l?.addEventListener("click",()=>{document.getElementById("taskId").value,e.innerHTML+=K("Esta acción eliminará la tarea permanentemente."),$()})}function $(){const a=document.getElementById("confirmModal"),i=document.getElementById("cancelConfirmBtn"),r=document.getElementById("confirmDeleteBtn"),o=()=>{a?.remove(),n()};i?.addEventListener("click",o),r?.addEventListener("click",()=>{a?.dataset.action,o()}),a?.addEventListener("click",d=>{d.target===a&&o()})}function M(){const a=document.querySelectorAll(".task-card"),i=document.querySelectorAll(".task-list");a.forEach(r=>{r.addEventListener("dragstart",o=>{o.dataTransfer.setData("text/plain",r.dataset.taskId),r.classList.add("dragging")}),r.addEventListener("dragend",o=>{r.classList.remove("dragging"),document.querySelectorAll(".drag-over").forEach(d=>d.classList.remove("drag-over"))})}),i.forEach(r=>{r.addEventListener("dragover",o=>{o.preventDefault(),r.classList.add("drag-over")}),r.addEventListener("dragleave",o=>{r.contains(o.relatedTarget)||r.classList.remove("drag-over")}),r.addEventListener("drop",o=>{o.preventDefault(),r.classList.remove("drag-over");const d=o.dataTransfer.getData("text/plain"),l=r.dataset.status;d&&l&&(N(d,l),t.tasks=v(t.currentProject.id),n())})})}n()}document.addEventListener("DOMContentLoaded",G);
